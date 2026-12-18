import {
    POSITION_LABELS,
    type ConfidenceLevel,
    type ObservedPositionOrUnknown,
    type PerformanceStatistic,
    type Priority,
    type TeamMetricEvidence,
    type TransferAnalysisLimitationCode,
} from '../../api/football';

/*
 * Display helpers for transfer analysis results. Labels are derived from the
 * backend metric ids (e.g. `progressivePasses.per90`, `passing.passAccuracy`);
 * the raw id is always kept available for traceability.
 */

export const UNAVAILABLE = 'Unavailable';

const WORD_OVERRIDES: Readonly<Record<string, string>> = {
    expectedGoals: 'Expected goals (xG)',
    expectedAssists: 'Expected assists (xA)',
    averageRating: 'Average rating',
    passAccuracy: 'Pass accuracy',
    minutesPlayed: 'Minutes played',
    successfulTakeOns: 'Successful take-ons',
    takeOns: 'Take-ons',
    takeOnsWon: 'Take-ons won',
    ppda: 'PPDA (opponent passes per defensive action)',
    sca: 'Shot-creating actions',
    gca: 'Goal-creating actions',
    xag: 'Expected assisted goals (xAG)',
    possessionPct: 'Possession',
    counterpressRegains5s: 'Counter-press regains (5s)',
    avgDefensiveActionX: 'Average defensive action height',
    avgActionX: 'Average action height',
    positional_fit: 'Positional fit',
};

function humanise(key: string): string {
    const override = WORD_OVERRIDES[key];

    if (override) {
        return override;
    }

    const words = key
        .replace(/_/g, ' ')
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .toLowerCase();

    return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Label of a candidate metric id, e.g. `keyPasses.per90` → "Key passes per 90". */
export function metricLabel(metricId: string): string {
    const [base, variant] = metricId.split('.');
    const label = humanise(base);

    if (variant === 'per90') {
        return `${label} per 90`;
    }

    if (variant === 'total') {
        return `${label} (total)`;
    }

    return label;
}

/** Label of a suitability criterion: a candidate metric id or `positional_fit`. */
export function criterionLabel(criterion: string): string {
    return criterion === 'positional_fit'
        ? humanise(criterion)
        : metricLabel(criterion);
}

export function positionLabel(position: ObservedPositionOrUnknown): string {
    return POSITION_LABELS[position];
}

function formatNumber(value: number, maximumFractionDigits = 2): string {
    return value.toLocaleString(undefined, { maximumFractionDigits });
}

export type FormattedValue = {
    value: string;
    unit: string;
    available: boolean;
};

/** Formats a player statistic with the unit its metric id determines. */
export function formatStatistic(statistic: PerformanceStatistic): FormattedValue {
    const unit = {
        matches: 'matches',
        minutes: 'minutes',
        total: 'total',
        per_90_minutes: 'per 90 minutes',
        provider_rating: 'provider rating',
        percentage: '%',
    }[statistic.unit];

    if (statistic.value === null) {
        return { value: UNAVAILABLE, unit, available: false };
    }

    const value = {
        matches: () => formatNumber(statistic.value ?? 0, 0),
        minutes: () => formatNumber(statistic.value ?? 0, 0),
        total: () => formatNumber(statistic.value ?? 0),
        per_90_minutes: () => formatNumber(statistic.value ?? 0),
        provider_rating: () => formatNumber(statistic.value ?? 0),
        percentage: () => `${formatNumber(statistic.value ?? 0, 1)}%`,
    }[statistic.unit]();

    return { value, unit, available: true };
}

/** One-line description of a player metric's coverage. */
export function statisticCoverage(statistic: PerformanceStatistic): string | null {
    const coverage = statistic.coverage;

    if (!coverage) {
        return null;
    }

    const basis =
        coverage.minutesBasis === 'advanced_minutes_played'
            ? 'advanced-feed minutes'
            : 'minutes played';

    if (statistic.unit === 'per_90_minutes') {
        return (
            `${coverage.matchesWithMinutes} matches · ` +
            `${formatNumber(coverage.minutesWithData, 0)} ${basis}`
        );
    }

    return `${coverage.matchesWithData} matches reported`;
}

/*
 * Team metric units, from the team tactical metric catalogue
 * (tactics/team-tactical-metrics.ts). Metrics not listed are counts; metrics
 * whose unit the catalogue does not document are shown without one.
 */
const TEAM_METRIC_UNITS: Readonly<Record<string, string>> = {
    'passing.passAccuracy': '%',
    'territory.possessionPct': '%',
    'defending.ballRecoveryTime': 's',
    'tempo.sequenceTime': 's',
};

const TEAM_METRICS_WITHOUT_DOCUMENTED_UNIT = new Set([
    'defending.ppda',
    'defending.avgDefensiveActionX',
    'territory.avgActionX',
    'territory.fieldTilt',
    'tempo.directSpeed',
    'tempo.passesPerSequence',
]);

export function teamMetricLabel(metricId: string): string {
    const [category, metric] = metricId.split('.');

    return metric
        ? `${humanise(metric)} (${category})`
        : humanise(metricId);
}

export function formatTeamMetric(evidence: TeamMetricEvidence): FormattedValue {
    const measure = {
        total: 'total',
        per_match: 'per match',
        value: TEAM_METRICS_WITHOUT_DOCUMENTED_UNIT.has(evidence.metric)
            ? 'aggregated value'
            : 'season value',
    }[evidence.measure];

    if (evidence.value === null) {
        return { value: UNAVAILABLE, unit: measure, available: false };
    }

    const suffix = TEAM_METRIC_UNITS[evidence.metric] ?? '';
    const digits = suffix === '%' ? 1 : 2;

    return {
        value: `${formatNumber(evidence.value, digits)}${suffix}`,
        unit: measure,
        available: true,
    };
}

export const PRIORITY_LABELS: Readonly<Record<Priority, string>> = {
    high: 'High priority',
    medium: 'Medium priority',
    low: 'Low priority',
};

export const CONFIDENCE_LABELS: Readonly<Record<ConfidenceLevel, string>> = {
    high: 'High evidence confidence',
    medium: 'Medium evidence confidence',
    low: 'Low evidence confidence',
};

export const LIMITATION_TITLES: Readonly<
    Record<TransferAnalysisLimitationCode, string>
> = {
    observed_performance_only: 'Observed performance only',
    no_contract_wage_valuation_or_availability_data:
        'No contract, wage, valuation or availability data',
    ingested_matches_not_full_season: 'Ingested matches are not a full season',
    provisional_position_mapping: 'Provisional position mapping',
    partial_metric_coverage: 'Partial metric coverage',
    small_sample: 'Small sample',
    ambiguous_club_evidence: 'Ambiguous club evidence',
    target_club_data_incomplete: 'Target club data incomplete',
    recruitment_data_incomplete: 'Recruitment data incomplete',
    heuristic_suitability_scores: 'Heuristic suitability scores',
};

export function formatPercentage(proportion: number): string {
    return `${formatNumber(proportion * 100, 0)}%`;
}

/** Formats a backend YYYY-MM-DD (UTC) date without shifting time zones. */
export function formatDate(isoDate: string | null): string {
    if (!isoDate) {
        return UNAVAILABLE;
    }

    const [year, month, day] = isoDate.split('-').map(Number);

    if (!year || !month || !day) {
        return isoDate;
    }

    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
        undefined,
        { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' },
    );
}
