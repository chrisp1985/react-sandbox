import type { AcademyPlayer } from '../../api/academy';
import { PlayerFace } from './PlayerFace';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Stack,
    Alert,
    LinearProgress,
    Divider
} from '@mui/material';

import { ReadinessIndicator } from './ReadinessIndicator';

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
        player.mentoringSessions,
        player.technicalReadiness,
        player.tacticalReadiness,
        player.physicalReadiness,
        player.consistentPerformance,
        player.professionalConductAssessment,
        player.feedbackAssessment,
    ].some(value => value == null);

    return (
        <Stack spacing={3}>
            <Stack direction="row" spacing={2} alignItems="center">
                <Box
                    sx={{
                        borderRadius: 2,
                        overflow: 'hidden',
                        border: 1,
                        borderColor: 'divider',
                        lineHeight: 0,
                        flexShrink: 0,
                    }}
                >
                    <PlayerFace
                        seed={player.playerId}
                        age={player.age}
                        position={player.position}
                        name={player.name}
                        size={110}
                    />
                </Box>

                <Box>
                    <Typography variant="h5">
                        {player.name}
                    </Typography>

                    <Typography color="text.secondary">
                        {player.playerId} | Age {player.age}
                        {' | '}{player.position}
                    </Typography>
                </Box>
            </Stack>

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

            <Typography variant="h6">
                Promotion Readiness
            </Typography>

            <Card variant="outlined">
                <CardContent>
                    <Stack spacing={2}>
                        <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <Typography>
                                Senior mentoring sessions
                            </Typography>

                            <Typography fontWeight={600}>
                                {player.mentoringSessions == null
                                    ? 'Unknown'
                                    : `${player.mentoringSessions} completed`}
                            </Typography>
                        </Stack>

                        <Divider />

                        <ReadinessIndicator
                            label="Technical readiness"
                            value={player.technicalReadiness}
                        />

                        <ReadinessIndicator
                            label="Tactical readiness"
                            value={player.tacticalReadiness}
                        />

                        <ReadinessIndicator
                            label="Physical readiness"
                            value={player.physicalReadiness}
                        />

                        <ReadinessIndicator
                            label="Consistent performance"
                            value={player.consistentPerformance}
                        />
                    </Stack>
                </CardContent>
            </Card>                     

            <Typography variant="h6">
                Coaching Assessments
            </Typography>

            <Card variant="outlined">
                <CardContent>
                    <Stack spacing={2}>
                        {[
                            {
                                label: 'Professional conduct',
                                value: player.professionalConductAssessment,
                            },
                            {
                                label: 'Response to feedback',
                                value: player.feedbackAssessment,
                            },
                            {
                                label: 'General coach assessment',
                                value: player.coachAssessment,
                            },
                        ].map((assessment, index) => (
                            <Box key={assessment.label}>
                                {index > 0 && (
                                    <Divider sx={{ mb: 2 }} />
                                )}

                                <Typography
                                    color="text.secondary"
                                    variant="subtitle2"
                                    sx={{ mb: 1 }}
                                >
                                    {assessment.label}
                                </Typography>

                                <Typography
                                    color={
                                        assessment.value == null
                                            ? 'text.secondary'
                                            : 'text.primary'
                                    }
                                >
                                    {assessment.value ?? 'Unknown'}
                                </Typography>
                            </Box>
                        ))}
                    </Stack>
                </CardContent>
            </Card>             

            {hasMissingEvidence && (
                <Alert severity="warning">
                    Some scouting evidence is unavailable.
                </Alert>
            )}
        </Stack>
    );
};