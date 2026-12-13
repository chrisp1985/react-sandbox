import { useEffect, useState } from 'react';

import {
    connectAgentRun,
    getAgentRun,
    type AgentRunStatus,
    type PersistedAgentEvent,
} from '../api/agentRuns';

export function useAgentRun<TEvent, TResult>(
    runId: string | null,
) {
    const [events, setEvents] = useState<
        PersistedAgentEvent<TEvent>[]
    >([]);

    const [status, setStatus] =
        useState<AgentRunStatus | null>(null);

    const [result, setResult] =
        useState<TResult | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const [connected, setConnected] =
        useState(false);

    const [loadingResult, setLoadingResult] =
        useState(false);

    useEffect(() => {
        setEvents([]);
        setStatus(runId ? 'queued' : null);
        setResult(null);
        setError(null);
        setConnected(false);
        setLoadingResult(false);

        if (!runId) {
            return;
        }

        const controller = new AbortController();

        let lastSequence = 0;

        const recoverResult = async () => {
            setLoadingResult(true);

            try {
                const run = await getAgentRun<TResult>(
                    runId,
                    controller.signal,
                );

                if (controller.signal.aborted) {
                    return;
                }

                setStatus(run.status);

                if (run.status === 'completed') {
                    if (run.result === null) {
                        throw new Error(
                            'Completed run has no result',
                        );
                    }

                    setResult(run.result);
                }

                if (run.status === 'failed') {
                    setError(
                        run.errorMessage ??
                        'Agent execution failed',
                    );
                }
            } catch (error: unknown) {
                if (!controller.signal.aborted) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'Failed to retrieve agent result',
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingResult(false);
                }
            }
        };

        const disconnect = connectAgentRun<TEvent>(
            runId,
            {
                onEvent: event => {
                    if (
                        controller.signal.aborted ||
                        event.runId !== runId ||
                        event.sequence <= lastSequence
                    ) {
                        return;
                    }

                    lastSequence = event.sequence;

                    setEvents(previous => [
                        ...previous,
                        event,
                    ]);
                },

                onStatus: status => {
                    if (!controller.signal.aborted) {
                        setStatus(status);
                    }
                },

                onFinished: status => {
                    if (!controller.signal.aborted) {
                        setStatus(status);
                        void recoverResult();
                    }
                },

                onConnectionChange: connected => {
                    if (!controller.signal.aborted) {
                        setConnected(connected);
                    }
                },

                onError: message => {
                    if (!controller.signal.aborted) {
                        setConnected(false);
                        setError(message);
                    }
                },
            },
        );

        return () => {
            controller.abort();
            disconnect();
        };
    }, [runId]);

    const running =
        status === 'queued' ||
        status === 'processing';

    return {
        events,
        status,
        result,
        error,
        connected,
        running,
        loadingResult,
    };
}