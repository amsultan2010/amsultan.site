import { useRef, useState } from "react";
import { Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticCopy } from "@/components/KineticNumber";
import { OTHER_LEADERSHIP, Z_COMBINATOR } from "@/data/portfolio";
import { animateKineticNumbers } from "@/lib/kinetic";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";

export function LeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const zcTracksRef = useRef<HTMLDivElement>(null);
  const [activeTrack, setActiveTrack] = useState(0);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 768px)",
        },
        (context) => {
          const { ok, desktop } = context.conditions ?? {};
          if (!ok) return;

          const heading = root.querySelector<HTMLElement>("[data-lead-heading]");
          const rule = root.querySelector<HTMLElement>("[data-lead-rule]");
          const zcCard = root.querySelector<HTMLElement>("[data-zc-card]");
          const zcGridBg = root.querySelector<HTMLElement>("[data-zc-grid-bg]");
          const zcImg = root.querySelector<HTMLElement>("[data-zc-img]");
          const ledgerRows = root.querySelectorAll<HTMLElement>("[data-lead-row]");
          const splits: SplitText[] = [];

          if (heading) {
            const s = SplitText.create(heading, { type: "words", mask: "words" });
            splits.push(s);
            gsap.from(s.words, {
              yPercent: 112,
              rotateX: -65,
              opacity: 0,
              duration: 0.68,
              stagger: 0.05,
              ease: "editorial",
              scrollTrigger: { trigger: heading, start: "top 90%", once: true },
            });
          }

          if (rule) {
            gsap.fromTo(
              rule,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: rule,
                  start: "top 92%",
                  end: "top 58%",
                  scrub: true,
                },
              },
            );
          }

          if (zcCard) {
            if (zcGridBg) {
              gsap.fromTo(
                zcGridBg,
                { y: -32 },
                {
                  y: 32,
                  ease: "none",
                  force3D: "auto",
                  scrollTrigger: {
                    trigger: zcCard,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }

            if (zcImg) {
              gsap.fromTo(
                zcImg,
                { scale: 1.14, yPercent: -6 },
                {
                  scale: 1.04,
                  yPercent: 6,
                  ease: "none",
                  force3D: "auto",
                  scrollTrigger: {
                    trigger: zcCard,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }
          }

          // Natural in-flow scroll auto-focus across tracks 1 -> 2 -> 3 (NO pinning, everything stays visible!)
          if (desktop && zcTracksRef.current) {
            let lastIdx = 0;
            ScrollTrigger.create({
              trigger: zcTracksRef.current,
              start: "top 82%",
              end: "bottom 26%",
              onUpdate: (self) => {
                const count = Z_COMBINATOR.tracks.length;
                const next = Math.min(count - 1, Math.floor(self.progress * count));
                if (next !== lastIdx) {
                  lastIdx = next;
                  setActiveTrack(next);
                }
              },
            });
          }

          if (ledgerRows.length) {
            gsap.from(ledgerRows, {
              y: 20,
              opacity: 0.72,
              duration: 0.56,
              stagger: 0.1,
              ease: "editorial",
              clearProps: "transform",
              scrollTrigger: { trigger: ledgerRows[0], start: "top 90%", once: true },
            });
          }

          animateKineticNumbers(root, { duration: 0.85, stagger: 0.08 });

          return () => splits.forEach((s) => s.revert());
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="leadership"
      data-chapter="leadership"
      data-theme="light"
      data-glisse-refraction="off"
      aria-labelledby="leadership-heading"
      className="relative starlight-chapter py-10 sm:py-16 overflow-x-clip"
    >
      <div className="site-container stage-3d flex flex-col gap-6 sm:gap-9">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="leadership-heading" data-lead-heading className="section-heading text-[#0f0f0e]">
            leadership
          </h2>
          <span data-lead-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        {/* Original Iconic Z Combinator Spread: Vibrant Purple Grid + Photo Top, Scroll-Focused 3 Tracks Bottom */}
        <article
          id={Z_COMBINATOR.id}
          data-zc-card
          className="rounded-[26px] overflow-hidden border border-[#0f0f0e] bg-[#f7f5ef] shadow-[0.42rem_0.42rem_0_#0f0f0e]"
        >
          <div className="relative overflow-hidden bg-[#5e0fea] grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              data-zc-grid-bg
              aria-hidden="true"
              className="zc-grid-surface pointer-events-none absolute -inset-y-12 inset-x-0 z-0"
            />

            <div className="lg:col-span-5 relative z-10 min-h-[12rem] sm:min-h-[18rem] lg:min-h-[24rem] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#0f0f0e] bg-[#220858]">
              <img
                data-zc-img
                loading="lazy"
                decoding="async"
                src={Z_COMBINATOR.image}
                width={1024}
                height={512}
                alt={Z_COMBINATOR.imageAlt}
                className="absolute inset-0 size-full object-cover object-[86%_24%]"
              />
            </div>

            <div
              className="relative z-10 lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-center gap-5 sm:gap-7"
              data-theme="dark"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  loading="lazy"
                  src={Z_COMBINATOR.icon}
                  alt=""
                  width={64}
                  height={64}
                  className="size-13 sm:size-15 rounded-[14px] bg-[#5e0fea] object-cover shrink-0 shadow-[0_8px_22px_rgba(0,0,0,0.3)]"
                />
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.04] tracking-[-0.03em] text-white">
                    <a
                      href={Z_COMBINATOR.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      translate="no"
                      className="group inline-flex items-center gap-2 underline underline-offset-4 decoration-white/75 hover:decoration-white rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>{Z_COMBINATOR.name}</span>
                      <ArrowUpRightIcon className="size-6 sm:size-7 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </h3>
                  <p className="font-serif-body type-body text-white/92 mt-0.5">
                    {Z_COMBINATOR.meta}
                  </p>
                </div>
              </div>

              {/* Tier-1 Live Glisse Liquid Glass lens bending the high-contrast purple grid */}
              <Glass
                variant="clear"
                data-glisse-refraction="on"
                style={
                  {
                    borderRadius: 20,
                    padding: "clamp(1.3rem, 2.4vw, 2rem)",
                    "--lg-glass-clear": "rgb(255 255 255 / 0.10)",
                    "--lg-blur": "0.5px",
                    "--lg-glass-bend": 2.6,
                    "--lg-glass-dispersion": 0.78,
                    "--lg-saturate": 1.9,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
              >
                <p className="font-serif-display font-light text-center text-[clamp(1.75rem,2.3vw,2.08rem)] leading-[1.3] text-white">
                  {Z_COMBINATOR.lede}
                </p>
              </Glass>
            </div>
          </div>

          {/* Crisp lower editorial band: scroll naturally steps 3D highlight across 1 -> 2 -> 3 */}
          <div
            ref={zcTracksRef}
            className="p-5 sm:p-8 lg:p-9 bg-[#f7f5ef] text-[#0f0f0e] border-t border-[#0f0f0e]/20 flex flex-col gap-4 sm:gap-5"
          >
            <p className="font-sans-display font-semibold type-sub tracking-[-0.02em] text-[#0f0f0e]">
              {Z_COMBINATOR.tracksIntro}
            </p>

            <div className="stage-3d grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
              {Z_COMBINATOR.tracks.map((track, idx) => {
                const isActive = idx === activeTrack;
                const offset = idx - activeTrack;
                const tf = isActive
                  ? "translate3d(0, -4px, 24px) rotateY(0deg) scale(1.02)"
                  : `translate3d(0, 2px, -16px) rotateY(${offset > 0 ? -7 : 7}deg) scale(0.98)`;

                return (
                  <div
                    key={track.num}
                    onMouseEnter={() => setActiveTrack(idx)}
                    style={{
                      transform: tf,
                      transition:
                        "transform 360ms var(--ease-out), background-color 220ms var(--ease-out), box-shadow 260ms var(--ease-out)",
                    }}
                    className={`plane-3d rounded-[16px] p-4 sm:p-5 flex items-start gap-3.5 ${
                      isActive
                        ? "bg-white shadow-[0_14px_34px_rgba(94,15,234,0.12)]"
                        : "bg-transparent"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`font-serif-display font-light text-[2rem] sm:text-[2.6rem] leading-[0.86] tabular-nums-strict shrink-0 transition-colors duration-200 ${
                        isActive ? "text-[#5e0fea]" : "text-[#0f0f0e]/45"
                      }`}
                    >
                      {track.num}
                    </span>
                    <div className="flex flex-col gap-1 min-w-0">
                      <h4 className="font-sans-display font-semibold type-sub tracking-[-0.02em] text-[#0f0f0e]">
                        {track.title}
                      </h4>
                      <p className="font-serif-body type-body text-[#4a4843]">
                        {track.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        {/* Secondary Leadership: Open Hairline Editorial Ledger */}
        <div className="flex flex-col divide-y divide-[#0f0f0e]/16 border-t border-b border-[#0f0f0e]/16">
          {OTHER_LEADERSHIP.map((item) => (
            <article
              key={item.id}
              id={item.id}
              data-lead-row
              className="group py-5 sm:py-7 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-start transition-transform duration-200 hover:translate-x-1"
            >
              <div className="lg:col-span-5 flex flex-col gap-0.5">
                <h3 className="font-sans-display font-semibold text-[clamp(1.75rem,2.4vw,2.1rem)] leading-[1.1] tracking-[-0.03em] text-[#0f0f0e]">
                  {item.title}
                </h3>
                <span className="font-serif-body type-sm text-[#4a4843]">
                  {item.meta}
                </span>
              </div>

              <ul className="lg:col-span-7 flex flex-col gap-2 font-serif-body type-body text-[#0f0f0e]">
                {item.points.map((pt, idx) => (
                  <li key={idx} className="flex items-baseline gap-3">
                    <span
                      className="size-1.5 rounded-full bg-[#0f0f0e] shrink-0 translate-y-[-2px]"
                      aria-hidden="true"
                    />
                    <span>
                      <KineticCopy
                        text={pt}
                        numberClassName="font-sans-display font-semibold text-[#0f0f0e]"
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
