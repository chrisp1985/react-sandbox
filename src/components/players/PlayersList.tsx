import { getPlayers, deletePlayer } from '../../api/players';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, AlertTitle } from '@mui/material';

export const PlayersList = () => {
    const queryClient = useQueryClient();
    const deleteMutation = useMutation({ 
        mutationFn: deletePlayer, 
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['players'],
            });
        },
    });

    const {
        data,
        isPending,
        isError,
        error,
        } = useQuery({
        queryKey: ['players', { limit: 20 }],
        queryFn: () => getPlayers(20),
        retry: false,
    });    

    if (isPending) {
        return <p>Loading players...</p>;
    }

    if (isError) {
        return (
            <Alert severity="error">
                <AlertTitle>Error: {error.message}</AlertTitle>
                Hint: Check that the NestJS server is running.
            </Alert>
        );
    }

    if (data.data.length === 0) {
        return <p>No players found.</p>;
    }    

    return (
        <>
        {deleteMutation.isError && (
            <Alert severity="error">Error: {deleteMutation.error.message}</Alert>
        )}
        <ul>
        {data.data.map((player) => (
            <li key={player.playerNo}>
                {player.name} : {player.club} : {player.rating}
                <button
                    disabled={deleteMutation.isPending}
                    onClick={() => void deleteMutation.mutate(player.playerNo)}
                >
                    {deleteMutation.isPending &&
                    deleteMutation.variables === player.playerNo
                        ? "Deleting..."
                        : "Delete"}
                </button>
            </li>
        ))}
        </ul>
        </>
    );
};