import type { ButtonHTMLAttributes, ReactNode } from "react";
import { color, font, radius, space } from "./tokens";

export type ButtonVariant = "primary" | "secondary" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: ReactNode;
}

const palettes: Record<ButtonVariant, { bg: string; hoverBg: string; fg: string; border: string }> = {
  primary: { bg: color.primary, hoverBg: color.primaryHover, fg: color.onPrimary, border: color.primary },
  secondary: { bg: color.surface, hoverBg: color.surface, fg: color.textPrimary, border: color.border },
  danger: { bg: color.danger, hoverBg: color.dangerHover, fg: color.onDanger, border: color.danger },
};

export function Button({ variant = "primary", children, style, ...rest }: ButtonProps) {
  const p = palettes[variant];
  return (
    <button
      type="button"
      {...rest}
      style={{
        fontFamily: font.body,
        fontSize: font.sizeMd,
        fontWeight: font.weightBold,
        padding: `${space.sm}px ${space.md}px`,
        borderRadius: radius.control,
        border: `1px solid ${p.border}`,
        backgroundColor: p.bg,
        color: p.fg,
        cursor: rest.disabled ? "not-allowed" : "pointer",
        opacity: rest.disabled ? 0.6 : 1,
        ...style,
      }}
    >
      {children}
    </button>
  );
}
