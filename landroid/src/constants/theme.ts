// ─────────────────────────────────────────────────────────
// Design Tokens — Landroid Premium Theme
// ─────────────────────────────────────────────────────────

export const FONTS = {
    heading: 'coolvetica-rg',
    headingCondensed: 'coolvetica-condensed',
    headingCompressed: 'coolvetica-compressed',
    headingCrammed: 'coolvetica-crammed',
    body: undefined, // system default (San Francisco / Roboto)
} as const;

export const COLORS = {
    // ── Backgrounds ──
    black: '#000000',
    darkBg: '#0D1117',
    cardBg: 'rgba(255,255,255,0.06)',
    cardBgHover: 'rgba(255,255,255,0.10)',
    surfaceGlass: 'rgba(255,255,255,0.03)',

    // ── Borders ──
    borderSubtle: 'rgba(255,255,255,0.08)',
    borderMedium: 'rgba(255,255,255,0.12)',
    borderActive: 'rgba(82,183,136,0.5)',

    // ── Brand ──
    accent: '#52B788',
    accentDark: '#40916C',
    accentGlow: 'rgba(82,183,136,0.25)',
    accentBorder: 'rgba(82,183,136,0.4)',

    // ── Gradients ──
    gradientDark: ['#020c03', '#0a1f10', '#0d2818', '#000000'] as readonly string[],

    // ── Text ──
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255,255,255,0.6)',
    textTertiary: 'rgba(255,255,255,0.4)',
    textMuted: 'rgba(255,255,255,0.2)',

    // ── Status ──
    success: '#52B788',
    warning: '#F4A261',
    danger: '#E63946',
} as const;

export const SPACING = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 40,
} as const;

export const RADIUS = {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 24,
    pill: 999,
} as const;
