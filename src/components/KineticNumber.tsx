import { Fragment } from "react";
import { formatKineticValue } from "@/lib/kinetic";

/**
 * Renders an SEO-readable, tabular-nums inline stat that GSAP animates once
 * via `animateKineticNumbers`:
 * - Outer `inline-block relative` preserves exact text baseline alignment.
 * - Inner animated span is `absolute inset-0` with `contain: strict`, so `textContent`
 *   writes NEVER invalidate ancestor layout (0 document layouts during number rollups).
 */
export function KineticNumber({
  to,
  from = 0,
  decimals = 0,
  comma = false,
  prefix = "",
  suffix = "",
  className = "",
}: {
  to: number;
  from?: number;
  decimals?: number;
  comma?: boolean;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const finalText = formatKineticValue(to, decimals, comma, prefix, suffix);
  return (
    <span className={`relative inline-block tabular-nums-strict ${className}`}>
      <span aria-hidden="true" className="invisible select-none pointer-events-none">
        {finalText}
      </span>
      <span
        data-knum=""
        data-kto={to}
        data-kfrom={from}
        data-kdec={decimals}
        data-kcomma={comma ? "1" : "0"}
        data-kprefix={prefix}
        data-ksuffix={suffix}
        style={{ contain: "strict" }}
        className="absolute inset-0 text-right"
      >
        {finalText}
      </span>
    </span>
  );
}

const STAT_TOKEN_RE = /(\b\d{1,3}(?:,\d{3})+\+?|\b\d+\.\d+[kKmM]?\+?|\b\d+[kKmM]\+?|\b\d{2,3}\+|\b(?:28|60|100)(?=\s+(?:posts|students|volunteer)))/g;

/**
 * Wraps headline metrics (7,000, 1.3, 1,500, 1,700+, 42,000+, 7k+, 50+, 60, 100, 28)
 * in `<KineticNumber>` while leaving years (2025-2028) and labels (3d, f1) untouched.
 */
export function KineticCopy({ text, numberClassName = "font-medium" }: { text: string; numberClassName?: string }) {
  const parts = text.split(STAT_TOKEN_RE);
  return (
    <>
      {parts.map((part, idx) => {
        if (idx % 2 === 0) return <Fragment key={idx}>{part}</Fragment>;
        const match = part.match(/^([\d,.]+)([kKmM]?\+?)$/);
        if (!match) return <Fragment key={idx}>{part}</Fragment>;
        const rawNum = match[1];
        const suffix = match[2] ?? "";
        const comma = rawNum.includes(",");
        const decIdx = rawNum.indexOf(".");
        const decimals = decIdx >= 0 ? rawNum.length - decIdx - 1 : 0;
        const to = Number(rawNum.replace(/,/g, ""));
        if (!Number.isFinite(to)) return <Fragment key={idx}>{part}</Fragment>;
        return (
          <KineticNumber
            key={idx}
            to={to}
            decimals={decimals}
            comma={comma}
            suffix={suffix}
            className={numberClassName}
          />
        );
      })}
    </>
  );
}
