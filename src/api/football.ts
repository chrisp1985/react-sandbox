import axios from 'axios';
import type { AgentRunSubmission } from './agentRuns';
import type { AgentRunUsage } from './agentEvents';

/*
 * Football transfer analysis contracts. Every type below mirrors the
 * nestjs-playground backend; the source file is named on each block. Do not
 * add fields the backend does not return.
 *
 * As in the backend football domain, `null` means "not reported" and is never
 * zero.
 */

const API_URL = 'http://localhost:8082';

export const PREMIER_LEAGUE_ID = 'l_4WFCIZ';
export const DEFAULT_SEASON = '2026/2027';

/** Mirrors TRANSFER_ANALYSIS_RUN_TYPE (transfer-analysis.run.ts). */
export const TRANSFER_ANALYSIS_RUN_TYPE = 'football_transfer_analysis';

/** Mirrors TRANSFER_ANALYSIS_LIMITS (transfer-analysis.validation.ts). */
export const MIN_RECOMMENDATIONS = 1;
export const MAX_RECOMMENDATIONS = 10;
export const DEFAULT_RECOMMENDATIONS = 5;

// --- Clubs (football-data.types.ts FootballClub) ---------------------------

export interface FootballClub {
    clubId: string;
    name: string;
    imageUrl: string | null;
}

// --- Positions (squad/position-mapping.ts) ----------------------------------

/** Pitch order (back to front), as OBSERVED_POSITIONS. */
export const OBSERVED_POSITIONS = [
    'goalkeeper',
    'right_back',
    'centre_back',
    'left_back',
    'right_wing_back',
    'left_wing_back',
    'central_midfield',
    'right_wing',
    'attacking_midfield',
    'left_wing',
    'striker',
] as const;

export type ObservedPosition = (typeof OBSERVED_POSITIONS)[number];

export type ObservedPositionOrUnknown = ObservedPosition | 'unknown';

/** As POSITION_LABELS. */
export const POSITION_LABELS: Readonly<
    Record<ObservedPositionOrUnknown, string>
> = {
    goalkeeper: 'Goalkeeper',
    right_back: 'Right-back',
    centre_back: 'Centre-back',
    left_back: 'Left-back',
    right_wing_back: 'Right wing-back',
    left_wing_back: 'Left wing-back',
    central_midfield: 'Central midfield',
    right_wing: 'Right wing',
    attacking_midfield: 'Attacking midfield',
    left_wing: 'Left wing',
    striker: 'Striker',
    unknown: 'Unknown',
};

/** Sorts positions into pitch order and removes duplicates. */
export function inPitchOrder(
    positions: readonly ObservedPosition[],
): ObservedPosition[] {
    return OBSERVED_POSITIONS.filter(position =>
        positions.includes(position),
    );
}

// --- Request (transfer-analysis.dto.ts) -------------------------------------

export interface TransferAnalysisRequest {
    clubId: string;
    season: string;
    leagueId?: string | null;
    recruitmentLeagueIds?: string[] | null;
    recommendationCount: number;
    positions?: ObservedPosition[] | null;
}

export interface TransferAnalysisCriteria {
    clubId: string;
    season: string;
    leagueId: string | null;
    recruitmentLeagueIds: string[] | null;
    recommendationCount: number;
    positions: ObservedPosition[] | null;
}

// --- Coverage types used inside evidence ------------------------------------

/** statistics/player-metrics.ts MinutesBasis */
export type MinutesBasis = 'minutes_played' | 'advanced_minutes_played';

/** statistics/player-metrics.ts MetricCoverage */
export interface MetricCoverage {
    matchesWithData: number;
    matchesWithMinutes: number;
    minutesWithData: number;
    minutesBasis: MinutesBasis;
}

/** tactics/team-tactical-metrics.ts TeamMetricCoverage */
export interface TeamMetricCoverage {
    matchesWithData: number;
    matchesMissingMetric: number;
    matchesWithoutAdvancedStatistics: number;
}

/** tactics/team-tactical.dto.ts FormationFrequency */
export interface FormationFrequency {
    formation: string;
    matches: number;
    /** matches / matchesWithFormation, unrounded (0 to 1). */
    proportion: number;
}

// --- Evidence ----------------------------------------------------------------

export type TeamMetricMeasure = 'total' | 'per_match' | 'value';

export interface TeamMetricEvidence {
    kind: 'team_metric';
    metric: string;
    measure: TeamMetricMeasure;
    value: number | null;
    coverage: TeamMetricCoverage;
}

export interface FormationEvidence {
    kind: 'formation';
    formation: string;
    matches: number;
    matchesWithFormation: number;
}

export interface PositionUsageEvidence {
    kind: 'position_usage';
    position: ObservedPositionOrUnknown;
    totalStarts: number;
    distinctPlayers: number;
    matchesWithStarter: number;
    clubMatches: number;
}

export interface PlayerMetricEvidence {
    kind: 'player_metric';
    playerId: string;
    statistic: PerformanceStatistic;
}

export type AnalysisEvidence =
    | TeamMetricEvidence
    | FormationEvidence
    | PositionUsageEvidence
    | PlayerMetricEvidence;

// --- Player performance statistics ------------------------------------------

export type PerformanceMetricUnit =
    | 'matches'
    | 'minutes'
    | 'total'
    | 'per_90_minutes'
    | 'provider_rating'
    | 'percentage';

export interface PerformanceStatistic {
    metric: string;
    unit: PerformanceMetricUnit;
    value: number | null;
    coverage: MetricCoverage | null;
}

// --- Tactical assessment -----------------------------------------------------

export type AssessmentStatus = 'assessed' | 'insufficient_evidence';

export interface TacticalObservation {
    statement: string;
    evidence: AnalysisEvidence[];
}

export interface TacticalAssessment {
    status: AssessmentStatus;
    summary: string;
    formations: FormationFrequency[];
    matchesWithoutFormation: number;
    characteristics: TacticalObservation[];
    limitations: TacticalObservation[];
}

// --- Squad needs -------------------------------------------------------------

export type Priority = 'high' | 'medium' | 'low';

export interface SquadNeed {
    position: ObservedPosition;
    priority: Priority;
    rationale: string;
    evidence: AnalysisEvidence[];
}

// --- Recommendations ---------------------------------------------------------

export interface RecommendedPlayer {
    playerId: string;
    name: string;
}

export interface ObservedClubReference {
    clubId: string;
    name: string;
}

/** Club at the latest ingested appearance: observed, not registration. */
export interface RecommendationObservedClub {
    status: 'observed' | 'ambiguous';
    club: ObservedClubReference | null;
    clubs: ObservedClubReference[];
    lastAppearanceDate: string;
}

export interface ObservedLeagueReference {
    leagueId: string;
    name: string;
}

export interface RecommendationObservedPositions {
    lineupStarts: number;
    primary: ObservedPosition | null;
    secondary: ObservedPosition[];
}

export interface RecruitmentRole {
    position: ObservedPosition;
    description: string;
}

export type SuitabilityComponentStatus = 'scored' | 'unavailable';

export interface SuitabilityComponent {
    criterion: string;
    status: SuitabilityComponentStatus;
    score: number | null;
    weight: number;
    metrics: string[];
}

export interface SuitabilityAssessment {
    profileId: string;
    profileVersion: string;
    score: number;
    breakdown: SuitabilityComponent[];
}

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface EvidenceConfidence {
    level: ConfidenceLevel;
    rationale: string[];
}

export interface TransferRecommendation {
    rank: number;
    player: RecommendedPlayer;
    mostRecentObservedClub: RecommendationObservedClub;
    league: ObservedLeagueReference;
    observedPositions: RecommendationObservedPositions;
    role: RecruitmentRole;
    suitability: SuitabilityAssessment;
    evidenceConfidence: EvidenceConfidence;
    statistics: PerformanceStatistic[];
    explanation: string;
    strengths: string[];
    risks: string[];
    uncertainties: string[];
}

// --- Result ------------------------------------------------------------------

export type TransferAnalysisOutcome =
    | 'recommendations'
    | 'insufficient_evidence';

export interface RecommendationShortfall {
    requested: number;
    provided: number;
    reason: string;
}

export interface TransferAnalysisCoverage {
    targetClubMatches: number;
    targetClubMatchesWithAdvancedStatistics: number;
    targetClubMatchesWithLineups: number;
    recruitmentMatches: number;
    candidatesConsidered: number;
    earliestKickoffDate: string | null;
    latestKickoffDate: string | null;
}

export type TransferAnalysisLimitationCode =
    | 'observed_performance_only'
    | 'no_contract_wage_valuation_or_availability_data'
    | 'ingested_matches_not_full_season'
    | 'provisional_position_mapping'
    | 'partial_metric_coverage'
    | 'small_sample'
    | 'ambiguous_club_evidence'
    | 'target_club_data_incomplete'
    | 'recruitment_data_incomplete'
    | 'heuristic_suitability_scores';

export interface TransferAnalysisLimitation {
    code: TransferAnalysisLimitationCode;
    message: string;
}

export interface TransferAnalysisResult {
    outcome: TransferAnalysisOutcome;
    criteria: TransferAnalysisCriteria;
    executiveSummary: string;
    tacticalAssessment: TacticalAssessment;
    squadNeeds: SquadNeed[];
    recommendations: TransferRecommendation[];
    shortfall: RecommendationShortfall | null;
    missingEvidence: string[];
    dataCoverage: TransferAnalysisCoverage;
    limitations: TransferAnalysisLimitation[];
}

/**
 * What a completed run stores as its result
 * (transfer-analysis.service.ts TransferAnalysisRun).
 */
export interface TransferAnalysisRun {
    result: TransferAnalysisResult;
    usage: AgentRunUsage;
}

// --- Runtime guard -----------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Structural check of a stored run result before it is rendered. The backend
 * fully validates the result; this only protects the page from a row of
 * another workflow or an older shape.
 */
export function isTransferAnalysisRun(
    value: unknown,
): value is TransferAnalysisRun {
    if (!isRecord(value) || !isRecord(value.result) || !isRecord(value.usage)) {
        return false;
    }

    const result = value.result;

    return (
        (result.outcome === 'recommendations' ||
            result.outcome === 'insufficient_evidence') &&
        isRecord(result.criteria) &&
        typeof result.criteria.clubId === 'string' &&
        typeof result.executiveSummary === 'string' &&
        isRecord(result.tacticalAssessment) &&
        Array.isArray(result.squadNeeds) &&
        Array.isArray(result.recommendations) &&
        Array.isArray(result.missingEvidence) &&
        isRecord(result.dataCoverage) &&
        Array.isArray(result.limitations) &&
        typeof value.usage.llmCalls === 'number'
    );
}

// --- API ---------------------------------------------------------------------

export async function getFootballClubs(
    leagueId: string = PREMIER_LEAGUE_ID,
    season: string = DEFAULT_SEASON,
    signal?: AbortSignal,
): Promise<FootballClub[]> {
    const response = await axios.get<FootballClub[]>(
        `${API_URL}/football/clubs`,
        { params: { leagueId, season }, signal },
    );

    return response.data;
}

export async function submitTransferAnalysis(
    request: TransferAnalysisRequest,
): Promise<AgentRunSubmission> {
    const response = await axios.post<AgentRunSubmission>(
        `${API_URL}/football/transfer-analyses`,
        request,
    );

    return response.data;
}

/**
 * The backend answers 400 with `{ message: string[] }` for an invalid
 * request; returns those issues, or null for any other error.
 */
export function validationIssues(error: unknown): string[] | null {
    if (!axios.isAxiosError(error) || error.response?.status !== 400) {
        return null;
    }

    const data: unknown = error.response.data;

    if (isRecord(data) && Array.isArray(data.message)) {
        return data.message.filter(
            (issue): issue is string => typeof issue === 'string',
        );
    }

    return null;
}
