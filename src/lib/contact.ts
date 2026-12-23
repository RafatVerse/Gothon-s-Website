/**
 * Pure URL normalization helper for external social links.
 * Studio contact info is hardcoded in `src/config/siteContact.ts` (no DB/server calls).
 */
export function normalizeSocialUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/)/i.test(trimmed)) return trimmed;
  // Block non-http schemes like javascript: or data:
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return '';
  return `https://${trimmed}`;
}
