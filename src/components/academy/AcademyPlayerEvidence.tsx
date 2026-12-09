import type { AcademyPlayer } from '../../api/academy';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Stack,
    Alert,
    LinearProgress,
} from '@mui/material';

type AcademyPlayerEvidenceProps = {
    player: AcademyPlayer;
};

export const AcademyPlayerEvidence = ({
    player,
}: AcademyPlayerEvidenceProps) => {

    const hasMissingEvidence = [
        player.rating,
        player.trainingAttendance,
        player.disciplinaryIncidents,
        player.coachAssessment,
    ].some(value => value === null);

    return (
        <Stack spacing={3}>
            <Box>
                <Typography variant="h5">
                    {player.name}
                </Typography>

                <Typography color="text.secondary">
                    {player.playerId} | Age {player.age}
                    {' | '}{player.position}
                </Typography>
            </Box>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                    },
                    gap: 2,
                }}
            >
                <Card variant="outlined">
                    <CardContent>
                        <Typography color="text.secondary">
                            Overall rating
                        </Typography>

                        <Typography variant="h4">
                            {player.rating === null
                                ? 'Unknown'
                                : `${player.rating}/100`}
                        </Typography>

                        {player.rating !== null && (
                            <LinearProgress
                                variant="determinate"
                                value={player.rating}
                                sx={{ mt: 2 }}
                            />
                        )}
                    </CardContent>
                </Card>

                <Card variant="outlined">
                    <CardContent>
                        <Typography color="text.secondary">
                            Statistics
                        </Typography>

                        <Typography>
                            Matches Assessed: {player.matchesAssessed}
                        </Typography>                       

                        <Typography>
                            {player.disciplinaryIncidents === null
                                ? 'Disciplinary Incidents: Unknown'
                                : `Disciplinary Incidents: ${player.disciplinaryIncidents}`}
                        </Typography>

                        <Typography>
                            {player.trainingAttendance === null
                                ? 'Training Attendance: Unknown'
                                : `Training Attendance: ${player.trainingAttendance}%`}
                        </Typography>                        
                    </CardContent>
                </Card>                

                <Card variant="outlined" sx={{ gridColumn: '1 / -1' }}>
                    <CardContent>
                        <Typography color="text.secondary">
                            Coach Assessment
                        </Typography>

                        <Typography variant='h5'>
                            {player.coachAssessment === null
                                ? 'Unknown'
                                : `${player.coachAssessment}`}
                        </Typography>
                    </CardContent>
                </Card>         
            </Box>            

            {hasMissingEvidence && (
                <Alert severity="warning">
                    Some scouting evidence is unavailable.
                </Alert>
            )}
        </Stack>
    );
};