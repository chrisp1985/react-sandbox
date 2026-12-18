import type { AgentEvent } from '../../api/agentEvents';
import { formatToolName } from './toolLabels';
import {
    Alert,
    AlertTitle,
    Box,
    Chip,
    CircularProgress,
    Stack,
    Typography,
} from '@mui/material';

import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import PsychologyIcon from '@mui/icons-material/Psychology';
import BuildIcon from '@mui/icons-material/Build';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import FactCheckIcon from '@mui/icons-material/FactCheck';

/**
 * How the attempt shown ended, as far as the run tells: `running` while the
 * run is still processing it, `failed` once it was released for retry or the
 * run failed, `completed` once the run completed. The agent finishing is not
 * enough: the workflow validates its output afterwards.
 */
export type AttemptOutcome = 'running' | 'completed' | 'failed';

type Props = {
    events: AgentEvent[];
    /** Shown before any event has arrived. */
    emptyMessage?: string;
    outcome?: AttemptOutcome;
};

type TimelineItem = {
    id: string;
    title: string;
    detail?: string;
    toolName?: string;
    kind: 'llm' | 'tool' | 'agent' | 'validation';
    status: 'running' | 'completed' | 'failed';
    durationMs?: number;
};

const ITEM_ICONS = {
    llm: PsychologyIcon,
    tool: BuildIcon,
    agent: SmartToyIcon,
    validation: FactCheckIcon,
} as const;

const ItemIcon = ({ kind }: { kind: TimelineItem['kind'] }) => {
    const Icon = ITEM_ICONS[kind];

    return <Icon fontSize="small" />;
};

function buildTimeline(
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

export const AgentExecutionTimeline = ({
    events,
    emptyMessage = 'Awaiting assessment.',
    outcome,
}: Props) => {
    const items = buildTimeline(events, outcome);

    const agentFailed = events.find(
        event => event.type === 'agent_failed',
    );

    const attemptFailed = events.find(
        event => event.type === 'attempt_failed',
    );

    if (events.length === 0) {
        return (
            <Typography color="text.secondary">
                {emptyMessage}
            </Typography>
        );
    }

    return (
        <Stack spacing={0}>
            {items.map((item, index) => (
                <Box
                    key={item.id}
                    sx={{
                        display: 'flex',
                        gap: 2,
                    }}
                >
                    <Stack
                        alignItems="center"
                        sx={{ width: 28, flexShrink: 0 }}
                    >
                        {item.status === 'running' ? (
                            <CircularProgress size={22} />
                        ) : item.status === 'failed' ? (
                            <ErrorOutlineIcon color="error" />
                        ) : (
                            <CheckCircleOutlineIcon color="success" />
                        )}

                        {index < items.length - 1 && (
                            <Box
                                sx={{
                                    width: 2,
                                    flex: 1,
                                    bgcolor: 'divider',
                                    minHeight: 25,
                                }}
                            />
                        )}
                    </Stack>

                    <Box sx={{ flex: 1, minWidth: 0, pb: 3 }}>
                        <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            flexWrap="wrap"
                        >
                            <ItemIcon kind={item.kind} />

                            <Typography fontWeight={600}>
                                {item.title}
                            </Typography>

                            <Chip
                                size="small"
                                label={
                                    item.status === 'running'
                                        ? 'Running'
                                        : item.status === 'failed'
                                            ? 'Failed'
                                            : `${item.durationMs ?? 0}ms`
                                }
                                color={
                                    item.status === 'running'
                                        ? 'primary'
                                        : item.status === 'failed'
                                            ? 'error'
                                            : 'success'
                                }
                                variant="outlined"
                            />
                        </Stack>

                        {item.toolName && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mt: 1 }}
                            >
                                Tool:{' '}
                                <Box
                                    component="code"
                                    sx={{
                                        bgcolor: 'action.hover',
                                        px: 1,
                                        py: 0.5,
                                        borderRadius: 1,
                                        fontFamily: 'monospace',
                                    }}
                                >
                                    {item.toolName}
                                </Box>
                            </Typography>
                        )}                        

                        {item.detail && (
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    mt: 1,
                                    overflowWrap: 'anywhere',
                                }}
                            >
                                {item.detail}
                            </Typography>
                        )}
                    </Box>
                </Box>
            ))}

            {agentFailed && (
                <Alert severity="error">
                    {agentFailed.error}
                </Alert>
            )}

            {attemptFailed && (
                <Alert
                    severity={attemptFailed.retryScheduled ? 'warning' : 'error'}
                    sx={{ mt: agentFailed ? 1 : 0 }}
                >
                    <AlertTitle>
                        Attempt {attemptFailed.attempt} of {attemptFailed.maxAttempts} failed
                        {attemptFailed.retryScheduled
                            ? ' · queued for retry'
                            : ' · no retries left'}
                    </AlertTitle>
                    {attemptFailed.error}
                </Alert>
            )}
        </Stack>
    );
};