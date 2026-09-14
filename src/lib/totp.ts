// RFC 6238 Time-Based One-Time Password (TOTP) implementation
// Configured specifically for 60-second time-step intervals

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

export async function generateTotpCode(secretBase32: string, timeStepSeconds = 60, customEpoch?: number): Promise<string> {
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
    { name: 'HMAC', hash: { name: 'SHA-1' } },
    false,
    ['sign']
  );

  const hmac = await crypto.subtle.sign('HMAC', cryptoKey, counterBuffer);
  const hmacBytes = new Uint8Array(hmac);

  // Dynamic truncation (RFC 4226)
  const offset = hmacBytes[hmacBytes.length - 1] & 0x0f;
  const binary =
    ((hmacBytes[offset] & 0x7f) << 24) |
    ((hmacBytes[offset + 1] & 0xff) << 16) |
    ((hmacBytes[offset + 2] & 0xff) << 8) |
    (hmacBytes[offset + 3] & 0xff);

  const token = (binary % 1000000).toString().padStart(6, '0');
  return token;
}

export async function verifyTotpCode(
  secretBase32: string,
  userCode: string,
  timeStepSeconds = 60
): Promise<boolean> {
  const cleanCode = userCode.trim().replace(/\s+/g, '');
  if (cleanCode.length !== 6) return false;

  const currentEpoch = Math.floor(Date.now() / 1000);

  // Check current window, -1 window, and +1 window to allow for network/clock tolerance
  const windows = [0, -1, 1];
  for (const w of windows) {
    const epochToCheck = currentEpoch + w * timeStepSeconds;
    const expected = await generateTotpCode(secretBase32, timeStepSeconds, epochToCheck);
    if (expected === cleanCode) {
      return true;
    }
  }

  return false;
}

export function getTotpUri(secretBase32: string, accountName = 'Gothon Admin'): string {
  const encodedAccount = encodeURIComponent(accountName);
  const encodedIssuer = encodeURIComponent('Gothon');
  return `otpauth://totp/${encodedIssuer}:${encodedAccount}?secret=${secretBase32}&issuer=${encodedIssuer}&period=60&digits=6&algorithm=SHA1`;
}
