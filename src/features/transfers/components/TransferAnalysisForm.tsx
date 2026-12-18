import {
    Alert,
    AlertTitle,
    Box,
    Button,
    Checkbox,
    Chip,
    CircularProgress,
    FormControl,
    FormHelperText,
    InputLabel,
    ListItemIcon,
    ListItemText,
    MenuItem,
    OutlinedInput,
    Select,
    Skeleton,
    Stack,
    Typography,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import {
    MAX_RECOMMENDATIONS,
    MIN_RECOMMENDATIONS,
    OBSERVED_POSITIONS,
    POSITION_LABELS,
    inPitchOrder,
    type FootballClub,
    type ObservedPosition,
} from '../../../api/football';
import { ClubBadge } from './TransferMedia';

type Props = {
    clubs: FootballClub[];
    clubsLoading: boolean;
    clubsError: string | null;
    onRetryClubs: () => void;
    clubId: string;
    onClubChange: (clubId: string) => void;
    recommendationCount: number;
    onRecommendationCountChange: (count: number) => void;
    positions: ObservedPosition[];
    onPositionsChange: (positions: ObservedPosition[]) => void;
    /** Club selection locked (e.g. while submitting). */
    clubLocked: boolean;
    /** Criteria locked (e.g. while this club's analysis is running). */
    criteriaLocked: boolean;
    canSubmit: boolean;
    submitLabel: string;
    busy: boolean;
    onSubmit: () => void;
};

const COUNTS = Array.from(
    { length: MAX_RECOMMENDATIONS - MIN_RECOMMENDATIONS + 1 },
    (_, i) => MIN_RECOMMENDATIONS + i,
);

function isObservedPosition(value: string): value is ObservedPosition {
    return (OBSERVED_POSITIONS as readonly string[]).includes(value);
}

export const TransferAnalysisForm = ({
    clubs,
    clubsLoading,
    clubsError,
    onRetryClubs,
    clubId,
    onClubChange,
    recommendationCount,
    onRecommendationCountChange,
    positions,
    onPositionsChange,
    clubLocked,
    criteriaLocked,
    canSubmit,
    submitLabel,
    busy,
    onSubmit,
}: Props) => {
    if (clubsLoading) {
        return (
            <Stack spacing={2} aria-busy="true">
                <Typography color="text.secondary">Loading Premier League clubs…</Typography>
                <Skeleton variant="rounded" height={56} />
                <Skeleton variant="rounded" height={56} />
            </Stack>
        );
    }

    if (clubsError) {
        return (
            <Alert
                severity="error"
                action={
                    <Button color="inherit" size="small" onClick={onRetryClubs}>
                        Retry
                    </Button>
                }
            >
                <AlertTitle>Could not load clubs</AlertTitle>
                {clubsError}. Check that the NestJS server is running.
            </Alert>
        );
    }

    if (clubs.length === 0) {
        return (
            <Alert severity="info">
                <AlertTitle>No clubs available</AlertTitle>
                No clubs have been observed in the ingested Premier League matches for this season.
                Ingest match data, then reload this page.
            </Alert>
        );
    }

    const clubValue = clubs.some(club => club.clubId === clubId) ? clubId : '';

    return (
        <Box
            component="form"
            onSubmit={event => {
                event.preventDefault();
                onSubmit();
            }}
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 2fr auto' },
                gap: 2,
                alignItems: 'start',
            }}
        >
            <FormControl fullWidth required disabled={clubLocked}>
                <InputLabel id="transfer-club-label">Recruiting club</InputLabel>
                <Select
                    labelId="transfer-club-label"
                    label="Recruiting club"
                    value={clubValue}
                    onChange={event => onClubChange(event.target.value)}
                    renderValue={selected => {
                        const club = clubs.find(c => c.clubId === selected);

                        return club ? (
                            <Stack direction="row" spacing={1} alignItems="center">
                                <ClubBadge name={club.name} imageUrl={club.imageUrl} size={24} />
                                <span>{club.name}</span>
                            </Stack>
                        ) : null;
                    }}
                >
                    {clubs.map(club => (
                        <MenuItem key={club.clubId} value={club.clubId}>
                            <ListItemIcon>
                                <ClubBadge name={club.name} imageUrl={club.imageUrl} size={24} />
                            </ListItemIcon>
                            <ListItemText>{club.name}</ListItemText>
                        </MenuItem>
                    ))}
                </Select>
                <FormHelperText>Clubs observed in ingested Premier League matches</FormHelperText>
            </FormControl>

            <FormControl fullWidth disabled={criteriaLocked}>
                <InputLabel id="transfer-count-label">Recommendations</InputLabel>
                <Select
                    labelId="transfer-count-label"
                    label="Recommendations"
                    value={recommendationCount}
                    onChange={event => onRecommendationCountChange(Number(event.target.value))}
                >
                    {COUNTS.map(count => (
                        <MenuItem key={count} value={count}>
                            {count}
                        </MenuItem>
                    ))}
                </Select>
                <FormHelperText>Up to this many; fewer may be returned</FormHelperText>
            </FormControl>

            <FormControl fullWidth disabled={criteriaLocked}>
                <InputLabel id="transfer-positions-label" shrink>
                    Positions (optional)
                </InputLabel>
                <Select<ObservedPosition[]>
                    labelId="transfer-positions-label"
                    multiple
                    displayEmpty
                    value={positions}
                    onChange={event => {
                        const value = event.target.value;
                        const selected = (typeof value === 'string' ? value.split(',') : value)
                            .filter(isObservedPosition);

                        onPositionsChange(inPitchOrder(selected));
                    }}
                    input={<OutlinedInput notched label="Positions (optional)" />}
                    renderValue={selected =>
                        selected.length === 0 ? (
                            <Typography color="text.secondary">All positions</Typography>
                        ) : (
                            <Stack direction="row" gap={0.5} flexWrap="wrap">
                                {selected.map(position => (
                                    <Chip key={position} size="small" label={POSITION_LABELS[position]} />
                                ))}
                            </Stack>
                        )
                    }
                >
                    {OBSERVED_POSITIONS.map(position => (
                        <MenuItem key={position} value={position}>
                            <Checkbox size="small" checked={positions.includes(position)} />
                            <ListItemText primary={POSITION_LABELS[position]} />
                        </MenuItem>
                    ))}
                </Select>
                <FormHelperText>Observed starting positions; leave empty for all</FormHelperText>
            </FormControl>

            <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={!canSubmit}
                startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeIcon />}
                sx={{ height: 56, whiteSpace: 'nowrap' }}
            >
                {submitLabel}
            </Button>
        </Box>
    );
};
