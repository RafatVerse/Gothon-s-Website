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

    // Luxury vibrant magenta (#8A0A9D) & deep royal purple (#4C0560) palette
    primary: '#8A0A9D',
    secondPrimary: '#4C0560',
    accentPurple: '#8A0A9D',
    accentPurpleDeep: '#4C0560',
    accentPurpleMuted: 'rgba(138, 10, 157, 0.18)',
    accentPurpleGlow: 'rgba(138, 10, 157, 0.12)',
    accentPurpleBorder: 'rgba(138, 10, 157, 0.35)',
  },
  typography: {
    fontDisplay: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
    fontBody: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
  },
  transitions: {
    smooth: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
    snappy: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
  },
} as const;
