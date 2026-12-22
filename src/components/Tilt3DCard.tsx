import { useEffect, useRef, type ReactNode } from "react";
import { attachSpringTilt } from "@/lib/springs";

type TiltOptions = Parameters<typeof attachSpringTilt>[1];

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  options?: TiltOptions;
}

/**
 * Spring-physics 3D tilt container using damped harmonic oscillators.
 * Fine-pointer only, reduced-motion safe, zero React re-renders.
 */
export function Tilt3DCard({ children, className = "", options }: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return attachSpringTilt(el, {
      maxTilt: 6.5,
      maxShift: 6,
      hoverScale: 1.015,
      pressScale: 0.985,
      omega: 22,
      zeta: 0.72,
      ...options,
    });
  }, [options]);

  return (
    <div ref={ref} className={`plane-3d ${className}`}>
      {children}
    </div>
  );
}
