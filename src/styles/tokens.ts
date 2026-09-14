/**
 * Gothon Design System Tokens
 * Editorial Dark Creative Agency Archetype
 */

export const TOKENS = {
  colors: {
    // Deep near-black / charcoal foundations
    bg: '#08080a',
    bgSubtle: '#0d0e12',
    surface: '#121318',
    surfaceBorder: 'rgba(255, 255, 255, 0.07)',
    surfaceBorderHover: 'rgba(255, 255, 255, 0.16)',

    // Typographic hierarchy
    textPrimary: '#f5f5f7',
    textSecondary: '#9496a4',
    textMuted: '#5d606f',

    // Restrained premium purple accents
    accentPurple: '#7c5cfc',
    accentPurpleMuted: 'rgba(124, 92, 252, 0.16)',
    accentPurpleGlow: 'rgba(124, 92, 252, 0.08)',
    accentPurpleBorder: 'rgba(124, 92, 252, 0.3)',
  },
  typography: {
    fontDisplay: '"Syne", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontBody: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  transitions: {
    smooth: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
    snappy: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
  },
} as const;
