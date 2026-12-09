import axios from 'axios';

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