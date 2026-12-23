import crypto from 'crypto';
import type { ApiRequest, ApiResponse } from './types.js';

export const SESSION_COOKIE_NAME = 'gothon_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS: crypto.ScryptOptions = { N: 16384, r: 8, p: 1 };

// Fallback ephemeral secret ONLY for non-production local environments without SESSION_SECRET
let ephemeralDevSecret: string | null = null;

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    throw new Error(
      'SESSION_SECRET environment variable must be configured with at least 16 characters in production.'
    );
  }
  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString('hex');
    console.warn(
      '[admin-auth] SESSION_SECRET is not set; using an ephemeral secret for local development only.'
    );
  }
  return ephemeralDevSecret;
}

// ---------------------------------------------------------------------------
// Password / PIN Hashing (Salted scrypt + timingSafeEqual)
// ---------------------------------------------------------------------------

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
  return `scrypt$${salt}$${derived.toString('hex')}`;
}

export function verifyPinHash(pin: string, storedHash: string): boolean {
  if (!pin || !storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;

  try {
    const expected = Buffer.from(hexHash, 'hex');
    if (expected.length === 0) return false;
    const derived = crypto.scryptSync(pin, salt, expected.length, SCRYPT_PARAMS);
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a).digest();
  const bufB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---------------------------------------------------------------------------
// Signed HttpOnly Session Cookie (HMAC-SHA256)
// ---------------------------------------------------------------------------

interface SessionPayload {
  role: 'admin';
  iat: number;
  exp: number;
  jti: string;
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

function signToken(encodedPayload: string, secret: string): string {
  const hmac = crypto.createHmac('sha256', secret).update(encodedPayload).digest();
  return base64UrlEncode(hmac);
}

export function createSessionToken(): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    role: 'admin',
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signToken(encodedPayload, getSessionSecret());
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  try {
    const expectedSig = signToken(encodedPayload, getSessionSecret());
    const providedBuf = Buffer.from(providedSig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (providedBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

    const payload = JSON.parse(base64UrlDecode(encodedPayload).toString('utf8')) as SessionPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.role !== 'admin' || typeof payload.exp !== 'number' || payload.exp <= nowSec) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(req: ApiRequest): Record<string, string> {
  const raw = req.headers['cookie'];
  const headerVal = Array.isArray(raw) ? raw.join('; ') : raw || '';
  const cookies: Record<string, string> = {};
  if (!headerVal) return cookies;

  for (const part of headerVal.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function shouldSetSecureCookie(req: ApiRequest): boolean {
  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    return true;
  }
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader;
  return proto === 'https';
}

export function setSessionCookie(req: ApiRequest, res: ApiResponse, token: string): void {
  const secureFlag = shouldSetSecureCookie(req) ? '; Secure' : '';
  const cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
  res.setHeader('Set-Cookie', cookie);
}

export function clearSessionCookie(req: ApiRequest, res: ApiResponse): void {
  const secureFlag = shouldSetSecureCookie(req) ? '; Secure' : '';
  const cookie = `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secureFlag}`;
  res.setHeader('Set-Cookie', cookie);
}

export function isRequestAuthenticated(req: ApiRequest): boolean {
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  return verifySessionToken(token) !== null;
}

// ---------------------------------------------------------------------------
// CSRF Origin / Custom Header Verification
// ---------------------------------------------------------------------------

function firstHeader(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] || '';
  return value || '';
}

export function validateCsrf(req: ApiRequest): boolean {
  const xrw = firstHeader(req.headers['x-requested-with']).toLowerCase();
  if (xrw !== 'xmlhttprequest') {
    return false;
  }

  const origin = firstHeader(req.headers['origin']);
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const expectedHost = (
        firstHeader(req.headers['x-forwarded-host']) || firstHeader(req.headers['host'])
      )
        .split(',')[0]
        .trim()
        .toLowerCase();

      if (expectedHost && originHost !== expectedHost) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

export function requireAdmin(req: ApiRequest, res: ApiResponse, requireCsrfCheck = false): boolean {
  if (requireCsrfCheck && !validateCsrf(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return false;
  }
  if (!isRequestAuthenticated(req)) {
    res.status(401).json({ error: 'Unauthorized. Please sign in to the Admin Portal.' });
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Safe JSON Body Reader (handles Vercel pre-parsed body & Express body)
// ---------------------------------------------------------------------------

export function getJsonBody<T extends Record<string, unknown>>(req: ApiRequest): T {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as T;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object') {
        return parsed as T;
      }
    } catch {
      return {} as T;
    }
  }
  return {} as T;
}

// ---------------------------------------------------------------------------
// In-Memory Login Rate Limiter (per IP)
// ---------------------------------------------------------------------------

interface RateLimitEntry {
  failures: number;
  windowStart: number;
  lockedUntil: number;
}

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const rateLimitStore = new Map<string, RateLimitEntry>();

export function getClientIp(req: ApiRequest): string {
  const forwarded = firstHeader(req.headers['x-forwarded-for']);
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = firstHeader(req.headers['x-real-ip']);
  if (realIp) return realIp.trim();
  return req.socket?.remoteAddress || 'unknown';
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry) return { allowed: true, retryAfterSec: 0 };

  if (entry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.lockedUntil - now) / 1000),
    };
  }

  if (now - entry.windowStart > WINDOW_MS) {
    rateLimitStore.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(ip: string): { locked: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateLimitStore.get(ip);

  if (!existing || now - existing.windowStart > WINDOW_MS) {
    rateLimitStore.set(ip, { failures: 1, windowStart: now, lockedUntil: 0 });
    return { locked: false, retryAfterSec: 0 };
  }

  existing.failures += 1;
  if (existing.failures >= MAX_FAILED_ATTEMPTS) {
    existing.lockedUntil = now + LOCKOUT_MS;
    rateLimitStore.set(ip, existing);
    return { locked: true, retryAfterSec: Math.ceil(LOCKOUT_MS / 1000) };
  }

  rateLimitStore.set(ip, existing);
  return { locked: false, retryAfterSec: 0 };
}

export function clearLoginFailures(ip: string): void {
  rateLimitStore.delete(ip);
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
