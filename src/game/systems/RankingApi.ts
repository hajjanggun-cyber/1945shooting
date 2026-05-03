export type RankingPlaneType = 'BALANCE' | 'POWER' | 'SPEED';
export type LeaderboardPeriod = 'all' | 'daily' | 'weekly';

export interface SubmitScorePayload {
  playerName: string;
  score: number;
  planeType: RankingPlaneType;
  clearTime: number;
  reachedChapter: number;
  kills: number;
  clientHash?: string;
}

export interface SubmitScoreResult {
  ok: boolean;
  createdAt?: string;
  error?: string;
}

export interface LeaderboardEntry {
  playerName: string;
  score: number;
  planeType: RankingPlaneType;
  clearTime: number | null;
  reachedChapter: number;
  kills: number;
  createdAt: string;
}

export interface LeaderboardResponse {
  period: LeaderboardPeriod;
  leaderboard: LeaderboardEntry[];
}

export interface RankingApiOptions {
  baseUrl?: string;
}

interface RankingApiImportMeta extends ImportMeta {
  readonly env?: {
    readonly VITE_RANKING_API_BASE_URL?: string;
  };
}

const DEFAULT_BASE_URL =
  (import.meta as RankingApiImportMeta).env?.VITE_RANKING_API_BASE_URL ?? '';

export async function submitScore(
  payload: SubmitScorePayload,
  options: RankingApiOptions = {},
): Promise<SubmitScoreResult> {
  const response = await fetch(buildApiUrl('/scores', options.baseUrl), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const result = (await response.json()) as SubmitScoreResult;

  if (!response.ok) {
    return {
      ok: false,
      error: result.error ?? `Score submit failed with status ${response.status}`,
    };
  }

  return result;
}

export async function fetchLeaderboard(
  period: LeaderboardPeriod = 'all',
  options: RankingApiOptions = {},
): Promise<LeaderboardResponse> {
  const url = new URL(buildApiUrl('/leaderboard', options.baseUrl), getFallbackOrigin());

  url.searchParams.set('period', period);

  const response = await fetch(url.toString());
  const result = (await response.json()) as LeaderboardResponse & { error?: string };

  if (!response.ok) {
    throw new Error(result.error ?? `Leaderboard fetch failed with status ${response.status}`);
  }

  return {
    period: result.period,
    leaderboard: result.leaderboard,
  };
}

function buildApiUrl(path: string, baseUrl = DEFAULT_BASE_URL): string {
  if (!baseUrl) {
    return path;
  }

  return `${baseUrl.replace(/\/$/, '')}${path}`;
}

function getFallbackOrigin(): string {
  return typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
}
