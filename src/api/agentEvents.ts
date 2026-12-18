/*
 * Events emitted by the backend agent orchestration (mirrors
 * nestjs-playground src/agent/types/agent-event.type.ts). Shared by every
 * durable agent workflow: academy promotion and football transfer analysis.
 *
 * A durable run that is retried emits a fresh `agent_started` event for each
 * execution attempt; the run record itself has no attempt counter.
 */
export type AgentEvent = {
    timestamp: string;
} & (
    | { type: 'agent_started' }
    | {
        type: 'llm_call_started';
        iteration: number;
    }
    | {
        type: 'llm_call_completed';
        iteration: number;
        durationMs: number;
        stopReason: string | null;
        inputTokens: number;
        outputTokens: number;
    }
    | {
        type: 'tool_requested';
        toolCallId: string;
        toolName: string;
        input: unknown;
    }
    | {
        type: 'tool_started';
        toolCallId: string;
        toolName: string;
    }
    | {
        type: 'tool_completed';
        toolCallId: string;
        toolName: string;
        durationMs: number;
    }
    | {
        type: 'tool_failed';
        toolCallId: string;
        toolName: string;
        durationMs: number;
        error: string;
    }
    | {
        type: 'agent_completed';
        durationMs: number;
    }
    | {
        type: 'agent_failed';
        error: string;
    }
    | {
        /**
         * The attempt failed, in the agent (after `agent_failed`) or in the
         * workflow's validation of a completed agent run (after
         * `agent_completed`). `agent_completed` alone does not mean the run
         * succeeded: only a completed run status does.
         */
        type: 'attempt_failed';
        attempt: number;
        maxAttempts: number;
        /** The run was queued again for another attempt. */
        retryScheduled: boolean;
        error: string;
    }
);

/** Mirrors AgentRunUsage in nestjs-playground src/agent/types/agent-run.type.ts. */
export type AgentRunUsage = {
    llmCalls: number;
    toolCalls: number;
    inputTokens: number;
    outputTokens: number;
    durationMs: number;
};

/**
 * Splits a run's events into execution attempts. Each attempt begins with
 * `agent_started`; events before the first one form their own group.
 */
export function groupEventsByAttempt(
    events: AgentEvent[],
): AgentEvent[][] {
    return events.reduce<AgentEvent[][]>((groups, event) => {
        if (event.type === 'agent_started' || groups.length === 0) {
            groups.push([]);
        }

        groups[groups.length - 1].push(event);

        return groups;
    }, []);
}
