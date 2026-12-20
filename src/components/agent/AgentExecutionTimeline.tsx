import type { AgentEvent } from '../../api/agentEvents';
import {
    buildTimeline,
    type AttemptOutcome,
    type TimelineItem,
    type TimelineItemStatus,
} from './agentTimeline';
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
import StopCircleOutlinedIcon from '@mui/icons-material/StopCircleOutlined';

type Props = {
    events: AgentEvent[];
    /** Shown before any event has arrived. */
    emptyMessage?: string;
    outcome?: AttemptOutcome;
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

const STATUS_CHIP_COLORS = {
    running: 'primary',
    completed: 'success',
    failed: 'error',
    interrupted: 'warning',
} as const;

const StatusIcon = ({ status }: { status: TimelineItemStatus }) => {
    switch (status) {
        case 'running':
            return <CircularProgress size={22} />;
        case 'failed':
            return <ErrorOutlineIcon color="error" />;
        case 'interrupted':
            return <StopCircleOutlinedIcon color="warning" />;
        default:
            return <CheckCircleOutlineIcon color="success" />;
    }
};

function statusLabel(item: TimelineItem): string {
    switch (item.status) {
        case 'running':
            return 'Running';
        case 'failed':
            return 'Failed';
        case 'interrupted':
            return 'Interrupted';
        default:
            return `${item.durationMs ?? 0}ms`;
    }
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
                        <StatusIcon status={item.status} />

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
                                label={statusLabel(item)}
                                color={STATUS_CHIP_COLORS[item.status]}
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