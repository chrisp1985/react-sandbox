import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    AlertTitle,
    Box,
    Button,
    Chip,
    Divider,
    LinearProgress,
    Stack,
    Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TimelineIcon from '@mui/icons-material/Timeline';

import { Title } from '../../components/ui/Title';
import { Panel } from '../../components/ui/Panel';
import { CustomCard } from '../../components/ui/CustomCard';
import { AgentExecutionPanel } from '../../components/agent/AgentExecutionPanel';
import {
    groupEventsByAttempt,
    type AgentEvent,
} from '../../api/agentEvents';
import {
    DEFAULT_RECOMMENDATIONS,
    DEFAULT_SEASON,
    PREMIER_LEAGUE_ID,
    TRANSFER_ANALYSIS_RUN_TYPE,
    getFootballClubs,
    inPitchOrder,
    isTransferAnalysisRun,
    submitTransferAnalysis,
    validationIssues,
    type ObservedPosition,
    type TransferAnalysisCriteria,
    type TransferAnalysisRequest,
    type TransferAnalysisRun,
} from '../../api/football';
import { useAgentRun } from '../../hooks/useAgentRun';
import { TransferAnalysisForm } from './components/TransferAnalysisForm';
import { TransferReport } from './components/TransferReport';
import {
    clearStoredRun,
    newStoredRun,
    readStoredRun,
    sameCriteria,
    selectedClubStorageKey,
    writeStoredRun,
    type StoredTransferRun,
} from './transferRunStorage';
import { positionLabel } from './transferFormatting';

const LEAGUE_ID = PREMIER_LEAGUE_ID;
const SEASON = DEFAULT_SEASON;

function buildCriteria(
    clubId: string,
    recommendationCount: number,
    positions: ObservedPosition[],
): TransferAnalysisCriteria {
    return {
        clubId,
        season: SEASON,
        leagueId: LEAGUE_ID,
        recruitmentLeagueIds: null,
        recommendationCount,
        positions: positions.length > 0 ? inPitchOrder(positions) : null,
    };
}

function describeCriteria(criteria: TransferAnalysisCriteria): string {
    const positions = criteria.positions
        ? criteria.positions.map(positionLabel).join(', ')
        : 'all positions';

    return `${criteria.recommendationCount} recommendation${criteria.recommendationCount === 1 ? '' : 's'}, ${positions}`;
}

function initialClubId(): string {
    return localStorage.getItem(selectedClubStorageKey(SEASON)) ?? '';
}

const TransferAnalysisPage = () => {
    const clubsQuery = useQuery({
        queryKey: ['football', 'clubs', LEAGUE_ID, SEASON],
        queryFn: ({ signal }) => getFootballClubs(LEAGUE_ID, SEASON, signal),
        staleTime: 5 * 60_000,
    });
    const clubs = clubsQuery.data ?? [];

    const [clubId, setClubId] = useState<string>(initialClubId);
    const [stored, setStored] = useState<StoredTransferRun | null>(() => {
        const club = initialClubId();
        return club ? readStoredRun(club, SEASON) : null;
    });
    const [recommendationCount, setRecommendationCount] = useState<number>(
        () => stored?.criteria.recommendationCount ?? DEFAULT_RECOMMENDATIONS,
    );
    const [positions, setPositions] = useState<ObservedPosition[]>(
        () => stored?.criteria.positions ?? [],
    );
    const [submitting, setSubmitting] = useState(false);
    const [submissionError, setSubmissionError] = useState<string[] | null>(null);
    const submittingRef = useRef(false);

    // A stored club that is no longer listed is treated as no selection.
    const selectedClub = clubs.find(club => club.clubId === clubId) ?? null;
    const activeClubId = selectedClub?.clubId ?? '';
    const activeStored =
        stored && stored.criteria.clubId === activeClubId ? stored : null;
    const runId = activeStored?.runId ?? null;

    const agent = useAgentRun<AgentEvent, unknown>(runId, { noun: 'analysis' });

    // --- Is what the hook holds really this club's run? ---------------------

    const runInfo =
        agent.runInfo && agent.runInfo.runId === runId ? agent.runInfo : null;

    const runMismatch = Boolean(
        runInfo &&
        activeStored &&
        (runInfo.runType !== TRANSFER_ANALYSIS_RUN_TYPE ||
            runInfo.subjectId !== activeStored.criteria.clubId),
    );

    let report: TransferAnalysisRun | null = null;
    let resultProblem: string | null = null;

    if (runInfo && activeStored && !runMismatch && agent.result !== null) {
        if (!isTransferAnalysisRun(agent.result)) {
            resultProblem =
                'The stored analysis result has an unexpected format and cannot be displayed.';
        } else if (!sameCriteria(agent.result.result.criteria, activeStored.criteria)) {
            resultProblem =
                'The analysis result does not match the criteria submitted for this club, so it is not shown.';
        } else {
            report = agent.result;
        }
    }

    const formCriteria = buildCriteria(activeClubId, recommendationCount, positions);
    const reportMatchesForm =
        report !== null && sameCriteria(report.result.criteria, formCriteria);

    const events = runMismatch
        ? []
        : agent.events
            .filter(event => event.runId === runId)
            .map(event => event.payload);

    // Forget a stored run that cannot be recovered, so a refresh starts clean.
    const unrecoverable = agent.runMissing || runMismatch || resultProblem !== null;

    useEffect(() => {
        if (activeStored && unrecoverable) {
            clearStoredRun(activeStored);
        }
    }, [activeStored, unrecoverable]);

    // --- Actions ------------------------------------------------------------

    // Between selecting a run and the hook confirming it (its effect has not
    // run yet), treat the run as being checked: no gap for a resubmission.
    const awaitingRun =
        runId !== null &&
        runInfo === null &&
        !agent.runMissing &&
        !agent.connectionError &&
        !agent.error;
    const checking = agent.checkingRun || awaitingRun;
    const running =
        !runMismatch && (agent.running || agent.loadingResult || awaitingRun);
    const busy = submitting || running;

    const selectClub = (nextClubId: string) => {
        setClubId(nextClubId);
        setSubmissionError(null);
        localStorage.setItem(selectedClubStorageKey(SEASON), nextClubId);

        const next = readStoredRun(nextClubId, SEASON);
        setStored(next);

        // Restore the criteria the club's last analysis was submitted with.
        if (next) {
            setRecommendationCount(next.criteria.recommendationCount);
            setPositions(next.criteria.positions ?? []);
        }
    };

    const restoreReportCriteria = () => {
        if (activeStored) {
            setRecommendationCount(activeStored.criteria.recommendationCount);
            setPositions(activeStored.criteria.positions ?? []);
        }
    };

    const forgetRun = () => {
        if (activeStored) {
            clearStoredRun(activeStored);
        }
        setStored(null);
    };

    const blockedByConnection = Boolean(agent.connectionError) && !unrecoverable;

    const canSubmit =
        activeClubId !== '' && !busy && !blockedByConnection;

    const runAnalysis = async () => {
        // The ref guards against double submission before state re-renders.
        if (submittingRef.current || !canSubmit) {
            return;
        }

        submittingRef.current = true;
        setSubmitting(true);
        setSubmissionError(null);

        const criteria = buildCriteria(activeClubId, recommendationCount, positions);
        const request: TransferAnalysisRequest = {
            clubId: criteria.clubId,
            season: criteria.season,
            leagueId: criteria.leagueId,
            recommendationCount: criteria.recommendationCount,
            // Omitted when no position is selected: every position.
            ...(criteria.positions ? { positions: criteria.positions } : {}),
        };

        try {
            const submission = await submitTransferAnalysis(request);
            const record = newStoredRun(submission.runId, criteria);

            writeStoredRun(record);
            setStored(record);
        } catch (error: unknown) {
            const issues = validationIssues(error);

            setSubmissionError(
                issues && issues.length > 0
                    ? issues
                    : [error instanceof Error ? error.message : 'Failed to submit the analysis'],
            );
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    };

    const submitLabel = submitting
        ? 'Submitting…'
        : running
            ? 'Analysis running…'
            : 'Run Transfer Analysis';

    // --- Status region ------------------------------------------------------

    const failed = !runMismatch && agent.status === 'failed';

    // The agent finishing is not the analysis finishing: its draft is then
    // validated, verified against the evidence and scored, and may be rejected.
    const attemptCount = events.filter(event => event.type === 'agent_started').length;
    const currentAttempt = groupEventsByAttempt(events).at(-1) ?? [];
    const agentFinished = currentAttempt.some(event => event.type === 'agent_completed');
    const retryPending = !runMismatch && agent.retryPending;

    const renderStatus = () => {
        if (!activeClubId) {
            return null;
        }

        if (submissionError) {
            return (
                <Alert severity="error">
                    <AlertTitle>The analysis could not be submitted</AlertTitle>
                    <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {submissionError.map((issue, i) => (
                            <li key={i}>{issue}</li>
                        ))}
                    </Box>
                </Alert>
            );
        }

        if (runMismatch) {
            return (
                <Alert severity="error">
                    <AlertTitle>Stored analysis does not belong to this club</AlertTitle>
                    The saved run is not a transfer analysis for {selectedClub?.name}. It has been
                    discarded; run a new analysis.
                </Alert>
            );
        }

        if (agent.runMissing) {
            return (
                <Alert severity="warning">
                    <AlertTitle>Previous analysis not found</AlertTitle>
                    {agent.error}
                </Alert>
            );
        }

        if (agent.connectionError) {
            return (
                <Alert
                    severity="warning"
                    action={
                        <Stack direction="row" spacing={1}>
                            <Button color="inherit" size="small" onClick={agent.retryConnection}>
                                Retry
                            </Button>
                            <Button color="inherit" size="small" onClick={forgetRun}>
                                Discard run
                            </Button>
                        </Stack>
                    }
                >
                    <AlertTitle>Connection interrupted</AlertTitle>
                    {agent.connectionError} The analysis keeps running on the server.
                </Alert>
            );
        }

        if (failed) {
            return (
                <Alert severity="error">
                    <AlertTitle>Analysis failed (execution error)</AlertTitle>
                    {agent.error ?? 'Agent execution failed.'} This is a failure of the analysis run,
                    not a finding about the evidence. You can run the analysis again.
                </Alert>
            );
        }

        if (resultProblem) {
            return (
                <Alert severity="error">
                    <AlertTitle>Result cannot be displayed</AlertTitle>
                    {resultProblem}
                </Alert>
            );
        }

        if (agent.error && !report) {
            return (
                <Alert severity="error">
                    <AlertTitle>Analysis error</AlertTitle>
                    {agent.error}
                </Alert>
            );
        }

        if (retryPending) {
            return (
                <Alert severity="warning" icon={false}>
                    <AlertTitle>
                        Attempt failed · queued for retry
                        {activeStored && ` · ${describeCriteria(activeStored.criteria)}`}
                    </AlertTitle>
                    {agent.retryMessage} The run has been queued again automatically and will
                    restart when a worker picks it up, which can take a few minutes. There is no need
                    to resubmit; you can leave the page and come back.
                    <LinearProgress color="warning" sx={{ mt: 1.5 }} />
                </Alert>
            );
        }

        if (submitting || running) {
            const attempt = attemptCount > 1 ? ` (attempt ${attemptCount})` : '';
            const stage = submitting
                ? 'Submitting the analysis request…'
                : checking
                    ? 'Checking the saved analysis…'
                    : agent.loadingResult
                        ? 'Retrieving the completed report…'
                        : agent.status === 'queued'
                            ? 'Queued: waiting for an analysis worker.'
                            : agentFinished
                                ? `Validating${attempt}: the agent has finished; its draft is being validated, checked against the retrieved evidence and scored.`
                                : `Processing${attempt}: the agent is gathering squad, tactical and candidate evidence.`;

            return (
                <Alert severity="info" icon={false}>
                    <AlertTitle>
                        {submitting
                            ? 'Submitting'
                            : checking
                                ? 'Checking'
                                : agent.status === 'queued'
                                    ? 'Queued'
                                    : agentFinished
                                        ? 'Validating'
                                        : 'Processing'}
                        {activeStored && ` · ${describeCriteria(activeStored.criteria)}`}
                    </AlertTitle>
                    {stage} This can take a few minutes; you can leave the page and come back.
                    <LinearProgress sx={{ mt: 1.5 }} />
                </Alert>
            );
        }

        if (report && !reportMatchesForm) {
            return (
                <Alert
                    severity="info"
                    action={
                        <Button color="inherit" size="small" onClick={restoreReportCriteria}>
                            Show report
                        </Button>
                    }
                >
                    <AlertTitle>Selections changed</AlertTitle>
                    The latest report for {selectedClub?.name} was produced for{' '}
                    {describeCriteria(report.result.criteria)}. Run a new analysis for the current
                    selections, or restore those selections to view it.
                </Alert>
            );
        }

        if (!activeStored) {
            return (
                <Alert severity="info" variant="outlined">
                    No analysis has been run for {selectedClub?.name} in {SEASON}. Choose the
                    criteria and run a transfer analysis.
                </Alert>
            );
        }

        return null;
    };

    const showTimeline = Boolean(activeStored) && !runMismatch;

    return (
        <>
            <Title text="Transfer Analysis" />

            <Panel colour="primary">
                <CustomCard>
                    <Typography variant="h4" sx={{ fontFamily: '"Bebas Neue", sans-serif' }}>
                        Premier League Transfer Analysis · {SEASON}
                    </Typography>
                    <p>
                        An AI agent analyses a Premier League club&apos;s observed tactics and squad usage, then
                        searches ingested matches for players whose observed output fits the club&apos;s needs.
                        Every recommendation is checked against the evidence the football tools returned and
                        scored with deterministic suitability profiles.
                    </p>
                    <Typography variant="body2" color="text.secondary">
                        Observed match performance only: no contract, wage, valuation or availability data.
                        Suitability scores are heuristic and are not a probability of a successful transfer.
                    </Typography>
                </CustomCard>
            </Panel>

            <Panel colour="secondary">
                <CustomCard>
                    <Stack spacing={3}>
                        <Typography variant="h5" component="h2" fontWeight={700}>
                            Recruitment brief
                        </Typography>

                        <TransferAnalysisForm
                            clubs={clubs}
                            clubsLoading={clubsQuery.isPending}
                            clubsError={clubsQuery.isError ? clubsQuery.error.message : null}
                            onRetryClubs={() => void clubsQuery.refetch()}
                            clubId={activeClubId}
                            onClubChange={selectClub}
                            recommendationCount={recommendationCount}
                            onRecommendationCountChange={setRecommendationCount}
                            positions={positions}
                            onPositionsChange={setPositions}
                            clubLocked={submitting}
                            criteriaLocked={busy}
                            canSubmit={canSubmit}
                            submitLabel={submitLabel}
                            busy={busy}
                            onSubmit={() => void runAnalysis()}
                        />

                        {clubsQuery.isSuccess && clubs.length > 0 && !activeClubId && (
                            <Typography color="text.secondary">
                                Select a recruiting club to begin.
                            </Typography>
                        )}

                        {renderStatus()}

                        {report && reportMatchesForm && (
                            <>
                                <Divider />
                                <TransferReport run={report} clubs={clubs} />
                            </>
                        )}

                        {showTimeline && (
                            <Accordion
                                disableGutters
                                variant="outlined"
                                sx={{ borderRadius: 2, '&:before': { display: 'none' } }}
                            >
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                                        <TimelineIcon fontSize="small" />
                                        <Typography fontWeight={600}>Agent execution</Typography>
                                        {agent.status && (
                                            <Chip
                                                size="small"
                                                variant="outlined"
                                                color={
                                                    agent.status === 'completed'
                                                        ? 'success'
                                                        : agent.status === 'failed'
                                                            ? 'error'
                                                            : retryPending
                                                                ? 'warning'
                                                                : 'primary'
                                                }
                                                label={retryPending ? 'retry pending' : agent.status}
                                            />
                                        )}
                                    </Stack>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Stack spacing={2}>
                                        <AgentExecutionPanel
                                            framed={false}
                                            title=""
                                            events={events}
                                            runId={runId}
                                            status={agent.status}
                                            submitting={submitting}
                                            running={agent.running}
                                            connected={agent.connected}
                                            hasError={Boolean(agent.error)}
                                            loadingResult={agent.loadingResult}
                                            validated={report !== null}
                                            retryPending={retryPending}
                                            emptyMessage="Waiting for the analysis to start."
                                        />
                                        {report && (
                                            <Typography variant="body2" color="text.secondary">
                                                Recorded usage: {report.usage.llmCalls} LLM calls ·{' '}
                                                {report.usage.toolCalls} tool calls ·{' '}
                                                {report.usage.inputTokens.toLocaleString()} input tokens ·{' '}
                                                {report.usage.outputTokens.toLocaleString()} output tokens ·{' '}
                                                {(report.usage.durationMs / 1000).toFixed(1)}s
                                            </Typography>
                                        )}
                                        {activeStored && (
                                            <Typography variant="caption" color="text.secondary">
                                                Submitted {new Date(activeStored.submittedAt).toLocaleString()} for{' '}
                                                {describeCriteria(activeStored.criteria)}.
                                            </Typography>
                                        )}
                                    </Stack>
                                </AccordionDetails>
                            </Accordion>
                        )}
                    </Stack>
                </CustomCard>
            </Panel>
        </>
    );
};

export default TransferAnalysisPage;
