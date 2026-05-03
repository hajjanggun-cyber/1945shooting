import type {
  Env,
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardRow,
  PlaneType,
  ScoreInsertRecord,
  ScoreSubmissionBody,
} from './types';

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
} as const;

const ALLOWED_PLANE_TYPES = new Set<PlaneType>(['BALANCE', 'POWER', 'SPEED']);
const ALLOWED_PERIODS = new Set<LeaderboardPeriod>(['all', 'daily', 'weekly']);
const MAX_SCORE = 10_000_000;
const MAX_CLEAR_TIME_MS = 31 * 60 * 1000;
const MAX_KILLS = 20_000;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = normalizePath(url.pathname);

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: createCorsHeaders(request, env),
      });
    }

    try {
      if (path === '/scores' && request.method === 'POST') {
        return await handlePostScore(request, env);
      }

      if (path === '/leaderboard' && request.method === 'GET') {
        return await handleGetLeaderboard(request, env, url);
      }

      return jsonResponse(request, env, { error: 'Not found' }, 404);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown server error';

      return jsonResponse(request, env, { error: message }, 500);
    }
  },
};

async function handlePostScore(request: Request, env: Env): Promise<Response> {
  const bodyResult = await readJsonBody(request);

  if (!bodyResult.ok) {
    return jsonResponse(request, env, { error: bodyResult.error }, 400);
  }

  const body = bodyResult.body;
  const country = getRequestCountry(request);
  const validation = validateScoreSubmission(body, country);

  if (!validation.ok) {
    return jsonResponse(request, env, { error: validation.error }, 400);
  }

  // TODO: Verify Cloudflare Turnstile here when TURNSTILE_SECRET_KEY and a client token are wired.
  // IP based rate limiting should be enforced by Cloudflare WAF/rate limit rules at the edge.
  const record = validation.record;

  const result = await env.DB.prepare(
    `INSERT INTO scores (
      player_name,
      score,
      plane_type,
      clear_time,
      reached_chapter,
      kills,
      created_at,
      client_hash,
      country
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      record.playerName,
      record.score,
      record.planeType,
      record.clearTime,
      record.reachedChapter,
      record.kills,
      record.createdAt,
      record.clientHash,
      record.country,
    )
    .run();

  if (!result.success) {
    return jsonResponse(request, env, { error: result.error ?? 'Failed to save score' }, 500);
  }

  return jsonResponse(request, env, { ok: true, createdAt: record.createdAt }, 201);
}

async function handleGetLeaderboard(
  request: Request,
  env: Env,
  url: URL,
): Promise<Response> {
  const period = parseLeaderboardPeriod(url.searchParams.get('period'));
  const threshold = getPeriodThreshold(period);
  const rows = threshold
    ? await env.DB.prepare(
        `SELECT
          player_name,
          score,
          plane_type,
          clear_time,
          reached_chapter,
          kills,
          created_at
        FROM scores
        WHERE created_at >= ?
        ORDER BY score DESC, created_at ASC
        LIMIT 100`,
      )
        .bind(threshold)
        .all<LeaderboardRow>()
    : await env.DB.prepare(
        `SELECT
          player_name,
          score,
          plane_type,
          clear_time,
          reached_chapter,
          kills,
          created_at
        FROM scores
        ORDER BY score DESC, created_at ASC
        LIMIT 100`,
      ).all<LeaderboardRow>();

  if (!rows.success) {
    return jsonResponse(request, env, { error: rows.error ?? 'Failed to load leaderboard' }, 500);
  }

  return jsonResponse(request, env, {
    period,
    leaderboard: (rows.results ?? []).map(mapLeaderboardRow),
  });
}

async function readJsonBody(
  request: Request,
): Promise<{ ok: true; body: ScoreSubmissionBody } | { ok: false; error: string }> {
  const contentType = request.headers.get('content-type') ?? '';

  if (!contentType.includes('application/json')) {
    return { ok: false, error: 'Content-Type must be application/json' };
  }

  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return { ok: false, error: 'Invalid JSON body' };
  }

  if (!isObject(rawBody)) {
    return { ok: false, error: 'Invalid JSON body' };
  }

  return { ok: true, body: rawBody as unknown as ScoreSubmissionBody };
}

function validateScoreSubmission(
  body: ScoreSubmissionBody,
  country: string | null,
):
  | { ok: true; record: ScoreInsertRecord }
  | { ok: false; error: string } {
  const playerName = normalizePlayerName(body.playerName);
  const score = parseNonNegativeInteger(body.score);
  const planeType = normalizePlaneType(body.planeType);
  const clearTime = body.clearTime === undefined ? null : parseNonNegativeInteger(body.clearTime);
  const reachedChapter = parseNonNegativeInteger(body.reachedChapter);
  const kills = parseNonNegativeInteger(body.kills);
  const clientHash = normalizeOptionalString(body.clientHash, 128);

  if (!playerName) {
    return { ok: false, error: 'playerName must be 2-12 visible characters' };
  }

  if (score === null) {
    return { ok: false, error: 'score must be a non-negative integer' };
  }

  if (score > MAX_SCORE) {
    return { ok: false, error: 'score is too large' };
  }

  if (!planeType) {
    return { ok: false, error: 'planeType must be BALANCE, POWER, or SPEED' };
  }

  if (clearTime !== null && (clearTime < 0 || clearTime > MAX_CLEAR_TIME_MS)) {
    return { ok: false, error: 'clearTime is outside the allowed range' };
  }

  if (reachedChapter === null || reachedChapter < 1 || reachedChapter > 6) {
    return { ok: false, error: 'reachedChapter must be between 1 and 6' };
  }

  if (kills === null || kills < 0 || kills > MAX_KILLS) {
    return { ok: false, error: 'kills must be a non-negative integer' };
  }

  if (!isScorePlausible(score, kills, reachedChapter, clearTime)) {
    return { ok: false, error: 'score failed plausibility checks' };
  }

  return {
    ok: true,
    record: {
      playerName,
      score,
      planeType,
      clearTime,
      reachedChapter,
      kills,
      clientHash,
      country,
      createdAt: new Date().toISOString(),
    },
  };
}

function normalizePlayerName(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const playerName = value.trim().replace(/\s+/g, ' ');

  if (playerName.length < 2 || playerName.length > 12) {
    return null;
  }

  if (!/^[\p{L}\p{N}_ -]+$/u.test(playerName)) {
    return null;
  }

  return playerName;
}

function normalizePlaneType(value: unknown): PlaneType | null {
  if (typeof value !== 'string') {
    return null;
  }

  const planeType = value.trim().toUpperCase();

  return ALLOWED_PLANE_TYPES.has(planeType as PlaneType) ? (planeType as PlaneType) : null;
}

function parseNonNegativeInteger(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    return null;
  }

  return value;
}

function normalizeOptionalString(value: unknown, maxLength: number): string | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim();

  return normalized.length > 0 && normalized.length <= maxLength ? normalized : null;
}

function isScorePlausible(
  score: number,
  kills: number,
  reachedChapter: number,
  clearTime: number | null,
): boolean {
  const chapterScoreCap = reachedChapter * 1_800_000;
  const killScoreCap = Math.max(200_000, kills * 60_000 + reachedChapter * 250_000);

  if (score > Math.min(MAX_SCORE, chapterScoreCap + killScoreCap)) {
    return false;
  }

  if (clearTime !== null && clearTime < 20_000 && score > 150_000) {
    return false;
  }

  return true;
}

function parseLeaderboardPeriod(value: string | null): LeaderboardPeriod {
  if (!value) {
    return 'all';
  }

  return ALLOWED_PERIODS.has(value as LeaderboardPeriod) ? (value as LeaderboardPeriod) : 'all';
}

function getPeriodThreshold(period: LeaderboardPeriod): string | null {
  const now = new Date();

  if (period === 'daily') {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())).toISOString();
  }

  if (period === 'weekly') {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  }

  return null;
}

function mapLeaderboardRow(row: LeaderboardRow): LeaderboardEntry {
  return {
    playerName: row.player_name,
    score: row.score,
    planeType: row.plane_type,
    clearTime: row.clear_time,
    reachedChapter: row.reached_chapter,
    kills: row.kills,
    createdAt: row.created_at,
  };
}

function getRequestCountry(request: Request): string | null {
  const cfRequest = request as Request & { cf?: { country?: unknown } };
  const country = cfRequest.cf?.country;

  return typeof country === 'string' && country.length <= 8 ? country : null;
}

function createCorsHeaders(request: Request, env: Env): Headers {
  const origin = request.headers.get('origin') ?? '*';
  const allowedOrigin = env.CORS_ORIGIN ?? '*';
  const responseOrigin = allowedOrigin === '*' || allowedOrigin === origin ? origin : allowedOrigin;
  const headers = new Headers(JSON_HEADERS);

  headers.set('access-control-allow-origin', responseOrigin);
  headers.set('access-control-allow-methods', 'GET, POST, OPTIONS');
  headers.set('access-control-allow-headers', 'content-type');
  headers.set('access-control-max-age', '86400');
  headers.set('vary', 'Origin');

  return headers;
}

function jsonResponse(request: Request, env: Env, payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: createCorsHeaders(request, env),
  });
}

function normalizePath(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
