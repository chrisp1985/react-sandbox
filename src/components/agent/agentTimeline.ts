import type { AgentEvent } from '../../api/agentEvents';
import { formatToolName } from './toolLabels';

/**
 * How the attempt shown ended, as far as the run tells: `running` while the
 * run is still processing it, `failed` once it was released for retry or the
 * run failed, `completed` once the run completed. The agent finishing is not
 * enough: the workflow validates its output afterwards.
 */
export type AttemptOutcome = 'running' | 'completed' | 'failed';

/**
 * `interrupted`: the step started but its attempt ended (or was superseded by
 * another attempt) without recording that the step completed or failed.
 */
export type TimelineItemStatus =
    | 'running'
    | 'completed'
    | 'failed'
    | 'interrupted';

export type TimelineItem = {
    id: string;
    title: string;
    detail?: string;
    toolName?: string;
    kind: 'llm' | 'tool' | 'agent' | 'validation';
    status: TimelineItemStatus;
    durationMs?: number;
};

export function buildTimeline(
    events: AgentEvent[],
    outcome: AttemptOutcome | undefined,
): TimelineItem[] {
    const items = new Map<string, TimelineItem>();

    for (const event of events) {
        switch (event.type) {
            case 'llm_call_started': {
                const id = `llm-${event.iteration}`;

                items.set(id, {
                    id,
                    title: `LLM call #${event.iteration}`,
                    kind: 'llm',
                    status: 'running',
                });

                break;
            }

            case 'llm_call_completed': {
                const item = items.get(
                    `llm-${event.iteration}`,
                );

                if (item) {
                    item.status = 'completed';
                    item.durationMs = event.durationMs;
                    item.detail =
                        `${event.inputTokens.toLocaleString()} input tokens · ` +
                        `${event.outputTokens.toLocaleString()} output tokens · ` +
                        `${event.stopReason ?? 'unknown'}`;
                }

                break;
            }

            case 'tool_requested': {
                items.set(event.toolCallId, {
                    id: event.toolCallId,
                    title: formatToolName(event.toolName),
                    toolName: event.toolName,
                    detail: JSON.stringify(event.input),
                    kind: 'tool',
                    status: 'running',
                });

                break;
            }

            case 'tool_completed': {
                const item = items.get(event.toolCallId);

                if (item) {
                    item.status = 'completed';
                    item.durationMs = event.durationMs;
                }

                break;
            }

            case 'tool_failed': {
                const item = items.get(event.toolCallId);

                if (item) {
                    item.status = 'failed';
                    item.durationMs = event.durationMs;
                    item.detail = event.error;
                }

                break;
            }

            case 'agent_failed': {
                for (const item of items.values()) {
                    if (item.status === 'running') {
                        item.status = 'failed';
                        item.detail = event.error;
                    }
                }

                break;
            }

            case 'agent_completed': {
                items.set('agent-completed', {
                    id: 'agent-completed',
                    title: 'Agent finished',
                    detail: 'The agent returned its answer for validation.',
                    kind: 'agent',
                    status: 'completed',
                    durationMs: event.durationMs,
                });

                break;
            }
        }
    }

    // Only the attempt the run is still processing can have steps in flight,
    // and only until its agent finishes. Anything still unfinished otherwise
    // was cut short: the attempt ended or another one superseded it.
    const attemptActive =
        outcome === 'running' && !items.has('agent-completed');

    if (!attemptActive) {
        for (const item of items.values()) {
            if (item.status === 'running') {
                item.status = 'interrupted';
            }
        }
    }

    // After the agent finishes, the workflow validates its output: show that
    // step separately, so a finished agent is not mistaken for a finished run.
    if (items.has('agent-completed')) {
        const attemptFailed = events.find(
            event => event.type === 'attempt_failed',
        );
        const status = attemptFailed ? 'failed' : outcome;

        if (status) {
            items.set('validation', {
                id: 'validation',
                title: 'Output validation',
                detail:
                    attemptFailed?.error ??
                    (status === 'running'
                        ? 'Validating the agent output and checking it against the evidence…'
                        : status === 'failed'
                            ? 'The agent output was not accepted.'
                            : 'The agent output was validated and accepted.'),
                kind: 'validation',
                status,
            });
        }
    }

    return Array.from(items.values());
}
