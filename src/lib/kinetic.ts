import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";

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
 * Animates every `[data-knum]` span inside `root` from `data-kfrom` (default 0)
 * to `data-kto` using direct `textContent` writes — zero React re-renders,
 * zero layout shift when paired with `tabular-nums`.
 */
export function animateKineticNumbers(
  root: ParentNode,
  opts?: {
    trigger?: Element | string;
    start?: string;
    containerAnimation?: gsap.core.Animation;
    duration?: number;
    stagger?: number;
  },
) {
  const nodes = [...root.querySelectorAll<HTMLElement>("[data-knum]")];
  if (!nodes.length) return;

  nodes.forEach((el, idx) => {
    const to = Number(el.dataset.kto);
    if (!Number.isFinite(to)) return;
    const decimals = Number(el.dataset.kdec ?? "0");
    const rawFrom = Number(el.dataset.kfrom ?? "0");
    const from = rawFrom === 0 && to >= 10 && decimals === 0 ? Math.max(1, Math.round(to * 0.25)) : rawFrom;
    const comma = el.dataset.kcomma === "1";
    const prefix = el.dataset.kprefix ?? "";
    const suffix = el.dataset.ksuffix ?? "";
    const proxy = { val: from };

    const st: ScrollTrigger.Vars = {
      trigger: opts?.trigger ?? el,
      start: opts?.start ?? "top 95%",
      once: true,
      ...(opts?.containerAnimation ? { containerAnimation: opts.containerAnimation } : {}),
    };

    let lastText = "";
    const write = (val: number) => {
      const next = formatKineticValue(val, decimals, comma, prefix, suffix);
      if (next !== lastText) {
        lastText = next;
        el.textContent = next;
      }
    };

    gsap.to(proxy, {
      val: to,
      duration: opts?.duration ?? 0.72,
      delay: (opts?.stagger ?? 0.04) * idx,
      ease: "power3.out",
      scrollTrigger: st,
      onStart: () => write(from),
      onUpdate: () => write(proxy.val),
      onComplete: () => write(to),
    });
  });
}
