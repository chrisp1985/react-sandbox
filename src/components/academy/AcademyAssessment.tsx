import { useEffect, useState } from 'react';

import {
    submitPromotionAssessment,
    type AcademyPlayer,
    type AgentEvent,
    type PromotionAssessmentResult,
} from '../../api/academy';

import { useAgentRun } from '../../hooks/useAgentRun';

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
    const storageKey =
        `academy-promotion-run:${player.playerId}`;

    const [runId, setRunId] = useState<string | null>(
        () => localStorage.getItem(storageKey),
    );

    const [submitting, setSubmitting] = useState(false);

    const [submissionError, setSubmissionError] =
        useState<string | null>(null);

    const agent = useAgentRun<
        AgentEvent,
        PromotionAssessmentResult
    >(runId);

    useEffect(() => {
        if (
            agent.runMissing &&
            localStorage.getItem(storageKey) === runId
        ) {
            localStorage.removeItem(storageKey);
        }
    }, [agent.runMissing, storageKey, runId]);    

    const events = agent.events.map(
        event => event.payload,
    );

    const attempts = events.reduce<AgentEvent[][]>(
        (groups, event) => {
            if (
                event.type === 'agent_started' ||
                groups.length === 0
            ) {
                groups.push([]);
            }

            groups[groups.length - 1].push(event);

            return groups;
        },
        [],
    );    

    const result =
        agent.result?.playerId === player.playerId
            ? agent.result
            : null;

    const error =
        submissionError ??
        agent.error ??
        (agent.result && !result
            ? 'Assessment returned an unexpected player'
            : null);

    const running =
        submitting ||
        agent.running ||
        agent.loadingResult;

    const runAssessment = async () => {
        if (running || agent.connectionError) {
            return;
        }

        setSubmitting(true);
        setSubmissionError(null);

        try {
            const submission =
                await submitPromotionAssessment(
                    player.playerId,
                );

            localStorage.setItem(
                storageKey,
                submission.runId,
            );

            setRunId(submission.runId);
        } catch (error: unknown) {
            setSubmissionError(
                error instanceof Error
                    ? error.message
                    : 'Failed to submit assessment',
            );
        } finally {
            setSubmitting(false);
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
                disabled={running || Boolean(agent.connectionError)}
                onClick={runAssessment}
            >
                {submitting
                    ? 'Submitting Assessment...'
                    : running
                        ? 'Assessment Running...'
                        : 'Run Promotion Assessment'}
            </Button>

            {agent.connectionError && (
                <Alert
                    severity="warning"
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={agent.retryConnection}
                        >
                            Retry
                        </Button>
                    }
                >
                    <AlertTitle>Connection interrupted</AlertTitle>
                    {agent.connectionError}
                </Alert>
            )}            

            {running && <LinearProgress />}

            {error && (
                <Alert severity="error">
                    <AlertTitle>
                        {agent.status === 'failed'
                            ? 'Assessment failed'
                            : 'Assessment error'}
                    </AlertTitle>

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
                            <Chip
                                label={`LLM calls: ${llmCalls}`}
                            />

                            <Chip
                                label={`Tool calls: ${toolCalls}`}
                            />

                            {submitting && (
                                <Chip
                                    color="primary"
                                    label="Submitting"
                                />
                            )}

                            {!submitting &&
                                agent.status === 'queued' && (
                                    <Chip
                                        color="info"
                                        label="Queued"
                                    />
                                )}

                            {!submitting &&
                                agent.status === 'processing' && (
                                    <Chip
                                        color="primary"
                                        label="Processing"
                                    />
                                )}

                            {agent.running &&
                                !agent.connected &&
                                !agent.error && (
                                    <Chip
                                        color="warning"
                                        label="Connecting / reconnecting"
                                    />
                                )}

                            {agent.loadingResult && (
                                <Chip
                                    color="info"
                                    label="Retrieving result"
                                />
                            )}

                            {result && (
                                <Chip
                                    color="success"
                                    label="Validated"
                                />
                            )}

                            {agent.status === 'failed' && (
                                <Chip
                                    color="error"
                                    label="Failed"
                                />
                            )}
                        </Stack>

                        {runId && (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                    overflowWrap: 'anywhere',
                                }}
                            >
                                Run ID: {runId}
                            </Typography>
                        )}

                        <Divider />

                        {attempts.length === 0 ? (
                            <AgentExecutionTimeline events={[]} />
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
                                    />
                                </Box>
                            ))
                        )}

                        {agent.running && (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {agent.connected
                                    ? 'Connected to execution stream'
                                    : 'Disconnected from execution stream'}
                            </Typography>
                        )}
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
                                {agent.loadingResult
                                    ? 'Retrieving assessment result...'
                                    : running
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

                                <Box
                                    component="ul"
                                    sx={{ mt: 0 }}
                                >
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

                                {result.assessment.missingEvidence
                                    .length > 0 && (
                                    <>
                                        <Typography variant="h6">
                                            Missing Evidence
                                        </Typography>

                                        <Box
                                            component="ul"
                                            sx={{ mt: 0 }}
                                        >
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
                                                `${(
                                                    result.usage.durationMs / 1000
                                                ).toFixed(2)}s`,
                                        },
                                        {
                                            label: 'LLM Calls',
                                            value:
                                                result.usage.llmCalls,
                                        },
                                        {
                                            label: 'Tool Calls',
                                            value:
                                                result.usage.toolCalls,
                                        },
                                        {
                                            label: 'Input Tokens',
                                            value:
                                                result.usage.inputTokens
                                                    .toLocaleString(),
                                        },
                                        {
                                            label: 'Output Tokens',
                                            value:
                                                result.usage.outputTokens
                                                    .toLocaleString(),
                                        },
                                        {
                                            label: 'Policy Citations',
                                            value:
                                                result.assessment
                                                    .policyChunkIds.length,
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