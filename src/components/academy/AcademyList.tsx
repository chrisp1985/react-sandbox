import { useQuery } from '@tanstack/react-query';
import { getAcademyPlayers } from '../../api/academy';
import { Alert, AlertTitle, Stack } from '@mui/material';
import { useState } from 'react';
import {
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from '@mui/material';
import { AcademyPlayerEvidence } from './AcademyPlayerEvidence';
import { AcademyAssessment } from './AcademyAssessment';

export const AcademyList = () => {
    const [selectedPlayerId, setSelectedPlayerId] =
        useState<string>(
            () => localStorage.getItem(
                'academy-selected-player',
            ) ?? '',
        );
    const {
            data: players = [],
            isPending,
            isError,
            error,
            } = useQuery({
                queryKey: ['academy', 'players'],
                queryFn: getAcademyPlayers,
                staleTime: 60_000,
            });

    const selectedPlayer = players.find(
        player => player.playerId === selectedPlayerId,
    );

    if (isPending) {
        return <p>Loading academy players...</p>;
    }

    if (isError) {
        return (
            <Alert severity="error">
                <AlertTitle>Error: {error.message}</AlertTitle>
                Hint: Check that the NestJS server is running.
            </Alert>
        );
    }

    if (players.length === 0) {
        return <p>No academy players found.</p>;
    }           

    return (
        <>
        <FormControl fullWidth>
            <InputLabel id="academy-player-label">
                Academy player
            </InputLabel>

            <Select
                labelId="academy-player-label"
                value={selectedPlayerId}
                label="Academy player"
                onChange={(event) => {
                    const playerId = event.target.value;

                    localStorage.setItem(
                        'academy-selected-player',
                        playerId,
                    );

                    setSelectedPlayerId(playerId);
                }}
            >
                {players.map(player => (
                    <MenuItem
                        key={player.playerId}
                        value={player.playerId}
                    >
                        {player.name}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>

        {selectedPlayer && (
            <Stack spacing={4} sx={{ mt: 3 }}>
                <AcademyPlayerEvidence player={selectedPlayer} />

                <AcademyAssessment
                    key={selectedPlayer.playerId}
                    player={selectedPlayer}
                />
            </Stack>
        )}   
        </>
    );
};