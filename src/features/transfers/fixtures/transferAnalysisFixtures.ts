import type { TransferAnalysisRun } from '../../../api/football';

/*
 * TEST FIXTURES: NOT LIVE FOOTBALL DATA.
 *
 * Fictional, shape-accurate TransferAnalysisRun values used to check report
 * rendering without a backend or an Anthropic call. Every name is invented
 * and prefixed "Fixture"; ids are prefixed "fixture_". They are only rendered
 * by the development preview page, under a test-fixture banner, and must
 * never be presented as a real recommendation.
 */

export const FIXTURE_RECOMMENDATIONS_RUN: TransferAnalysisRun = {
    result: {
        outcome: 'recommendations',
        criteria: {
            clubId: 'fixture_club_home',
            season: '2026/2027',
            leagueId: 'l_4WFCIZ',
            recruitmentLeagueIds: null,
            recommendationCount: 5,
            positions: ['central_midfield', 'striker'],
        },
        executiveSummary:
            'FIXTURE SUMMARY. Fixture Town FC mostly started in a 4-2-3-1 and relied on central progression. ' +
            'Two fixture candidates match the identified needs; three further requested places could not be justified.',
        tacticalAssessment: {
            status: 'assessed',
            summary: 'Fixture tactical summary: possession-oriented build-up with limited penalty-box presence.',
            formations: [
                { formation: '4-2-3-1', matches: 4, proportion: 0.8 },
                { formation: '3-4-2-1', matches: 1, proportion: 0.2 },
            ],
            matchesWithoutFormation: 1,
            characteristics: [
                {
                    statement: 'Fixture: high pass accuracy in build-up.',
                    evidence: [
                        {
                            kind: 'team_metric',
                            metric: 'passing.passAccuracy',
                            measure: 'value',
                            value: 86.4,
                            coverage: {
                                matchesWithData: 5,
                                matchesMissingMetric: 0,
                                matchesWithoutAdvancedStatistics: 1,
                            },
                        },
                        {
                            kind: 'formation',
                            formation: '4-2-3-1',
                            matches: 4,
                            matchesWithFormation: 5,
                        },
                    ],
                },
            ],
            limitations: [
                {
                    statement: 'Fixture: few box entries per match.',
                    evidence: [
                        {
                            kind: 'team_metric',
                            metric: 'territory.boxEntries',
                            measure: 'per_match',
                            value: null,
                            coverage: {
                                matchesWithData: 0,
                                matchesMissingMetric: 5,
                                matchesWithoutAdvancedStatistics: 1,
                            },
                        },
                    ],
                },
            ],
        },
        squadNeeds: [
            {
                position: 'central_midfield',
                priority: 'high',
                rationale: 'Fixture rationale: three different players started in central midfield.',
                evidence: [
                    {
                        kind: 'position_usage',
                        position: 'central_midfield',
                        totalStarts: 12,
                        distinctPlayers: 3,
                        matchesWithStarter: 6,
                        clubMatches: 6,
                    },
                ],
            },
            {
                position: 'striker',
                priority: 'medium',
                rationale: 'Fixture rationale: low observed expected goals from the striker slot.',
                evidence: [
                    {
                        kind: 'player_metric',
                        playerId: 'fixture_player_squad_9',
                        statistic: {
                            metric: 'expectedGoals.per90',
                            unit: 'per_90_minutes',
                            value: 0.21,
                            coverage: {
                                matchesWithData: 5,
                                matchesWithMinutes: 5,
                                minutesWithData: 402,
                                minutesBasis: 'minutes_played',
                            },
                        },
                    },
                ],
            },
        ],
        recommendations: [
            {
                rank: 1,
                player: { playerId: 'fixture_player_a', name: 'Fixture Player A' },
                mostRecentObservedClub: {
                    status: 'observed',
                    club: { clubId: 'fixture_club_away', name: 'Fixture Rovers' },
                    clubs: [{ clubId: 'fixture_club_away', name: 'Fixture Rovers' }],
                    lastAppearanceDate: '2026-11-28',
                },
                league: { leagueId: 'fixture_league', name: 'Fixture League' },
                observedPositions: {
                    lineupStarts: 6,
                    primary: 'central_midfield',
                    secondary: ['attacking_midfield'],
                },
                role: {
                    position: 'central_midfield',
                    description: 'Fixture role: deep progressive passer.',
                },
                suitability: {
                    profileId: 'central_midfield',
                    profileVersion: '1',
                    score: 57,
                    breakdown: [
                        {
                            criterion: 'positional_fit',
                            status: 'scored',
                            score: 90,
                            weight: 0.3,
                            metrics: [],
                        },
                        {
                            criterion: 'progressivePasses.per90',
                            status: 'scored',
                            score: 75,
                            weight: 0.4,
                            metrics: ['progressivePasses.per90'],
                        },
                        {
                            criterion: 'keyPasses.per90',
                            status: 'unavailable',
                            score: null,
                            weight: 0.3,
                            metrics: ['keyPasses.per90'],
                        },
                    ],
                },
                evidenceConfidence: {
                    level: 'medium',
                    rationale: ['Fixture: six starts observed.', 'Fixture: key passes not reported.'],
                },
                statistics: [
                    { metric: 'appearances', unit: 'matches', value: 6, coverage: null },
                    { metric: 'minutesPlayed', unit: 'minutes', value: 512, coverage: null },
                    {
                        metric: 'progressivePasses.per90',
                        unit: 'per_90_minutes',
                        value: 7.42,
                        coverage: {
                            matchesWithData: 6,
                            matchesWithMinutes: 6,
                            minutesWithData: 512,
                            minutesBasis: 'advanced_minutes_played',
                        },
                    },
                    {
                        metric: 'keyPasses.per90',
                        unit: 'per_90_minutes',
                        value: null,
                        coverage: {
                            matchesWithData: 0,
                            matchesWithMinutes: 0,
                            minutesWithData: 0,
                            minutesBasis: 'advanced_minutes_played',
                        },
                    },
                    {
                        metric: 'passAccuracy',
                        unit: 'percentage',
                        value: 88.1,
                        coverage: {
                            matchesWithData: 6,
                            matchesWithMinutes: 6,
                            minutesWithData: 512,
                            minutesBasis: 'advanced_minutes_played',
                        },
                    },
                    {
                        metric: 'averageRating',
                        unit: 'provider_rating',
                        value: 7.12,
                        coverage: {
                            matchesWithData: 6,
                            matchesWithMinutes: 6,
                            minutesWithData: 512,
                            minutesBasis: 'minutes_played',
                        },
                    },
                ],
                explanation: 'Fixture explanation: high observed progressive passing suits the build-up.',
                strengths: ['Fixture strength: progressive passing.'],
                risks: ['Fixture risk: small sample.'],
                uncertainties: ['Fixture uncertainty: key passes not reported.'],
            },
            {
                rank: 2,
                player: { playerId: 'fixture_player_b', name: 'Fixture Player B' },
                mostRecentObservedClub: {
                    status: 'ambiguous',
                    club: null,
                    clubs: [
                        { clubId: 'fixture_club_x', name: 'Fixture Athletic' },
                        { clubId: 'fixture_club_y', name: 'Fixture United' },
                    ],
                    lastAppearanceDate: '2026-12-06',
                },
                league: { leagueId: 'fixture_league', name: 'Fixture League' },
                observedPositions: { lineupStarts: 3, primary: 'striker', secondary: [] },
                role: { position: 'striker', description: 'Fixture role: penalty-box finisher.' },
                suitability: {
                    profileId: 'striker',
                    profileVersion: '1',
                    score: 41.5,
                    breakdown: [
                        {
                            criterion: 'positional_fit',
                            status: 'scored',
                            score: 100,
                            weight: 0.25,
                            metrics: [],
                        },
                        {
                            criterion: 'expectedGoals.per90',
                            status: 'scored',
                            score: 22,
                            weight: 0.75,
                            metrics: ['expectedGoals.per90'],
                        },
                    ],
                },
                evidenceConfidence: {
                    level: 'low',
                    rationale: ['Fixture: three starts only.', 'Fixture: club evidence ambiguous.'],
                },
                statistics: [
                    { metric: 'starts', unit: 'matches', value: 3, coverage: null },
                    {
                        metric: 'expectedGoals.per90',
                        unit: 'per_90_minutes',
                        value: 0.38,
                        coverage: {
                            matchesWithData: 3,
                            matchesWithMinutes: 3,
                            minutesWithData: 255,
                            minutesBasis: 'minutes_played',
                        },
                    },
                    {
                        metric: 'goals.total',
                        unit: 'total',
                        value: 0,
                        coverage: {
                            matchesWithData: 3,
                            matchesWithMinutes: 3,
                            minutesWithData: 255,
                            minutesBasis: 'minutes_played',
                        },
                    },
                ],
                explanation: 'Fixture explanation: observed shot quality fits the striker need.',
                strengths: ['Fixture strength: positional fit.'],
                risks: [],
                uncertainties: ['Fixture uncertainty: ambiguous latest club.'],
            },
        ],
        shortfall: {
            requested: 5,
            provided: 2,
            reason: 'Fixture shortfall reason: no further candidates met the evidence requirements.',
        },
        missingEvidence: ['Fixture: box entries were not reported for the target club.'],
        dataCoverage: {
            targetClubMatches: 6,
            targetClubMatchesWithAdvancedStatistics: 5,
            targetClubMatchesWithLineups: 6,
            recruitmentMatches: 60,
            candidatesConsidered: 14,
            earliestKickoffDate: '2026-08-15',
            latestKickoffDate: '2026-12-06',
        },
        limitations: [
            {
                code: 'observed_performance_only',
                message: 'Fixture limitation: observed performance only.',
            },
            {
                code: 'no_contract_wage_valuation_or_availability_data',
                message: 'Fixture limitation: no contract, wage, valuation or availability data.',
            },
            {
                code: 'heuristic_suitability_scores',
                message: 'Fixture limitation: suitability scores are heuristic.',
            },
        ],
    },
    usage: {
        llmCalls: 9,
        toolCalls: 8,
        inputTokens: 48_210,
        outputTokens: 6_420,
        durationMs: 96_400,
    },
};

export const FIXTURE_INSUFFICIENT_EVIDENCE_RUN: TransferAnalysisRun = {
    result: {
        outcome: 'insufficient_evidence',
        criteria: {
            clubId: 'fixture_club_home',
            season: '2026/2027',
            leagueId: 'l_4WFCIZ',
            recruitmentLeagueIds: null,
            recommendationCount: 3,
            positions: null,
        },
        executiveSummary:
            'FIXTURE SUMMARY. Too few ingested matches with advanced statistics to justify any recommendation.',
        tacticalAssessment: {
            status: 'insufficient_evidence',
            summary: 'Fixture: the tactical profile could not be assessed.',
            formations: [],
            matchesWithoutFormation: 1,
            characteristics: [],
            limitations: [],
        },
        squadNeeds: [],
        recommendations: [],
        shortfall: {
            requested: 3,
            provided: 0,
            reason: 'Fixture shortfall reason: insufficient evidence for any candidate.',
        },
        missingEvidence: [
            'Fixture: advanced statistics for the target club.',
            'Fixture: starting line-ups for the target club.',
        ],
        dataCoverage: {
            targetClubMatches: 1,
            targetClubMatchesWithAdvancedStatistics: 0,
            targetClubMatchesWithLineups: 0,
            recruitmentMatches: 6,
            candidatesConsidered: 0,
            earliestKickoffDate: '2026-08-15',
            latestKickoffDate: '2026-08-15',
        },
        limitations: [
            {
                code: 'observed_performance_only',
                message: 'Fixture limitation: observed performance only.',
            },
            {
                code: 'no_contract_wage_valuation_or_availability_data',
                message: 'Fixture limitation: no contract, wage, valuation or availability data.',
            },
            {
                code: 'small_sample',
                message: 'Fixture limitation: one ingested match.',
            },
        ],
    },
    usage: {
        llmCalls: 3,
        toolCalls: 2,
        inputTokens: 9_800,
        outputTokens: 1_250,
        durationMs: 21_300,
    },
};
