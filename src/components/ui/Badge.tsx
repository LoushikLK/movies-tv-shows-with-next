import React from "react";

export type BadgeVariant = "default" | "accent" | "amber" | "outline" | "glass";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default:
    "liquid-glass-control text-[var(--text-secondary)]",
  accent:
    "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-teal-500/30 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
  amber:
    "bg-[var(--accent-amber-soft)] text-[var(--accent-amber)] border border-amber-500/30 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]",
  outline:
    "bg-transparent text-[var(--text-secondary)] border border-[var(--liquid-glass-border)] backdrop-blur-md",
  glass:
    "bg-white/10 text-white border border-white/20 backdrop-blur-md shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)]",
};

export const Badge: React.FC<BadgeProps> = ({
  variant = "default",
  className = "",
  children,
  ...props
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
