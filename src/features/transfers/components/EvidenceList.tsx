import { Box, Chip, Stack, Typography } from '@mui/material';
import type { AnalysisEvidence } from '../../../api/football';
import {
    formatPercentage,
    formatStatistic,
    formatTeamMetric,
    metricLabel,
    positionLabel,
    statisticCoverage,
    teamMetricLabel,
} from '../transferFormatting';

type Props = {
    evidence: AnalysisEvidence[];
    /** Resolves player ids in player metric evidence to names, when known. */
    playerNames?: ReadonlyMap<string, string>;
};

function describe(
    item: AnalysisEvidence,
    playerNames: ReadonlyMap<string, string> | undefined,
): { kind: string; title: string; value: string; detail: string; available: boolean } {
    switch (item.kind) {
        case 'team_metric': {
            const formatted = formatTeamMetric(item);
            const c = item.coverage;

            return {
                kind: 'Team metric',
                title: teamMetricLabel(item.metric),
                value: formatted.value,
                available: formatted.available,
                detail:
                    `${formatted.unit} · ${c.matchesWithData} matches with data` +
                    (c.matchesMissingMetric > 0
                        ? ` · ${c.matchesMissingMetric} missing the metric`
                        : '') +
                    (c.matchesWithoutAdvancedStatistics > 0
                        ? ` · ${c.matchesWithoutAdvancedStatistics} without advanced statistics`
                        : ''),
            };
        }

        case 'formation':
            return {
                kind: 'Formation',
                title: item.formation,
                value: `${item.matches} of ${item.matchesWithFormation}`,
                available: true,
                detail:
                    item.matchesWithFormation > 0
                        ? `${formatPercentage(item.matches / item.matchesWithFormation)} of matches with a reported formation`
                        : 'No matches with a reported formation',
            };

        case 'position_usage':
            return {
                kind: 'Position usage',
                title: positionLabel(item.position),
                value: `${item.totalStarts} starts`,
                available: true,
                detail:
                    `${item.distinctPlayers} distinct players · starter in ` +
                    `${item.matchesWithStarter} of ${item.clubMatches} club matches`,
            };

        case 'player_metric': {
            const formatted = formatStatistic(item.statistic);
            const coverage = statisticCoverage(item.statistic);
            const player = playerNames?.get(item.playerId);

            return {
                kind: 'Player metric',
                title: `${player ?? `Player ${item.playerId}`} · ${metricLabel(item.statistic.metric)}`,
                value: formatted.value,
                available: formatted.available,
                detail: [formatted.unit, coverage].filter(Boolean).join(' · '),
            };
        }
    }
}

function rawId(item: AnalysisEvidence): string | null {
    switch (item.kind) {
        case 'team_metric':
            return item.metric;
        case 'player_metric':
            return item.statistic.metric;
        case 'position_usage':
            return item.position;
        case 'formation':
            return null;
    }
}

/** Supporting evidence items, each a value a football tool returned. */
export const EvidenceList = ({ evidence, playerNames }: Props) => {
    if (evidence.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No supporting evidence items.
            </Typography>
        );
    }

    return (
        <Stack spacing={1}>
            {evidence.map((item, index) => {
                const d = describe(item, playerNames);
                const id = rawId(item);

                return (
                    <Box
                        key={index}
                        sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1.5,
                            p: 1.25,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1.5,
                            bgcolor: 'background.paper',
                        }}
                    >
                        <Chip
                            size="small"
                            variant="outlined"
                            label={d.kind}
                            sx={{ flexShrink: 0 }}
                        />

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={600}>
                                {d.title}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: 'block', overflowWrap: 'anywhere' }}
                            >
                                {d.detail}
                                {id && (
                                    <>
                                        {' · '}
                                        <Box component="code" sx={{ fontFamily: 'monospace' }}>
                                            {id}
                                        </Box>
                                    </>
                                )}
                            </Typography>
                        </Box>

                        <Typography
                            variant="body2"
                            fontWeight={700}
                            color={d.available ? 'text.primary' : 'text.secondary'}
                            sx={{ fontStyle: d.available ? 'normal' : 'italic', flexShrink: 0 }}
                        >
                            {d.value}
                        </Typography>
                    </Box>
                );
            })}
        </Stack>
    );
};
