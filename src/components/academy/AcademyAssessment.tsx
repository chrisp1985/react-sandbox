import { useEffect, useRef, useState } from 'react';

import {
    streamPromotionAssessment,
    type AcademyPlayer,
    type AgentEvent,
    type PromotionAssessmentResult,
} from '../../api/academy';

import {
    Stack,
    Typography,
    Button,
    Card,
    CardContent,
    Alert,
    AlertTitle,
    Chip,
    Divider,
    LinearProgress,
    Box,
} from '@mui/material';

import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { AgentExecutionTimeline } from './AgentExecutionTimeline';

type AcademyAssessmentProps = {
    player: AcademyPlayer;
};

export const AcademyAssessment = ({
    player,
}: AcademyAssessmentProps) => {
    const [events, setEvents] = useState<AgentEvent[]>([]);

    const [result, setResult] =
        useState<PromotionAssessmentResult | null>(null);

    const [running, setRunning] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const controllerRef =
        useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            controllerRef.current?.abort();
        };
    }, []);

    const runAssessment = async () => {
        if (controllerRef.current) {
            return;
        }

        const controller = new AbortController();

        controllerRef.current = controller;

        setEvents([]);
        setResult(null);
        setError(null);
        setRunning(true);

        try {
            const assessment =
                await streamPromotionAssessment(
                    player.playerId,
                    event => {
                        if (!controller.signal.aborted) {
                            setEvents(previous => [
                                ...previous,
                                event,
                            ]);
                        }
                    },
                    controller.signal,
                );

            if (!controller.signal.aborted) {
                if (assessment.playerId !== player.playerId) {
                    throw new Error(
                        'Assessment returned an unexpected player',
                    );
                }

                setResult(assessment);
            }
        } catch (error: unknown) {
            if (!controller.signal.aborted) {
                setError(
                    error instanceof Error
                        ? error.message
                        : 'Assessment failed',
                );
            }
        } finally {
            controllerRef.current = null;

            if (!controller.signal.aborted) {
                setRunning(false);
            }
        }
    };

    const llmCalls = events.filter(
        event => event.type === 'llm_call_started',
    ).length;

    const toolCalls = events.filter(
        event => event.type === 'tool_started',
    ).length;

    const recommendation =
        result?.assessment.recommendation;

    return (
        <Stack spacing={3}>
            <Typography variant="h5">
                AI Promotion Assessment
            </Typography>

            <Typography>
                Evaluate {player.name} against the
                academy promotion policies.
            </Typography>

            <Button
                variant="contained"
                startIcon={<AutoAwesomeIcon />}
                disabled={running}
                onClick={runAssessment}
            >
                {running
                    ? 'Assessment Running...'
                    : 'Run Promotion Assessment'}
            </Button>

            {running && <LinearProgress />}

            {error && (
                <Alert severity="error">
                    <AlertTitle>Assessment failed</AlertTitle>
                    {error}
                </Alert>
            )}

            <Card variant="outlined">
                <CardContent>
                    <Stack spacing={2}>
                        <Typography variant="h6">
                            Agent Execution Timeline
                        </Typography>

                        <Stack
                            direction="row"
                            spacing={1}
                            flexWrap="wrap"
                        >
                            <Chip label={`LLM calls: ${llmCalls}`} />
                            <Chip label={`Tool calls: ${toolCalls}`} />

                            {running && (
                                <Chip
                                    color="primary"
                                    label="Running"
                                />
                            )}

                            {result && (
                                <Chip
                                    color="success"
                                    label="Validated"
                                />
                            )}

                            {error && (
                                <Chip
                                    color="error"
                                    label="Failed"
                                />
                            )}
                        </Stack>

                        <Divider />

                        <AgentExecutionTimeline
                            events={events}
                        />
                    </Stack>
                </CardContent>
            </Card>

            <Card variant="outlined">
                <CardContent>
                    <Stack spacing={2}>
                        <Typography variant="h6">
                            Assessment Result
                        </Typography>

                        {!result ? (
                            <Typography color="text.secondary">
                                {running
                                    ? 'Gathering evidence and evaluating policies...'
                                    : 'No assessment generated.'}
                            </Typography>
                        ) : (
                            <>
                                <Alert
                                    severity={
                                        recommendation === 'recommend'
                                            ? 'success'
                                            : recommendation === 'do_not_recommend'
                                                ? 'error'
                                                : 'warning'
                                    }
                                >
                                    <AlertTitle>
                                        {recommendation
                                            ?.replaceAll('_', ' ')
                                            .toUpperCase()}
                                    </AlertTitle>

                                    {result.assessment.summary}
                                </Alert>

                                <Typography variant="h6">
                                    Assessment Reasons
                                </Typography>

                                <Box component="ul" sx={{ mt: 0 }}>
                                    {result.assessment.reasons.map(
                                        (reason, index) => (
                                            <li key={index}>
                                                <Typography>
                                                    {reason}
                                                </Typography>
                                            </li>
                                        ),
                                    )}
                                </Box>

                                {result.assessment.missingEvidence.length > 0 && (
                                    <>
                                        <Typography variant="h6">
                                            Missing Evidence
                                        </Typography>

                                        <Box component="ul" sx={{ mt: 0 }}>
                                            {result.assessment.missingEvidence.map(
                                                (evidence, index) => (
                                                    <li key={index}>
                                                        <Typography>
                                                            {evidence}
                                                        </Typography>
                                                    </li>
                                                ),
                                            )}
                                        </Box>
                                    </>
                                )}

                                <Typography variant="h6">
                                    Policy References
                                </Typography>

                                <Stack
                                    direction="row"
                                    gap={1}
                                    flexWrap="wrap"
                                >
                                    {result.assessment.policyChunkIds.map(
                                        (id, index) => (
                                            <Chip
                                                key={`${id}-${index}`}
                                                label={id}
                                                size="small"
                                                variant="outlined"
                                            />
                                        ),
                                    )}
                                </Stack>

                                <Divider />

                                <Typography variant="h6">
                                    Execution Metrics
                                </Typography>

                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: {
                                            xs: 'repeat(2, 1fr)',
                                            sm: 'repeat(3, 1fr)',
                                        },
                                        gap: 2,
                                    }}
                                >
                                    {[
                                        {
                                            label: 'Duration',
                                            value:
                                                `${(result.usage.durationMs / 1000).toFixed(2)}s`,
                                        },
                                        {
                                            label: 'LLM Calls',
                                            value: result.usage.llmCalls,
                                        },
                                        {
                                            label: 'Tool Calls',
                                            value: result.usage.toolCalls,
                                        },
                                        {
                                            label: 'Input Tokens',
                                            value: result.usage.inputTokens.toLocaleString(),
                                        },
                                        {
                                            label: 'Output Tokens',
                                            value: result.usage.outputTokens.toLocaleString(),
                                        },
                                        {
                                            label: 'Policy Citations',
                                            value: result.assessment.policyChunkIds.length,
                                        },
                                    ].map(metric => (
                                        <Box
                                            key={metric.label}
                                            sx={{
                                                p: 2,
                                                border: 1,
                                                borderColor: 'divider',
                                                borderRadius: 2,
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                            >
                                                {metric.label}
                                            </Typography>

                                            <Typography variant="h5">
                                                {metric.value}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </>
                        )}
                    </Stack>
                </CardContent>
            </Card>
        </Stack>
    );
};