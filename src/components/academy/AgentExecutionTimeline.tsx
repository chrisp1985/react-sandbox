import type { AgentEvent } from '../../api/academy';
import {
    Alert,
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

type Props = {
    events: AgentEvent[];
};

type TimelineItem = {
    id: string;
    title: string;
    detail?: string;
    toolName?: string;
    kind: 'llm' | 'tool';
    status: 'running' | 'completed' | 'failed';
    durationMs?: number;
};

function formatToolName(name: string): string {
    switch (name) {
        case 'get_academy_player':
            return 'Retrieve academy player evidence';

        case 'search_academy_policies':
            return 'Search academy policies';

        default:
            return name.replaceAll('_', ' ');
    }
}

function buildTimeline(
    events: AgentEvent[],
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
        }
    }

    return Array.from(items.values());
}

export const AgentExecutionTimeline = ({
    events,
}: Props) => {
    const items = buildTimeline(events);

    const agentFailed = events.find(
        event => event.type === 'agent_failed',
    );

    if (events.length === 0) {
        return (
            <Typography color="text.secondary">
                Awaiting assessment.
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
                            {item.kind === 'llm' ? (
                                <PsychologyIcon fontSize="small" />
                            ) : (
                                <BuildIcon fontSize="small" />
                            )}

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
        </Stack>
    );
};