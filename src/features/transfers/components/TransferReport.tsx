import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    AlertTitle,
    Box,
    Chip,
    Divider,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import type { ReactNode } from 'react';

import type {
    FootballClub,
    Priority,
    TacticalObservation,
    TransferAnalysisRun,
} from '../../../api/football';
import {
    formatDate,
    formatPercentage,
    LIMITATION_TITLES,
    positionLabel,
    PRIORITY_LABELS,
} from '../transferFormatting';
import { EvidenceList } from './EvidenceList';
import { RecommendationCard } from './RecommendationCard';
import { ClubBadge } from './TransferMedia';

type Props = {
    run: TransferAnalysisRun;
    clubs: FootballClub[];
    /**
     * Shown at the very top of the report, e.g. to mark test fixtures so they
     * can never be mistaken for a live analysis.
     */
    banner?: ReactNode;
};

const Section = ({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle?: string;
    children: ReactNode;
}) => (
    <Box component="section">
        <Typography
            variant="h5"
            component="h3"
            sx={{ fontFamily: '"Bebas Neue", sans-serif', letterSpacing: 0.5 }}
        >
            {title}
        </Typography>
        {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {subtitle}
            </Typography>
        )}
        <Box sx={{ mt: 1 }}>{children}</Box>
    </Box>
);

const Tile = ({ label, value, caption }: { label: string; value: string; caption?: string }) => (
    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
        <Typography variant="caption" color="text.secondary">
            {label}
        </Typography>
        <Typography variant="h5" fontWeight={700}>
            {value}
        </Typography>
        {caption && (
            <Typography variant="caption" color="text.secondary">
                {caption}
            </Typography>
        )}
    </Paper>
);

const PRIORITY_CHIP: Record<Priority, { variant: 'filled' | 'outlined'; color: 'primary' | 'default' }> = {
    high: { variant: 'filled', color: 'primary' },
    medium: { variant: 'outlined', color: 'primary' },
    low: { variant: 'outlined', color: 'default' },
};

const ObservationEvidence = ({
    title,
    observations,
}: {
    title: string;
    observations: TacticalObservation[];
}) => (
    <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            {title}
        </Typography>
        {observations.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
                None recorded.
            </Typography>
        ) : (
            <Stack spacing={2}>
                {observations.map((observation, index) => (
                    <Box key={index}>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            {observation.statement}
                        </Typography>
                        <EvidenceList evidence={observation.evidence} />
                    </Box>
                ))}
            </Stack>
        )}
    </Box>
);

/** The transfer analysis report: a recruitment dashboard for one result. */
export const TransferReport = ({ run, clubs, banner }: Props) => {
    const { result, usage } = run;
    const { criteria, tacticalAssessment: tactics, dataCoverage: coverage } = result;
    const clubsById = new Map(clubs.map(club => [club.clubId, club]));
    const targetClub = clubsById.get(criteria.clubId);
    const insufficient = result.outcome === 'insufficient_evidence';
    const playerNames = new Map(
        result.recommendations.map(r => [r.player.playerId, r.player.name]),
    );
    const accordionSx = { borderRadius: 2, '&:before': { display: 'none' } };

    return (
        <Stack spacing={4}>
            {banner}

            {/* Report header */}
            <Paper
                sx={{
                    p: { xs: 2, md: 3 },
                    borderRadius: 2,
                    bgcolor: 'nav.background',
                    color: 'common.white',
                }}
            >
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                    <ClubBadge
                        name={targetClub?.name ?? criteria.clubId}
                        imageUrl={targetClub?.imageUrl}
                        size={64}
                    />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="overline" sx={{ opacity: 0.8 }}>
                            Transfer analysis · {criteria.season}
                        </Typography>
                        <Typography
                            variant="h3"
                            sx={{ fontFamily: '"Bebas Neue", sans-serif', lineHeight: 1 }}
                        >
                            {targetClub?.name ?? `Club ${criteria.clubId}`}
                        </Typography>
                        <Stack direction="row" gap={1} flexWrap="wrap" sx={{ mt: 1 }}>
                            <Chip
                                size="small"
                                sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'common.white' }}
                                label={`${criteria.recommendationCount} requested`}
                            />
                            <Chip
                                size="small"
                                sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'common.white' }}
                                label={
                                    criteria.positions
                                        ? criteria.positions.map(positionLabel).join(', ')
                                        : 'All positions'
                                }
                            />
                            <Chip
                                size="small"
                                sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'common.white' }}
                                label={
                                    criteria.recruitmentLeagueIds
                                        ? `${criteria.recruitmentLeagueIds.length} recruitment leagues`
                                        : 'All ingested leagues searched'
                                }
                            />
                        </Stack>
                    </Box>
                    <Chip
                        icon={<SportsSoccerIcon />}
                        color={insufficient ? 'warning' : 'success'}
                        label={
                            insufficient
                                ? 'Insufficient evidence'
                                : `${result.recommendations.length} recommendation${result.recommendations.length === 1 ? '' : 's'}`
                        }
                    />
                </Stack>
            </Paper>

            {insufficient && (
                <Alert severity="warning" variant="outlined">
                    <AlertTitle>Insufficient evidence for a recommendation</AlertTitle>
                    The analysis completed successfully, but the observed match data did not justify
                    recommending any player. This is an evidence outcome, not an execution failure.
                    {result.missingEvidence.length > 0 && ' The missing evidence is listed below.'}
                </Alert>
            )}

            {result.shortfall && (
                <Alert severity="info" variant="outlined">
                    <AlertTitle>
                        {result.shortfall.provided} of {result.shortfall.requested} requested
                        recommendations returned
                    </AlertTitle>
                    {result.shortfall.reason}
                </Alert>
            )}

            <Section title="Executive summary">
                <Typography sx={{ whiteSpace: 'pre-line' }}>{result.executiveSummary}</Typography>
            </Section>

            <Section title="Tactical assessment">
                <Stack spacing={2}>
                    {tactics.status === 'insufficient_evidence' && (
                        <Alert severity="warning">
                            The tactical profile could not be assessed from the available evidence.
                        </Alert>
                    )}
                    <Typography>{tactics.summary}</Typography>

                    <Box>
                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                            Observed starting formations
                        </Typography>
                        {tactics.formations.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                No formations reported.
                            </Typography>
                        ) : (
                            <Stack direction="row" gap={1} flexWrap="wrap">
                                {tactics.formations.map(formation => (
                                    <Chip
                                        key={formation.formation}
                                        variant="outlined"
                                        label={`${formation.formation} · ${formation.matches} match${formation.matches === 1 ? '' : 'es'} (${formatPercentage(formation.proportion)})`}
                                    />
                                ))}
                            </Stack>
                        )}
                        {tactics.matchesWithoutFormation > 0 && (
                            <Typography variant="caption" color="text.secondary">
                                {tactics.matchesWithoutFormation} match
                                {tactics.matchesWithoutFormation === 1 ? '' : 'es'} without a reported formation.
                            </Typography>
                        )}
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                            gap: 2,
                        }}
                    >
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                                Playing characteristics
                            </Typography>
                            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                                {tactics.characteristics.map((c, i) => (
                                    <li key={i}><Typography variant="body2">{c.statement}</Typography></li>
                                ))}
                            </Box>
                            {tactics.characteristics.length === 0 && (
                                <Typography variant="body2" color="text.secondary">None recorded.</Typography>
                            )}
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                                Tactical limitations
                            </Typography>
                            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                                {tactics.limitations.map((c, i) => (
                                    <li key={i}><Typography variant="body2">{c.statement}</Typography></li>
                                ))}
                            </Box>
                            {tactics.limitations.length === 0 && (
                                <Typography variant="body2" color="text.secondary">None recorded.</Typography>
                            )}
                        </Box>
                    </Box>

                    <Accordion disableGutters variant="outlined" sx={accordionSx}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography fontWeight={600}>Supporting tactical evidence</Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Stack spacing={3}>
                                <ObservationEvidence title="Characteristics" observations={tactics.characteristics} />
                                <ObservationEvidence title="Limitations" observations={tactics.limitations} />
                            </Stack>
                        </AccordionDetails>
                    </Accordion>
                </Stack>
            </Section>

            <Section title="Squad needs and recruitment priorities">
                {result.squadNeeds.length === 0 ? (
                    <Typography color="text.secondary">No squad needs were identified.</Typography>
                ) : (
                    <Stack spacing={1.5}>
                        {result.squadNeeds.map((need, index) => (
                            <Paper key={`${need.position}-${index}`} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                                <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
                                    <Typography fontWeight={700}>{positionLabel(need.position)}</Typography>
                                    <Chip
                                        size="small"
                                        variant={PRIORITY_CHIP[need.priority].variant}
                                        color={PRIORITY_CHIP[need.priority].color}
                                        label={PRIORITY_LABELS[need.priority]}
                                    />
                                </Stack>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                    {need.rationale}
                                </Typography>
                                <Accordion disableGutters elevation={0} sx={{ mt: 1, bgcolor: 'transparent', '&:before': { display: 'none' } }}>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 0, minHeight: 0 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Evidence ({need.evidence.length})
                                        </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails sx={{ px: 0 }}>
                                        <EvidenceList evidence={need.evidence} playerNames={playerNames} />
                                    </AccordionDetails>
                                </Accordion>
                            </Paper>
                        ))}
                    </Stack>
                )}
            </Section>

            <Section
                title="Player recommendations"
                subtitle="Suitability is a heuristic 0–100 fit of observed output to the role's scoring profile, not a probability of transfer success. Evidence confidence is shown separately."
            >
                {result.recommendations.length === 0 ? (
                    <Typography color="text.secondary">
                        No players are recommended: the evidence did not justify a recommendation.
                    </Typography>
                ) : (
                    <Stack spacing={2}>
                        {result.recommendations.map(recommendation => (
                            <RecommendationCard
                                key={recommendation.player.playerId}
                                recommendation={recommendation}
                                clubsById={clubsById}
                            />
                        ))}
                    </Stack>
                )}
            </Section>

            {result.missingEvidence.length > 0 && (
                <Section title="Missing evidence">
                    <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                        {result.missingEvidence.map((item, index) => (
                            <li key={index}><Typography variant="body2">{item}</Typography></li>
                        ))}
                    </Box>
                </Section>
            )}

            <Section title="Data coverage">
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' },
                        gap: 1.5,
                    }}
                >
                    <Tile label="Club matches" value={String(coverage.targetClubMatches)} caption="ingested in scope" />
                    <Tile
                        label="With advanced stats"
                        value={String(coverage.targetClubMatchesWithAdvancedStatistics)}
                        caption={`of ${coverage.targetClubMatches} club matches`}
                    />
                    <Tile
                        label="With line-ups"
                        value={String(coverage.targetClubMatchesWithLineups)}
                        caption={`of ${coverage.targetClubMatches} club matches`}
                    />
                    <Tile label="Recruitment matches" value={String(coverage.recruitmentMatches)} caption="searched" />
                    <Tile label="Candidates considered" value={String(coverage.candidatesConsidered)} />
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    Matches from {formatDate(coverage.earliestKickoffDate)} to {formatDate(coverage.latestKickoffDate)} (UTC kick-off dates).
                </Typography>
            </Section>

            <Section title="Analysis limitations">
                <Stack spacing={1}>
                    {result.limitations.map(limitation => (
                        <Alert key={limitation.code} severity="info" variant="outlined" icon={false}>
                            <AlertTitle sx={{ mb: 0.25 }}>
                                {LIMITATION_TITLES[limitation.code] ?? limitation.code}
                            </AlertTitle>
                            {limitation.message}
                        </Alert>
                    ))}
                </Stack>
            </Section>

            <Divider />

            <Typography variant="caption" color="text.secondary">
                Generated from {usage.llmCalls} LLM calls and {usage.toolCalls} tool calls over locally ingested,
                observed match data in {(usage.durationMs / 1000).toFixed(1)}s. No contract, wage, valuation or
                availability data is used.
            </Typography>
        </Stack>
    );
};
