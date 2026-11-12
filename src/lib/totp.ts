// RFC 6238 Time-Based One-Time Password (TOTP) implementation
// Configured for SHA-256 algorithm, 6 digits code, and 30s to 60s time-step window tolerance

const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32ToBytes(base32: string): Uint8Array {
  const clean = base32.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    const val = BASE32_CHARS.indexOf(char);
    if (val === -1) continue;

    value = (value << 5) | val;
    bits += 5;

    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }

  return new Uint8Array(bytes);
}

export function bytesToBase32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let output = '';

  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;

    while (bits >= 5) {
      output += BASE32_CHARS[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_CHARS[(value << (5 - bits)) & 31];
  }

  return output;
}

export function generateTotpSecret(length = 20): string {
  const randomBytes = new Uint8Array(length);
  crypto.getRandomValues(randomBytes);
  return bytesToBase32(randomBytes);
}

export type TotpAlgorithm = 'SHA-256' | 'SHA-1';

/**
 * Generate a 6-digit TOTP token using HMAC-SHA-256 (or HMAC-SHA-1)
 * @param secretBase32 Base32 secret string
 * @param timeStepSeconds Interval in seconds (30s to 60s)
 * @param customEpoch Custom unix timestamp in seconds
 * @param algorithm Hash algorithm (default: 'SHA-256')
 */
export async function generateTotpCode(
  secretBase32: string,
  timeStepSeconds = 30,
  customEpoch?: number,
  algorithm: TotpAlgorithm = 'SHA-256'
): Promise<string> {
  const keyBytes = base32ToBytes(secretBase32);
  const epoch = customEpoch !== undefined ? customEpoch : Math.floor(Date.now() / 1000);
  const counter = Math.floor(epoch / timeStepSeconds);

  // Convert counter to 8-byte big-endian Uint8Array
  const counterBuffer = new ArrayBuffer(8);
  const counterView = new DataView(counterBuffer);
  counterView.setUint32(0, Math.floor(counter / 0x100000000));
  counterView.setUint32(4, counter & 0xffffffff);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: { name: algorithm } },
    false,
    ['sign']
  );

  const hmac = await crypto.subtle.sign('HMAC', cryptoKey, counterBuffer);
  const hmacBytes = new Uint8Array(hmac);

  // Dynamic truncation (RFC 4226 Section 5.3)
  const offset = hmacBytes[hmacBytes.length - 1] & 0x0f;
  const binary =
    ((hmacBytes[offset] & 0x7f) << 24) |
    ((hmacBytes[offset + 1] & 0xff) << 16) |
    ((hmacBytes[offset + 2] & 0xff) << 8) |
    (hmacBytes[offset + 3] & 0xff);

  // Strict 6 digits code
  const token = (binary % 1000000).toString().padStart(6, '0');
  return token;
}

/**
 * Verify a 6-digit TOTP code across 30s to 60s intervals with SHA-256 algorithm (and fallback SHA-1)
 * @param secretBase32 Base32 secret string
 * @param userCode 6-digit string from the user
 * @param timeStepOrSteps Interval in seconds or array of intervals (default: [30, 60] for 30s-60s compatibility)
 * @param algorithms Array of algorithms to check (default: ['SHA-256', 'SHA-1'])
 */
export async function verifyTotpCode(
  secretBase32: string,
  userCode: string,
  timeStepOrSteps: number | number[] = [30, 60],
  algorithms: TotpAlgorithm[] = ['SHA-256', 'SHA-1']
): Promise<boolean> {
  const cleanCode = userCode.trim().replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanCode)) return false;

  const currentEpoch = Math.floor(Date.now() / 1000);
  const rawSteps = Array.isArray(timeStepOrSteps) ? timeStepOrSteps : [timeStepOrSteps, 30, 60];
  const steps = Array.from(new Set(rawSteps));

  // Check current window, -1 window, and +1 window to allow for network/clock tolerance
  const windows = [0, -1, 1];

  for (const algo of algorithms) {
    for (const step of steps) {
      for (const w of windows) {
        const epochToCheck = currentEpoch + w * step;
        const expected = await generateTotpCode(secretBase32, step, epochToCheck, algo);
        if (expected === cleanCode) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Generate standard otpauth URI configured for SHA-256 algorithm, 6 digits, and 30s or 60s period
 */
export function getTotpUri(
  secretBase32: string,
  accountName = 'Gothon Admin',
  period: 30 | 60 = 30,
  algorithm = 'SHA256'
): string {
  const encodedAccount = encodeURIComponent(accountName);
  const encodedIssuer = encodeURIComponent('Gothon');
  return `otpauth://totp/${encodedIssuer}:${encodedAccount}?secret=${secretBase32}&issuer=${encodedIssuer}&period=${period}&digits=6&algorithm=${algorithm}`;
}
