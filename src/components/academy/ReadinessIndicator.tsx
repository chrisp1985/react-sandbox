import {
    Stack,
    Typography,
    Chip,
} from '@mui/material';

type ReadinessIndicatorProps = {
    label: string;
    value: boolean | null;
};

export const ReadinessIndicator = ({
    label,
    value,
}: ReadinessIndicatorProps) => {
    return (
        <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
        >
            <Typography>
                {label}
            </Typography>

            <Chip
                size="small"
                label={
                    value === true
                        ? 'Demonstrated'
                        : value === false
                            ? 'Not demonstrated'
                            : 'Unknown'
                }
                color={
                    value === true
                        ? 'success'
                        : value === false
                            ? 'error'
                            : 'warning'
                }
                variant="outlined"
            />
        </Stack>
    );
};