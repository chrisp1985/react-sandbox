import {
    MAX_RECOMMENDATIONS,
    MIN_RECOMMENDATIONS,
    OBSERVED_POSITIONS,
    inPitchOrder,
    type ObservedPosition,
    type TransferAnalysisCriteria,
} from '../../api/football';

/*
 * Persists the latest transfer analysis run per club and season.
 *
 * GET /agent-runs/:runId does not return the stored request, so the
 * submitted criteria are kept here with the run ID. They are what restores
 * the form after a refresh and what a returned report is checked against.
 */

const STORAGE_VERSION = 1;

/** Run IDs are UUIDs (the backend's ParseUUIDPipe rejects anything else). */
const UUID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type StoredTransferRun = {
    version: typeof STORAGE_VERSION;
    runId: string;
    criteria: TransferAnalysisCriteria;
    submittedAt: string;
};

export function runStorageKey(clubId: string, season: string): string {
    return `football-transfer-analysis-run:${season}:${clubId}`;
}

export function selectedClubStorageKey(season: string): string {
    return `football-transfer-analysis-club:${season}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isObservedPosition(value: unknown): value is ObservedPosition {
    return (OBSERVED_POSITIONS as readonly unknown[]).includes(value);
}

function parseCriteria(value: unknown): TransferAnalysisCriteria | null {
    if (!isRecord(value)) {
        return null;
    }

    const {
        clubId,
        season,
        leagueId,
        recruitmentLeagueIds,
        recommendationCount,
        positions,
    } = value;

    if (
        typeof clubId !== 'string' ||
        typeof season !== 'string' ||
        (leagueId !== null && typeof leagueId !== 'string') ||
        typeof recommendationCount !== 'number' ||
        !Number.isInteger(recommendationCount) ||
        recommendationCount < MIN_RECOMMENDATIONS ||
        recommendationCount > MAX_RECOMMENDATIONS
    ) {
        return null;
    }

    if (
        recruitmentLeagueIds !== null &&
        !(
            Array.isArray(recruitmentLeagueIds) &&
            recruitmentLeagueIds.every(id => typeof id === 'string')
        )
    ) {
        return null;
    }

    if (
        positions !== null &&
        !(Array.isArray(positions) && positions.every(isObservedPosition))
    ) {
        return null;
    }

    return {
        clubId,
        season,
        leagueId,
        recruitmentLeagueIds:
            recruitmentLeagueIds === null
                ? null
                : recruitmentLeagueIds.filter(
                    (id): id is string => typeof id === 'string',
                ),
        recommendationCount,
        positions:
            positions === null || positions.length === 0
                ? null
                : inPitchOrder(positions),
    };
}

/** Parses a stored entry; anything malformed or for another key is rejected. */
export function parseStoredRun(
    raw: string | null,
    clubId: string,
    season: string,
): StoredTransferRun | null {
    if (!raw) {
        return null;
    }

    let value: unknown;

    try {
        value = JSON.parse(raw);
    } catch {
        return null;
    }

    if (
        !isRecord(value) ||
        value.version !== STORAGE_VERSION ||
        typeof value.runId !== 'string' ||
        !UUID_PATTERN.test(value.runId) ||
        typeof value.submittedAt !== 'string'
    ) {
        return null;
    }

    const criteria = parseCriteria(value.criteria);

    if (
        !criteria ||
        criteria.clubId !== clubId ||
        criteria.season !== season
    ) {
        return null;
    }

    return {
        version: STORAGE_VERSION,
        runId: value.runId,
        criteria,
        submittedAt: value.submittedAt,
    };
}

/** Reads the stored run of a club; a malformed entry is removed. */
export function readStoredRun(
    clubId: string,
    season: string,
): StoredTransferRun | null {
    const key = runStorageKey(clubId, season);
    const raw = localStorage.getItem(key);
    const stored = parseStoredRun(raw, clubId, season);

    if (raw !== null && stored === null) {
        localStorage.removeItem(key);
    }

    return stored;
}

export function writeStoredRun(stored: StoredTransferRun): void {
    localStorage.setItem(
        runStorageKey(stored.criteria.clubId, stored.criteria.season),
        JSON.stringify(stored),
    );
}

/** Removes the stored run only if it is still the given run. */
export function clearStoredRun(stored: StoredTransferRun): void {
    const key = runStorageKey(stored.criteria.clubId, stored.criteria.season);
    const current = parseStoredRun(
        localStorage.getItem(key),
        stored.criteria.clubId,
        stored.criteria.season,
    );

    if (current === null || current.runId === stored.runId) {
        localStorage.removeItem(key);
    }
}

export function newStoredRun(
    runId: string,
    criteria: TransferAnalysisCriteria,
): StoredTransferRun {
    return {
        version: STORAGE_VERSION,
        runId,
        criteria,
        submittedAt: new Date().toISOString(),
    };
}

/** Whether two criteria ask for the same analysis. */
export function sameCriteria(
    a: TransferAnalysisCriteria,
    b: TransferAnalysisCriteria,
): boolean {
    const positionsA = a.positions ?? [];
    const positionsB = b.positions ?? [];
    const leaguesA = a.recruitmentLeagueIds ?? [];
    const leaguesB = b.recruitmentLeagueIds ?? [];

    return (
        a.clubId === b.clubId &&
        a.season === b.season &&
        a.leagueId === b.leagueId &&
        a.recommendationCount === b.recommendationCount &&
        (a.recruitmentLeagueIds === null) === (b.recruitmentLeagueIds === null) &&
        leaguesA.length === leaguesB.length &&
        [...leaguesA].sort().every((id, i) => id === [...leaguesB].sort()[i]) &&
        positionsA.length === positionsB.length &&
        inPitchOrder(positionsA).every(
            (position, i) => position === inPitchOrder(positionsB)[i],
        )
    );
}
