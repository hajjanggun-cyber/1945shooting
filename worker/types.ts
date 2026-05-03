export type PlaneType = 'BALANCE' | 'POWER' | 'SPEED';
export type LeaderboardPeriod = 'all' | 'daily' | 'weekly';

export interface Env {
  DB: D1Database;
  CORS_ORIGIN?: string;
  TURNSTILE_SECRET_KEY?: string;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface D1Result<T = Record<string, unknown>> {
  success: boolean;
  results?: T[];
  error?: string;
  meta?: unknown;
}

export interface ScoreSubmissionBody {
  playerName: unknown;
  score: unknown;
  planeType: unknown;
  clearTime?: unknown;
  reachedChapter: unknown;
  kills: unknown;
  clientHash?: unknown;
}

export interface ScoreInsertRecord {
  playerName: string;
  score: number;
  planeType: PlaneType;
  clearTime: number | null;
  reachedChapter: number;
  kills: number;
  clientHash: string | null;
  country: string | null;
  createdAt: string;
}

export interface LeaderboardRow {
  player_name: string;
  score: number;
  plane_type: PlaneType;
  clear_time: number | null;
  reached_chapter: number;
  kills: number;
  created_at: string;
}

export interface LeaderboardEntry {
  playerName: string;
  score: number;
  planeType: PlaneType;
  clearTime: number | null;
  reachedChapter: number;
  kills: number;
  createdAt: string;
}
