import type { AcademyPlayer } from '../../api/academy';
import {
    Stack,
    Typography,
    Button,
    Card,
    CardContent,
    Alert,
    AlertTitle,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

type AcademyAssessmentProps = {
    player: AcademyPlayer;
};

export const AcademyAssessment = ({
    player,
}: AcademyAssessmentProps) => {
    return (
        <Stack spacing={3}>
            <Typography variant="h5">
                AI Promotion Assessment
            </Typography>

            <Typography>
                Evaluate {player.name} against the
                academy promotion policies.
            </Typography>

            <Button
                variant="contained"
                startIcon={<AutoAwesomeIcon />}
                disabled
            >
                Run Promotion Assessment
            </Button>

            <Alert severity="info">
                <AlertTitle>Coming soon</AlertTitle>
                Agentic AI analysis will be enabled
                in a future implementation.
            </Alert>

            <Card variant="outlined">
                <CardContent>
                    <Typography variant="h6">
                        Agent Execution Timeline
                    </Typography>

                    <Typography color="text.secondary">
                        Awaiting assessment.
                    </Typography>
                </CardContent>
            </Card>

            <Card variant="outlined">
                <CardContent>
                    <Typography variant="h6">
                        Assessment Result
                    </Typography>

                    <Typography color="text.secondary">
                        No assessment generated.
                    </Typography>
                </CardContent>
            </Card>
        </Stack>
    );
};