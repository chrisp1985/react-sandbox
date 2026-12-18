import axios from 'axios';

const API_URL = 'http://localhost:8082';

export type AgentRunStatus =
    | 'queued'
    | 'processing'
    | 'completed'
    | 'failed';

export type AgentRunSubmission = {
    runId: string;
    status: AgentRunStatus;
};

export type AgentRun<TResult> = {
    runId: string;
    runType: string;
    subjectId: string;
    status: AgentRunStatus;
    result: TResult | null;
    errorMessage: string | null;
    createdAt: string;
    updatedAt: string;
    startedAt: string | null;
    completedAt: string | null;
};

export type PersistedAgentEvent<TEvent> = {
    runId: string;
    sequence: number;
    eventType: string;
    payload: TEvent;
    createdAt: string;
};

export async function getAgentRun<TResult>(
    runId: string,
    signal?: AbortSignal,
): Promise<AgentRun<TResult>> {
    const response = await axios.get<AgentRun<TResult>>(
        `${API_URL}/agent-runs/${encodeURIComponent(runId)}`,
        { signal },
    );

    return response.data;
}

export type AgentRunStreamCallbacks<TEvent> = {
    onEvent: (event: PersistedAgentEvent<TEvent>) => void;
    /**
     * `errorMessage` is set while a run that failed an attempt is queued
     * again for retry, and null otherwise.
     */
    onStatus: (
        status: AgentRunStatus,
        errorMessage: string | null,
    ) => void;
    onFinished: (status: 'completed' | 'failed') => void;
    onConnectionChange: (connected: boolean) => void;
    onError: (message: string) => void;
};

export function connectAgentRun<TEvent>(
    runId: string,
    callbacks: AgentRunStreamCallbacks<TEvent>,
    afterSequence = 0,
): () => void {
    const source = new EventSource(
        `${API_URL}/agent-runs/${encodeURIComponent(runId)}/stream` +
        `?afterSequence=${afterSequence}`,
    );

    source.onopen = () => {
        callbacks.onConnectionChange(true);
    };

    source.addEventListener('agent_event', event => {
        try {
            const data = JSON.parse(
                event.data,
            ) as PersistedAgentEvent<TEvent>;

            callbacks.onEvent(data);
        } catch {
            source.close();

            callbacks.onError(
                'Invalid agent event received',
            );
        }
    });

    source.addEventListener('run_status', event => {
        try {
            const data = JSON.parse(event.data) as {
                status: AgentRunStatus;
                errorMessage?: unknown;
            };

            callbacks.onStatus(
                data.status,
                typeof data.errorMessage === 'string'
                    ? data.errorMessage
                    : null,
            );
        } catch {
            source.close();

            callbacks.onError(
                'Invalid run status received',
            );
        }
    });

    source.addEventListener('run_finished', event => {
        source.close();

        try {
            const data = JSON.parse(event.data) as {
                status: 'completed' | 'failed';
            };

            callbacks.onConnectionChange(false);
            callbacks.onFinished(data.status);
        } catch {
            callbacks.onError(
                'Invalid run completion message',
            );
        }
    });

    source.onerror = () => {
        callbacks.onConnectionChange(false);

        if (source.readyState === EventSource.CLOSED) {
            callbacks.onError(
                'Agent event connection closed unexpectedly',
            );
        }
    };

    return () => {
        source.close();
    };
}