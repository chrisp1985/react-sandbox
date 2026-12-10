import { useId, useMemo } from 'react';
import type { AcademyPosition } from '../../api/academy';

/*
 * Procedurally generated, deterministic player portraits.
 *
 * The same seed (e.g. playerId) always produces the same face, so a fictional
 * player keeps a consistent look across renders and sessions, much like the
 * generated "regen" faces in football management games.
 */

// ---------- seeded randomness ----------

const hashString = (value: string): number => {
    // FNV-1a 32-bit
    let hash = 0x811c9dc5;
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
};

const mulberry32 = (seed: number) => {
    let a = seed;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

type Rng = () => number;

const pick = <T,>(rng: Rng, items: readonly T[]): T =>
    items[Math.floor(rng() * items.length)];

const pickWeighted = <T,>(rng: Rng, items: readonly [T, number][]): T => {
    const total = items.reduce((sum, [, weight]) => sum + weight, 0);
    let roll = rng() * total;
    for (const [item, weight] of items) {
        roll -= weight;
        if (roll <= 0) return item;
    }
    return items[items.length - 1][0];
};

const range = (rng: Rng, min: number, max: number) =>
    min + rng() * (max - min);

// ---------- palettes ----------

type SkinTone = { base: string; shadow: string; lip: string; depth: number };

const SKIN_TONES: readonly SkinTone[] = [
    { base: '#f6d7c3', shadow: '#dfb59c', lip: '#c98a80', depth: 0 },
    { base: '#efc9a9', shadow: '#d4a684', lip: '#c07f72', depth: 1 },
    { base: '#e0ac86', shadow: '#c28b65', lip: '#a96a5c', depth: 2 },
    { base: '#c98d62', shadow: '#a86f48', lip: '#8f5545', depth: 3 },
    { base: '#a86b43', shadow: '#87512f', lip: '#6e3d30', depth: 4 },
    { base: '#7d4a2c', shadow: '#5f361e', lip: '#4f2a20', depth: 5 },
    { base: '#5a3420', shadow: '#422514', lip: '#3a1f17', depth: 6 },
];

const HAIR_BY_DEPTH: readonly (readonly [string, number][])[] = [
    [['#e8c97a', 3], ['#b5833f', 3], ['#6b4423', 3], ['#2b1d14', 2], ['#a34a1f', 1]],
    [['#c9a05a', 2], ['#7a5230', 4], ['#3b2617', 4], ['#a34a1f', 1]],
    [['#5a3a22', 4], ['#2b1d14', 5], ['#141010', 2]],
    [['#2b1d14', 4], ['#141010', 5]],
    [['#1d1512', 3], ['#0e0b0a', 5]],
    [['#0e0b0a', 1]],
    [['#0e0b0a', 1]],
];

const EYES_BY_DEPTH: readonly (readonly [string, number][])[] = [
    [['#4a7bb7', 4], ['#5d8a5a', 2], ['#6b4a2b', 3], ['#7a8c99', 2]],
    [['#4a7bb7', 2], ['#5d8a5a', 2], ['#6b4a2b', 5]],
    [['#6b4a2b', 6], ['#5d8a5a', 1]],
    [['#4a2f1b', 1]],
    [['#3a2414', 1]],
    [['#2e1c10', 1]],
    [['#2e1c10', 1]],
];

type HairStyle =
    | 'buzz'
    | 'short'
    | 'fringe'
    | 'quiff'
    | 'curly'
    | 'afro'
    | 'long';

const HAIR_STYLES_BY_DEPTH = (depth: number): [HairStyle, number][] =>
    depth >= 4
        ? [['buzz', 5], ['short', 2], ['curly', 3], ['afro', 2], ['quiff', 1]]
        : [['buzz', 2], ['short', 4], ['fringe', 3], ['quiff', 3], ['curly', 1], ['long', 1]];

const KITS: Record<AcademyPosition, { shirt: string; trim: string }> = {
    GK: { shirt: '#2e7d32', trim: '#c5e1a5' },
    DF: { shirt: '#b71c1c', trim: '#ffffff' },
    MF: { shirt: '#b71c1c', trim: '#ffffff' },
    FW: { shirt: '#b71c1c', trim: '#ffffff' },
};

// ---------- face model ----------

type FaceModel = {
    skin: SkinTone;
    hairColour: string;
    hairStyle: HairStyle;
    eyeColour: string;
    headWidth: number;
    jaw: number;
    eyeGap: number;
    eyeY: number;
    browTilt: number;
    browThickness: number;
    noseWidth: number;
    noseLength: number;
    mouthWidth: number;
    lipFullness: number;
    earSize: number;
    stubble: boolean;
};

const buildFace = (seed: string, age: number): FaceModel => {
    const rng = mulberry32(hashString(seed));
    const skin = pick(rng, SKIN_TONES);

    return {
        skin,
        hairColour: pickWeighted(rng, HAIR_BY_DEPTH[skin.depth]),
        hairStyle: pickWeighted(rng, HAIR_STYLES_BY_DEPTH(skin.depth)),
        eyeColour: pickWeighted(rng, EYES_BY_DEPTH[skin.depth]),
        headWidth: range(rng, 37, 43),
        jaw: range(rng, 16, 28),
        eyeGap: range(rng, 14, 18),
        eyeY: range(rng, 107, 112),
        browTilt: range(rng, -2.5, 2.5),
        browThickness: range(rng, 2.2, 3.8),
        noseWidth: range(rng, 6, 10 + skin.depth * 0.6),
        noseLength: range(rng, 18, 24),
        mouthWidth: range(rng, 10, 14),
        lipFullness: range(rng, 1.5, 3 + skin.depth * 0.3),
        earSize: range(rng, 9, 12),
        // Academy players are young: only older ones get a hint of stubble.
        stubble: age >= 18 && rng() < 0.35,
    };
};

// ---------- drawing ----------

const CX = 100;
const TOP = 52;
const CHIN = 170;

const headPath = (w: number, jaw: number) => `
    M ${CX - w} 105
    C ${CX - w} ${TOP + 8} ${CX - w * 0.6} ${TOP} ${CX} ${TOP}
    C ${CX + w * 0.6} ${TOP} ${CX + w} ${TOP + 8} ${CX + w} 105
    C ${CX + w} 140 ${CX + jaw} ${CHIN - 2} ${CX} ${CHIN}
    C ${CX - jaw} ${CHIN - 2} ${CX - w} 140 ${CX - w} 105 Z`;

const HairBack = ({ face }: { face: FaceModel }) => {
    const w = face.headWidth;
    if (face.hairStyle === 'afro') {
        return (
            <ellipse cx={CX} cy={80} rx={w + 15} ry={42} fill={face.hairColour} />
        );
    }
    if (face.hairStyle === 'long') {
        return (
            <path
                d={`M ${CX - w - 6} 90 C ${CX - w - 8} 40 ${CX + w + 8} 40 ${CX + w + 6} 90
                    L ${CX + w + 4} 165 L ${CX - w - 4} 165 Z`}
                fill={face.hairColour}
            />
        );
    }
    return null;
};

const HairFront = ({ face }: { face: FaceModel }) => {
    const w = face.headWidth;
    const c = face.hairColour;

    switch (face.hairStyle) {
        case 'buzz':
            return (
                <path
                    d={`M ${CX - w} 98 C ${CX - w} ${TOP + 2} ${CX - w * 0.6} ${TOP - 3} ${CX} ${TOP - 3}
                        C ${CX + w * 0.6} ${TOP - 3} ${CX + w} ${TOP + 2} ${CX + w} 98
                        C ${CX + w - 3} 86 ${CX + w * 0.5} 80 ${CX} 81
                        C ${CX - w * 0.5} 80 ${CX - w + 3} 86 ${CX - w} 98 Z`}
                    fill={c}
                    opacity={0.82}
                />
            );
        case 'short':
        case 'long':
            return (
                <path
                    d={`M ${CX - w - 2} 102 C ${CX - w - 5} ${TOP - 4} ${CX - w * 0.6} ${TOP - 10} ${CX} ${TOP - 10}
                        C ${CX + w * 0.6} ${TOP - 10} ${CX + w + 5} ${TOP - 4} ${CX + w + 2} 102
                        L ${CX + w - 2} 102
                        C ${CX + w - 4} 86 ${CX + w * 0.5} 77 ${CX + 6} 79
                        C ${CX - w * 0.4} 74 ${CX - w + 4} 84 ${CX - w + 2} 102 Z`}
                    fill={c}
                />
            );
        case 'fringe':
            return (
                <path
                    d={`M ${CX - w - 2} 100 C ${CX - w - 5} ${TOP - 4} ${CX - w * 0.6} ${TOP - 11} ${CX} ${TOP - 11}
                        C ${CX + w * 0.6} ${TOP - 11} ${CX + w + 5} ${TOP - 4} ${CX + w + 2} 100
                        L ${CX + w - 2} 96
                        L ${CX + w * 0.6} 88 L ${CX + w * 0.35} 92 L ${CX + w * 0.1} 87
                        L ${CX - w * 0.15} 92 L ${CX - w * 0.4} 87 L ${CX - w * 0.65} 92
                        L ${CX - w + 2} 96 Z`}
                    fill={c}
                />
            );
        case 'quiff':
            return (
                <path
                    d={`M ${CX - w - 2} 100 C ${CX - w - 4} ${TOP - 6} ${CX - w * 0.5} ${TOP - 14} ${CX - 4} ${TOP - 16}
                        C ${CX + 10} ${TOP - 26} ${CX + w + 2} ${TOP - 18} ${CX + w + 3} ${TOP + 4}
                        C ${CX + w + 4} 80 ${CX + w + 2} 92 ${CX + w + 1} 100
                        L ${CX + w - 2} 100
                        C ${CX + w - 4} 86 ${CX + w * 0.4} 76 ${CX} 78
                        C ${CX - w * 0.5} 76 ${CX - w + 4} 86 ${CX - w + 2} 100 Z`}
                    fill={c}
                />
            );
        case 'curly': {
            // Tight curls traced along the outline of the hair cap.
            const curls = [];
            for (let i = 0; i <= 12; i++) {
                const theta = Math.PI * (0.9 - (i / 12) * 0.8);
                const x = CX + (w + 1) * Math.cos(theta);
                const y = 94 - 48 * Math.sin(theta);
                curls.push(<circle key={i} cx={x} cy={y} r={6.5} fill={c} />);
            }
            return (
                <g>
                    <path
                        d={`M ${CX - w - 2} 100 C ${CX - w - 4} ${TOP - 6} ${CX - w * 0.6} ${TOP - 10} ${CX} ${TOP - 10}
                            C ${CX + w * 0.6} ${TOP - 10} ${CX + w + 4} ${TOP - 6} ${CX + w + 2} 100
                            L ${CX + w - 2} 100
                            C ${CX + w - 4} 86 ${CX + w * 0.5} 79 ${CX} 80
                            C ${CX - w * 0.5} 79 ${CX - w + 4} 86 ${CX - w + 2} 100 Z`}
                        fill={c}
                    />
                    {curls}
                </g>
            );
        }
        case 'afro':
            return (
                <path
                    d={`M ${CX - w - 6} 100 C ${CX - w - 10} 30 ${CX + w + 10} 30 ${CX + w + 6} 100
                        L ${CX + w} 100
                        C ${CX + w} 80 ${CX + w * 0.5} 78 ${CX} 79
                        C ${CX - w * 0.5} 78 ${CX - w} 80 ${CX - w} 100 Z`}
                    fill={c}
                />
            );
    }
};

const Eye = ({ x, face, flip }: { x: number; face: FaceModel; flip: boolean }) => {
    const y = face.eyeY;
    const s = flip ? -1 : 1;
    return (
        <g>
            <path
                d={`M ${x - 7 * s} ${y} Q ${x} ${y - 5.5} ${x + 7 * s} ${y}
                    Q ${x} ${y + 3.5} ${x - 7 * s} ${y} Z`}
                fill="#f8f5f0"
            />
            <circle cx={x} cy={y - 0.5} r={3.1} fill={face.eyeColour} />
            <circle cx={x} cy={y - 0.5} r={1.4} fill="#111" />
            <circle cx={x + 1} cy={y - 1.6} r={0.7} fill="#fff" opacity={0.9} />
            <path
                d={`M ${x - 7.5 * s} ${y + 0.3} Q ${x} ${y - 6.2} ${x + 7.5 * s} ${y + 0.3}`}
                fill="none"
                stroke="#2a1a12"
                strokeWidth={1.4}
                strokeLinecap="round"
            />
        </g>
    );
};

type PlayerFaceProps = {
    seed: string;
    age: number;
    position: AcademyPosition;
    name?: string;
    size?: number;
};

export const PlayerFace = ({
    seed,
    age,
    position,
    name,
    size = 120,
}: PlayerFaceProps) => {
    const face = useMemo(() => buildFace(seed, age), [seed, age]);
    const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
    const kit = KITS[position];
    const w = face.headWidth;
    const { skin } = face;

    const browY = face.eyeY - 9;
    const mouthY = 147;
    const noseTop = face.eyeY + 2;
    const noseBottom = noseTop + face.noseLength;

    return (
        <svg
            viewBox="0 0 200 240"
            width={size}
            height={size * 1.2}
            role="img"
            aria-label={name ? `Generated portrait of ${name}` : 'Generated player portrait'}
        >
            <defs>
                <radialGradient id={`${id}-bg`} cx="50%" cy="35%" r="75%">
                    <stop offset="0%" stopColor="#d9dee4" />
                    <stop offset="100%" stopColor="#8e98a3" />
                </radialGradient>
                <radialGradient id={`${id}-shade`} cx="45%" cy="38%" r="65%">
                    <stop offset="55%" stopColor={skin.shadow} stopOpacity={0} />
                    <stop offset="100%" stopColor={skin.shadow} stopOpacity={0.9} />
                </radialGradient>
                <linearGradient id={`${id}-kit`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={kit.shirt} />
                    <stop offset="100%" stopColor="#000" stopOpacity={0.35} />
                </linearGradient>
            </defs>

            <rect width="200" height="240" fill={`url(#${id}-bg)`} />

            <HairBack face={face} />

            {/* neck */}
            <path
                d={`M ${CX - 17} 150 L ${CX - 19} 200 L ${CX + 19} 200 L ${CX + 17} 150 Z`}
                fill={skin.shadow}
            />

            {/* shirt */}
            <path
                d={`M 10 240 C 18 205 50 192 ${CX - 20} 186 L ${CX + 20} 186
                    C 150 192 182 205 190 240 Z`}
                fill={kit.shirt}
            />
            <path
                d={`M 10 240 C 18 205 50 192 ${CX - 20} 186 L ${CX + 20} 186
                    C 150 192 182 205 190 240 Z`}
                fill={`url(#${id}-kit)`}
                opacity={0.5}
            />
            <path
                d={`M ${CX - 21} 186 L ${CX} 210 L ${CX + 21} 186`}
                fill="none"
                stroke={kit.trim}
                strokeWidth={5}
                strokeLinejoin="round"
            />

            {/* ears */}
            {[-1, 1].map(side => (
                <g key={side}>
                    <ellipse
                        cx={CX + side * (w - 1)}
                        cy={face.eyeY + 4}
                        rx={6}
                        ry={face.earSize}
                        fill={skin.base}
                    />
                    <ellipse
                        cx={CX + side * (w - 0.5)}
                        cy={face.eyeY + 4}
                        rx={2.8}
                        ry={face.earSize * 0.6}
                        fill={skin.shadow}
                    />
                </g>
            ))}

            {/* head */}
            <path d={headPath(w, face.jaw)} fill={skin.base} />
            <path d={headPath(w, face.jaw)} fill={`url(#${id}-shade)`} />

            {face.stubble && (
                <path
                    d={`M ${CX - w + 2} 118 C ${CX - w + 4} 145 ${CX - face.jaw} ${CHIN - 2} ${CX} ${CHIN}
                        C ${CX + face.jaw} ${CHIN - 2} ${CX + w - 4} 145 ${CX + w - 2} 118
                        C ${CX + w - 8} 140 ${CX + 14} 138 ${CX} 140
                        C ${CX - 14} 138 ${CX - w + 8} 140 ${CX - w + 2} 118 Z`}
                    fill={face.hairColour}
                    opacity={0.22}
                />
            )}

            {/* brows */}
            {[-1, 1].map(side => {
                const inner = CX + side * (face.eyeGap - 9);
                const outer = CX + side * (face.eyeGap + 9);
                return (
                    <path
                        key={side}
                        d={`M ${inner} ${browY + face.browTilt}
                            Q ${CX + side * face.eyeGap} ${browY - 3.5} ${outer} ${browY + 1}`}
                        fill="none"
                        stroke={face.hairColour}
                        strokeWidth={face.browThickness}
                        strokeLinecap="round"
                    />
                );
            })}

            <Eye x={CX - face.eyeGap} face={face} flip={false} />
            <Eye x={CX + face.eyeGap} face={face} flip={true} />

            {/* nose */}
            <path
                d={`M ${CX - 2} ${noseTop}
                    Q ${CX - face.noseWidth * 0.5} ${noseBottom - 4} ${CX - face.noseWidth} ${noseBottom}
                    Q ${CX} ${noseBottom + 4} ${CX + face.noseWidth} ${noseBottom}`}
                fill="none"
                stroke={skin.shadow}
                strokeWidth={1.8}
                strokeLinecap="round"
            />

            {/* mouth */}
            <path
                d={`M ${CX - face.mouthWidth} ${mouthY}
                    Q ${CX} ${mouthY - face.lipFullness} ${CX + face.mouthWidth} ${mouthY}
                    Q ${CX} ${mouthY + face.lipFullness * 1.6} ${CX - face.mouthWidth} ${mouthY} Z`}
                fill={skin.lip}
            />
            <path
                d={`M ${CX - face.mouthWidth} ${mouthY} Q ${CX} ${mouthY + 1.2} ${CX + face.mouthWidth} ${mouthY}`}
                fill="none"
                stroke="#3a1f17"
                strokeWidth={1}
                opacity={0.6}
            />

            <HairFront face={face} />
        </svg>
    );
};
