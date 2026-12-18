import { useState } from 'react';
import { Avatar } from '@mui/material';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

/*
 * Club badges and player images come only from backend image URLs. When a URL
 * is missing (or fails to load) a neutral icon is shown; nothing is guessed.
 *
 * The transfer analysis result itself carries no image URLs: club badges are
 * taken from GET /football/clubs where the club id matches, and player images
 * are not available at all (see the implementation notes).
 */

type ClubBadgeProps = {
    name: string;
    imageUrl: string | null | undefined;
    size?: number;
};

export const ClubBadge = ({ name, imageUrl, size = 32 }: ClubBadgeProps) => {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const usable = imageUrl && imageUrl !== failedUrl ? imageUrl : null;

    return (
        <Avatar
            variant="rounded"
            src={usable ?? undefined}
            alt={usable ? `${name} badge` : undefined}
            slotProps={{
                img: { onError: () => setFailedUrl(imageUrl ?? null) },
            }}
            sx={{
                width: size,
                height: size,
                bgcolor: usable ? 'transparent' : 'grey.200',
                color: 'grey.600',
                '& img': { objectFit: 'contain' },
            }}
            aria-label={usable ? undefined : `${name}: no badge available`}
        >
            <ShieldOutlinedIcon sx={{ fontSize: size * 0.6 }} />
        </Avatar>
    );
};

type PlayerImageProps = {
    name: string;
    size?: number;
};

/** Neutral placeholder: the backend returns no player image URL in results. */
export const PlayerImagePlaceholder = ({ name, size = 56 }: PlayerImageProps) => (
    <Avatar
        sx={{
            width: size,
            height: size,
            bgcolor: 'grey.200',
            color: 'grey.600',
        }}
        aria-label={`${name}: no player image available`}
    >
        <PersonOutlineIcon sx={{ fontSize: size * 0.6 }} />
    </Avatar>
);
