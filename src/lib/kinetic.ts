import { gsap, onEnterOnce } from "@/lib/motion";

const COMMA_FMT = new Intl.NumberFormat("en-US");

export function formatKineticValue(
  value: number,
  decimals: number,
  comma: boolean,
  prefix = "",
  suffix = "",
): string {
  const numStr =
    decimals > 0
      ? value.toFixed(decimals)
      : comma
        ? COMMA_FMT.format(Math.round(value))
        : String(Math.round(value));
  return `${prefix}${numStr}${suffix}`;
}

/**
 * Animates every `[data-knum]` span inside `root` once when it enters the viewport
 * using direct `textContent` writes inside `contain: layout style` boxes —
 * zero React re-renders, zero document layouts, zero idle rAF.
 */
export function animateKineticNumbers(
  root: ParentNode,
  opts?: {
    duration?: number;
    stagger?: number;
  },
): () => void {
  const nodes = [...root.querySelectorAll<HTMLElement>("[data-knum]")];
  if (!nodes.length) return () => {};

  const cleanups: (() => void)[] = [];

  nodes.forEach((el, idx) => {
    const to = Number(el.dataset.kto);
    if (!Number.isFinite(to)) return;
    const decimals = Number(el.dataset.kdec ?? "0");
    const rawFrom = Number(el.dataset.kfrom ?? "0");
    const from =
      rawFrom === 0 && to >= 10 && decimals === 0 ? Math.max(1, Math.round(to * 0.25)) : rawFrom;
    const comma = el.dataset.kcomma === "1";
    const prefix = el.dataset.kprefix ?? "";
    const suffix = el.dataset.ksuffix ?? "";

    let tween: gsap.core.Tween | null = null;
    const stopObs = onEnterOnce(
      el,
      () => {
        const proxy = { val: from };
        let lastText = "";
        const write = (val: number) => {
          const next = formatKineticValue(val, decimals, comma, prefix, suffix);
          if (next !== lastText) {
            lastText = next;
            el.textContent = next;
          }
        };
        tween = gsap.to(proxy, {
          val: to,
          duration: opts?.duration ?? 0.68,
          delay: Math.min(0.24, (opts?.stagger ?? 0.04) * idx),
          ease: "power3.out",
          onStart: () => write(from),
          onUpdate: () => write(proxy.val),
          onComplete: () => write(to),
        });
      },
      "0px 0px -5% 0px",
    );

    cleanups.push(() => {
      stopObs();
      tween?.kill();
    });
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
