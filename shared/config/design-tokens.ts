/**
 * WinMax Design System Tokens
 * Modern white SaaS — blue primary, semantic accent colors.
 */

export const colors = {
  white: "#FFFFFF",
  blue: "#2563EB",
  blueSoft: "#EFF6FF",
  surface: "#F8FAFC",
  surfaceBlue: "#F0F7FF",
  foreground: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
  success: "#10B981",
  purple: "#8B5CF6",
  amber: "#F59E0B",
  red: "#EF4444",
} as const;

export const spacing = {
  section: "winmax-section",
  container: "winmax-container",
  dashboard: "mx-auto w-full max-w-[1400px] space-y-6 p-5 sm:p-8 lg:p-10",
} as const;

export const typography = {
  h1: "text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl",
  h2: "text-3xl font-bold tracking-tight text-foreground sm:text-4xl",
  h3: "text-xl font-bold text-foreground sm:text-2xl",
  body: "text-base text-muted-foreground leading-relaxed sm:text-lg",
  label: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
} as const;

export const radii = {
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-3xl",
} as const;

export const shadows = {
  soft: "shadow-soft-md",
  softLg: "shadow-soft-lg",
  primary: "shadow-primary",
} as const;

export const accentIconStyles = {
  blue: "bg-primary/10 text-primary",
  green: "bg-success/10 text-success",
  purple: "bg-purple/10 text-purple",
  amber: "bg-amber/10 text-amber",
  red: "bg-destructive/10 text-destructive",
} as const;
