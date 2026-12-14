import axios from 'axios';
import type { AgentRunSubmission } from './agentRuns';

export type AcademyPosition = 'GK' | 'DF' | 'MF' | 'FW';

export interface AcademyPlayer {
  playerId: string;
  name: string;
  age: number;
  position: AcademyPosition;
  rating: number | null;
  matchesAssessed: number;
  trainingAttendance: number | null;
  disciplinaryIncidents: number | null;
  coachAssessment: string | null;
mentoringSessions: number | null;
technicalReadiness: boolean | null;
tacticalReadiness: boolean | null;
physicalReadiness: boolean | null;
consistentPerformance: boolean | null;
professionalConductAssessment: string | null;
feedbackAssessment: string | null;  
}

const API_URL = 'http://localhost:8082';

export async function getAcademyPlayers(): Promise<AcademyPlayer[]> {
  const response = await axios.get<AcademyPlayer[]>(
    `${API_URL}/academy/players`,
  );

  return response.data;
}

export async function getAcademyPlayer(
  playerId: string,
): Promise<AcademyPlayer> {
  const response = await axios.get<AcademyPlayer>(
    `${API_URL}/academy/players/${playerId}`);
    return response.data;
}

export type AgentEvent = {
    timestamp: string;
} & (
    | { type: 'agent_started' }
    | {
        type: 'llm_call_started';
        iteration: number;
    }
    | {
        type: 'llm_call_completed';
        iteration: number;
        durationMs: number;
        stopReason: string | null;
        inputTokens: number;
        outputTokens: number;
    }
    | {
        type: 'tool_requested';
        toolCallId: string;
        toolName: string;
        input: unknown;
    }
    | {
        type: 'tool_started';
        toolCallId: string;
        toolName: string;
    }
    | {
        type: 'tool_completed';
        toolCallId: string;
        toolName: string;
        durationMs: number;
    }
    | {
        type: 'tool_failed';
        toolCallId: string;
        toolName: string;
        durationMs: number;
        error: string;
    }
    | {
        type: 'agent_completed';
        durationMs: number;
    }
    | {
        type: 'agent_failed';
        error: string;
    }
);

export type PromotionAssessmentResult = {
    playerId: string;
    assessment: {
        recommendation:
            | 'recommend'
            | 'do_not_recommend'
            | 'insufficient_evidence';
        summary: string;
        reasons: string[];
        missingEvidence: string[];
        policyChunkIds: string[];
    };
    usage: {
        llmCalls: number;
        toolCalls: number;
        inputTokens: number;
        outputTokens: number;
        durationMs: number;
    };
};

type AssessmentStreamMessage =
    | {
        type: 'agent_event';
        event: AgentEvent;
    }
    | {
        type: 'assessment_completed';
        result: PromotionAssessmentResult;
    }
    | {
        type: 'assessment_failed';
        error: string;
    };

    export async function streamPromotionAssessment(
    playerId: string,
    onEvent: (event: AgentEvent) => void,
    signal?: AbortSignal,
): Promise<PromotionAssessmentResult> {
    const response = await fetch(
        `${API_URL}/academy/${encodeURIComponent(playerId)}/promotion-assessment/stream`,
        {
            method: 'POST',
            headers: {
                Accept: 'text/event-stream',
            },
            signal,
        },
    );

    if (!response.ok) {
        throw new Error(
            `Assessment request failed: ${response.status}`,
        );
    }

    if (!response.body) {
        throw new Error('No assessment stream returned');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = '';

    try {
        while (true) {
            const { done, value } = await reader.read();

            if (done) {
                break;
            }

            buffer += decoder.decode(value, {
                stream: true,
            });

            const frames = buffer.split(/\r?\n\r?\n/);

            buffer = frames.pop() ?? '';

            for (const frame of frames) {
                const data = frame
                    .split(/\r?\n/)
                    .filter(line => line.startsWith('data:'))
                    .map(line => line.slice(5).trimStart())
                    .join('\n');

                if (!data) {
                    continue;
                }

                const message = JSON.parse(
                    data,
                ) as AssessmentStreamMessage;

                switch (message.type) {
                    case 'agent_event':
                        onEvent(message.event);
                        break;

                    case 'assessment_completed':
                        return message.result;

                    case 'assessment_failed':
                        throw new Error(message.error);

                    default:
                        throw new Error(
                            'Unexpected assessment stream message',
                        );
                }
            }
        }

        throw new Error(
            'Assessment stream ended before completion',
        );
    } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
    }
}

export async function submitPromotionAssessment(
    playerId: string,
): Promise<AgentRunSubmission> {
    const response = await axios.post<AgentRunSubmission>(
        `${API_URL}/academy/${encodeURIComponent(playerId)}/promotion-assessments`,
    );

    return response.data;
}