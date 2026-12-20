import {
    Box,
    Card,
    CardContent,
    Chip,
    Divider,
    Stack,
    Typography,
} from '@mui/material';

import {
    groupEventsByAttempt,
    type AgentEvent,
} from '../../api/agentEvents';
import type { AgentRunStatus } from '../../api/agentRuns';
import { AgentExecutionTimeline } from './AgentExecutionTimeline';
import type { AttemptOutcome } from './agentTimeline';

type Props = {
    events: AgentEvent[];
    runId: string | null;
    status: AgentRunStatus | null;
    submitting: boolean;
    /** The run is queued, processing or being checked (useAgentRun.running). */
    running: boolean;
    connected: boolean;
    hasError: boolean;
    loadingResult: boolean;
    /** A validated result is available. */
    validated: boolean;
    /**
     * An attempt failed and the run is queued again (useAgentRun.retryPending):
     * shown as a pending retry rather than as a fresh queue.
     */
    retryPending?: boolean;
    title?: string;
    emptyMessage?: string;
    /** Set false to render without the surrounding card (e.g. in an accordion). */
    framed?: boolean;
};

/**
 * Status chips, LLM / tool / attempt counts and the per-attempt timeline of a
 * durable agent run. Shared by the academy and transfer analysis pages.
 */
export const AgentExecutionPanel = ({
    events,
    runId,
    status,
    submitting,
    running,
    connected,
    hasError,
    loadingResult,
    validated,
    retryPending = false,
    title = 'Agent Execution Timeline',
    emptyMessage,
    framed = true,
}: Props) => {
    const attempts = groupEventsByAttempt(events);

    const llmCalls = events.filter(
        event => event.type === 'llm_call_started',
    ).length;

    const toolCalls = events.filter(
        event => event.type === 'tool_started',
    ).length;

    const executionAttempts = events.filter(
        event => event.type === 'agent_started',
    ).length;

    // An earlier attempt was followed by another, so it did not complete the
    // run. The latest one ends as the run does.
    const outcomeOf = (index: number): AttemptOutcome | undefined => {
        if (index < attempts.length - 1) {
            return 'failed';
        }

        switch (status) {
            case 'processing':
                return 'running';
            case 'completed':
                return 'completed';
            case 'failed':
                return 'failed';
            case 'queued':
                return retryPending ? 'failed' : undefined;
            default:
                return undefined;
        }
    };

    const content = (
        <Stack spacing={2}>
            {title && (
                <Typography variant="h6">
                    {title}
                </Typography>
            )}

            <Stack
                direction="row"
                gap={1}
                flexWrap="wrap"
            >
                <Chip label={`LLM calls: ${llmCalls}`} />

                <Chip label={`Tool calls: ${toolCalls}`} />

                <Chip
                    label={`Execution attempts: ${executionAttempts}`}
                />

                {submitting && (
                    <Chip color="primary" label="Submitting" />
                )}

                {!submitting && status === 'queued' && !retryPending && (
                    <Chip color="info" label="Queued" />
                )}

                {!submitting && status === 'queued' && retryPending && (
                    <Chip color="warning" label="Attempt failed · retry pending" />
                )}

                {!submitting && status === 'processing' && (
                    <Chip color="primary" label="Processing" />
                )}

                {running && !connected && !hasError && (
                    <Chip
                        color="warning"
                        label="Connecting / reconnecting"
                    />
                )}

                {loadingResult && (
                    <Chip color="info" label="Retrieving result" />
                )}

                {validated && (
                    <Chip color="success" label="Validated" />
                )}

                {status === 'failed' && (
                    <Chip color="error" label="Failed" />
                )}
            </Stack>

            {runId && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ overflowWrap: 'anywhere' }}
                >
                    Run ID: {runId}
                </Typography>
            )}

            <Divider />

            {attempts.length === 0 ? (
                <AgentExecutionTimeline
                    events={[]}
                    emptyMessage={emptyMessage}
                />
            ) : (
                attempts.map((attempt, index) => (
                    <Box key={index}>
                        {attempts.length > 1 && (
                            <Typography
                                variant="subtitle1"
                                fontWeight={600}
                                sx={{ mb: 2 }}
                            >
                                Execution Attempt {index + 1}
                            </Typography>
                        )}

                        <AgentExecutionTimeline
                            events={attempt}
                            emptyMessage={emptyMessage}
                            outcome={outcomeOf(index)}
                        />
                    </Box>
                ))
            )}

            {running && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                >
                    {connected
                        ? 'Connected to execution stream'
                        : 'Disconnected from execution stream'}
                </Typography>
            )}
        </Stack>
    );

    if (!framed) {
        return content;
    }

    return (
        <Card variant="outlined">
            <CardContent>{content}</CardContent>
        </Card>
    );
};
