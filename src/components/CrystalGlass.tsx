import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

interface CrystalGlassProps extends HTMLAttributes<HTMLDivElement> {
  /** Use light-surface tint (e.g. over Starlight light chapters) vs dark-surface tint */
  tone?: "dark" | "light";
  interactive?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
}

/**
 * Zero-observer pure-CSS frosted Liquid Glass surface for static cards & pills
 * where live SVG displacement refraction is disabled. Matches Glisse's clear
 * glass visual (backdrop blur + saturation + specular rim) without ResizeObserver,
 * MutationObserver, or GPU mask-image pseudo-layers.
 */
export function CrystalGlass({
  tone = "dark",
  interactive = false,
  className = "",
  style,
  children,
  ...rest
}: CrystalGlassProps) {
  return (
    <div
      data-tone={tone}
      data-interactive={interactive ? "true" : undefined}
      className={`crystal-glass ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </div>
  );
}
