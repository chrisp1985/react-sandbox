import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Card,
    CardContent,
    Chip,
    Divider,
    LinearProgress,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import ThumbUpAltOutlinedIcon from '@mui/icons-material/ThumbUpAltOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import type { ReactNode } from 'react';

import type {
    ConfidenceLevel,
    FootballClub,
    TransferRecommendation,
} from '../../../api/football';
import {
    CONFIDENCE_LABELS,
    criterionLabel,
    formatDate,
    formatStatistic,
    metricLabel,
    positionLabel,
    statisticCoverage,
} from '../transferFormatting';
import { ClubBadge, PlayerImagePlaceholder } from './TransferMedia';

type Props = {
    recommendation: TransferRecommendation;
    clubsById: ReadonlyMap<string, FootballClub>;
};

const CONFIDENCE_STYLE: Record<
    ConfidenceLevel,
    { color: 'success' | 'info' | 'warning'; icon: ReactNode }
> = {
    high: { color: 'success', icon: <VerifiedOutlinedIcon fontSize="small" /> },
    medium: { color: 'info', icon: <InfoOutlinedIcon fontSize="small" /> },
    low: { color: 'warning', icon: <ReportProblemOutlinedIcon fontSize="small" /> },
};

export const SuitabilityMeter = ({ score }: { score: number }) => (
    <Box sx={{ minWidth: 160 }}>
        <Stack direction="row" alignItems="baseline" spacing={0.75}>
            <Typography variant="h4" component="span" fontWeight={700} lineHeight={1}>
                {score.toLocaleString(undefined, { maximumFractionDigits: 1 })}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
                suitability
            </Typography>
            <Tooltip title="Heuristic fit of observed output to the role's scoring profile (0–100). Not a probability of transfer success.">
                <HelpOutlineIcon sx={{ fontSize: 16, color: 'text.secondary', alignSelf: 'center' }} />
            </Tooltip>
        </Stack>
        <LinearProgress
            variant="determinate"
            value={Math.max(0, Math.min(100, score))}
            aria-label={`Suitability ${score}%`}
            sx={{ mt: 1, height: 8, borderRadius: 4 }}
        />
    </Box>
);

const BulletList = ({
    title,
    items,
    icon,
    empty,
}: {
    title: string;
    items: string[];
    icon: ReactNode;
    empty: string;
}) => (
    <Box>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            {icon}
            <Typography variant="subtitle2" fontWeight={700}>
                {title}
            </Typography>
        </Stack>
        {items.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
                {empty}
            </Typography>
        ) : (
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                {items.map((item, index) => (
                    <li key={index}>
                        <Typography variant="body2">{item}</Typography>
                    </li>
                ))}
            </Box>
        )}
    </Box>
);

export const RecommendationCard = ({ recommendation, clubsById }: Props) => {
    const r = recommendation;
    const confidence = CONFIDENCE_STYLE[r.evidenceConfidence.level];
    const observed = r.mostRecentObservedClub;
    const observedClubs =
        observed.status === 'observed' && observed.club
            ? [observed.club]
            : observed.clubs;

    return (
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
            <CardContent>
                <Stack spacing={2}>
                    {/* Header: rank, player, role, scores */}
                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={2}
                        alignItems={{ xs: 'flex-start', md: 'center' }}
                    >
                        <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                            <Box
                                sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    bgcolor: 'nav.background',
                                    color: 'common.white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    flexShrink: 0,
                                }}
                                aria-label={`Rank ${r.rank}`}
                            >
                                {r.rank}
                            </Box>
                            <PlayerImagePlaceholder name={r.player.name} />
                            <Box sx={{ minWidth: 0 }}>
                                <Typography variant="h6" fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
                                    {r.player.name}
                                </Typography>
                                <Stack direction="row" gap={1} flexWrap="wrap" alignItems="center">
                                    <Chip
                                        size="small"
                                        color="primary"
                                        label={`Role: ${positionLabel(r.role.position)}`}
                                    />
                                    <Typography variant="body2" color="text.secondary">
                                        {r.role.description}
                                    </Typography>
                                </Stack>
                            </Box>
                        </Stack>

                        <Stack direction="row" spacing={3} alignItems="center" flexWrap="wrap" useFlexGap>
                            <SuitabilityMeter score={r.suitability.score} />
                            <Chip
                                icon={<Box component="span" sx={{ display: 'flex', pl: 0.5 }}>{confidence.icon}</Box>}
                                color={confidence.color}
                                variant="outlined"
                                label={CONFIDENCE_LABELS[r.evidenceConfidence.level]}
                            />
                        </Stack>
                    </Stack>

                    <Divider />

                    {/* Observed context */}
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                            gap: 2,
                        }}
                    >
                        <Box>
                            <Typography variant="overline" color="text.secondary">
                                {observed.status === 'ambiguous'
                                    ? 'Last observed clubs (ambiguous)'
                                    : 'Last observed club'}
                            </Typography>
                            <Stack spacing={0.5}>
                                {observedClubs.map(club => (
                                    <Stack key={club.clubId} direction="row" spacing={1} alignItems="center">
                                        <ClubBadge
                                            name={club.name}
                                            imageUrl={clubsById.get(club.clubId)?.imageUrl}
                                            size={24}
                                        />
                                        <Typography variant="body2" fontWeight={600}>
                                            {club.name}
                                        </Typography>
                                    </Stack>
                                ))}
                            </Stack>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                Latest ingested appearance {formatDate(observed.lastAppearanceDate)}.
                                Observed in match data only, not confirmed current registration.
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="overline" color="text.secondary">
                                Observed league
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                                {r.league.name}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="overline" color="text.secondary">
                                Observed positions
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                                {r.observedPositions.primary
                                    ? positionLabel(r.observedPositions.primary)
                                    : 'No observed starting slot'}
                                {r.observedPositions.secondary.length > 0 &&
                                    ` · also ${r.observedPositions.secondary.map(positionLabel).join(', ')}`}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                From {r.observedPositions.lineupStarts} starting line-up slots
                            </Typography>
                        </Box>
                    </Box>

                    {/* Statistics */}
                    <Box>
                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                            Performance statistics
                        </Typography>
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: 'repeat(2, 1fr)',
                                    sm: 'repeat(3, 1fr)',
                                    lg: 'repeat(4, 1fr)',
                                },
                                gap: 1,
                            }}
                        >
                            {r.statistics.map(statistic => {
                                const formatted = formatStatistic(statistic);
                                const coverage = statisticCoverage(statistic);

                                return (
                                    <Box
                                        key={statistic.metric}
                                        sx={{
                                            p: 1.25,
                                            border: 1,
                                            borderColor: 'divider',
                                            borderRadius: 1.5,
                                        }}
                                    >
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                            {metricLabel(statistic.metric)}
                                        </Typography>
                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            color={formatted.available ? 'text.primary' : 'text.secondary'}
                                            sx={{ fontStyle: formatted.available ? 'normal' : 'italic' }}
                                        >
                                            {formatted.value}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                            {formatted.unit === '%' ? 'percentage' : formatted.unit}
                                            {coverage && ` · ${coverage}`}
                                        </Typography>
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box>

                    {/* Explanation */}
                    <Box>
                        <Typography variant="subtitle2" fontWeight={700}>
                            Why this player
                        </Typography>
                        <Typography variant="body2">{r.explanation}</Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                            gap: 2,
                        }}
                    >
                        <BulletList
                            title="Strengths"
                            items={r.strengths}
                            icon={<ThumbUpAltOutlinedIcon fontSize="small" color="success" />}
                            empty="None stated."
                        />
                        <BulletList
                            title="Risks"
                            items={r.risks}
                            icon={<WarningAmberOutlinedIcon fontSize="small" color="warning" />}
                            empty="None stated."
                        />
                        <BulletList
                            title="Uncertainties"
                            items={r.uncertainties}
                            icon={<HelpOutlineIcon fontSize="small" color="action" />}
                            empty="None stated."
                        />
                    </Box>

                    {/* Expandable details */}
                    <Accordion disableGutters variant="outlined" sx={{ borderRadius: 1.5, '&:before': { display: 'none' } }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="subtitle2" fontWeight={700}>
                                Suitability score breakdown
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Profile <code>{r.suitability.profileId}</code> v{r.suitability.profileVersion}.
                                The score is the sum of weight × score over scored components;
                                unavailable components earn no credit and their weight is not redistributed.
                            </Typography>
                            <TableContainer>
                                <Table size="small" aria-label={`Suitability breakdown for ${r.player.name}`}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Criterion</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell align="right">Score</TableCell>
                                            <TableCell align="right">Weight</TableCell>
                                            <TableCell align="right">Contribution</TableCell>
                                            <TableCell>Metrics</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {r.suitability.breakdown.map(component => (
                                            <TableRow key={component.criterion}>
                                                <TableCell>
                                                    {criterionLabel(component.criterion)}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        size="small"
                                                        variant="outlined"
                                                        label={component.status === 'scored' ? 'Scored' : 'Unavailable'}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    {component.score === null
                                                        ? 'Unavailable'
                                                        : component.score.toFixed(1)}
                                                </TableCell>
                                                <TableCell align="right">
                                                    {(component.weight * 100).toFixed(0)}%
                                                </TableCell>
                                                <TableCell align="right">
                                                    {component.score === null
                                                        ? '—'
                                                        : (component.weight * component.score).toFixed(1)}
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" sx={{ fontFamily: 'monospace', overflowWrap: 'anywhere' }}>
                                                        {component.metrics.join(', ') || '—'}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </AccordionDetails>
                    </Accordion>

                    <Accordion disableGutters variant="outlined" sx={{ borderRadius: 1.5, '&:before': { display: 'none' } }}>
                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                            <Typography variant="subtitle2" fontWeight={700}>
                                Evidence confidence rationale
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                Evidence confidence describes how much observed data the assessment rests on.
                                It is separate from suitability.
                            </Typography>
                            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                                {r.evidenceConfidence.rationale.map((reason, index) => (
                                    <li key={index}>
                                        <Typography variant="body2">{reason}</Typography>
                                    </li>
                                ))}
                            </Box>
                        </AccordionDetails>
                    </Accordion>
                </Stack>
            </CardContent>
        </Card>
    );
};
