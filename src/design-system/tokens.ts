/**
 * Design tokens — single source of truth for visual values.
 * Product code MUST NOT use raw color/spacing/typography values.
 */

export const color = {
  surface: "#ffffff",
  surfaceScrim: "rgba(15, 23, 42, 0.5)",
  textPrimary: "#0f172a",
  textSecondary: "#475569",
  border: "#cbd5e1",
  primary: "#1d4ed8",
  primaryHover: "#1e40af",
  danger: "#b91c1c",
  dangerHover: "#991b1b",
  dangerSurface: "#fef2f2",
  dangerBorder: "#fecaca",
  focusRing: "#2563eb",
  onPrimary: "#ffffff",
  onDanger: "#ffffff",
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  control: 6,
  surface: 12,
} as const;

export const font = {
  body: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  sizeMd: 14,
  sizeLg: 16,
  weightBold: 600,
} as const;

export const zIndex = {
  modal: 1000,
} as const;
