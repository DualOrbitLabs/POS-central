/**
 * Centralized structural Design System tokens for DOL.POS.
 *
 * Color palette stays decoupled in `theme.js` so switching light/dark or
 * Dual Orbit brand themes updates every component automatically without
 * editing feature screens.
 */

export const SPACING = Object.freeze({
  unit: 8, // 8pt spatial grid
  xxs: 4,  // 0.25rem
  xs: 8,   // 0.5rem
  sm: 12,  // 0.75rem
  md: 16,  // 1rem
  lg: 24,  // 1.5rem
  xl: 32,  // 2rem
  xxl: 48, // 3rem
});

export const TOUCH = Object.freeze({
  min: 44,   // WCAG / secondary compact controls
  pos: 48,   // Standard POS counter & tablet target
  large: 56, // High-frequency checkout & keypad actions
});

export const RADIUS = Object.freeze({
  sm: 6,
  md: 8,
  lg: 12,
  pill: 999,
});

export const LAYOUT = Object.freeze({
  sidebarWidth: 232,
  drawerWidth: 272,
  topbarHeight: 56,
  bottomNavHeight: 56,
  maxContentWidth: 1360,
});

export const TYPOGRAPHY = Object.freeze({
  fontSans: '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
  fontMono: '"JetBrains Mono", "Cascadia Mono", "Consolas", monospace',
});

export const TRANSITIONS = Object.freeze({
  fast: '120ms ease',
  press: '80ms ease',
  normal: '180ms ease',
});

export const Z_INDEX = Object.freeze({
  stickyBar: 1100,
  drawer: 1200,
  modal: 1300,
  snackbar: 1400,
});

/**
 * Reusable MUI `sx` presets to prevent one-off inline style duplication
 * across feature screens and future POS modules.
 */
export const SX_PRESETS = Object.freeze({
  surface: {
    p: 2.5,
    border: 1,
    borderColor: 'divider',
    borderRadius: 1,
    backgroundColor: 'background.paper',
    minWidth: 0,
  },
  surfaceCompact: {
    p: 2,
    border: 1,
    borderColor: 'divider',
    borderRadius: 1,
    backgroundColor: 'background.paper',
    minWidth: 0,
  },
  surfaceSubtle: {
    p: 2,
    border: 1,
    borderColor: 'divider',
    borderRadius: 1,
    backgroundColor: 'background.default',
    minWidth: 0,
  },
  sectionLabel: {
    color: 'text.secondary',
    fontWeight: 700,
    display: 'block',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  rowBetween: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: {
    alignItems: 'center',
  },
  tabular: {
    fontVariantNumeric: 'tabular-nums',
  },
  mono: {
    fontFamily: TYPOGRAPHY.fontMono,
    fontVariantNumeric: 'tabular-nums',
  },
  truncate: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  gridTwoCol: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      sm: 'repeat(2, minmax(0, 1fr))',
    },
    gap: 1.5,
  },
  gridSplitCheckout: {
    display: 'grid',
    gridTemplateColumns: {
      xs: 'minmax(0, 1fr)',
      md: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
    },
    gap: 3,
    alignItems: 'start',
  },
});
