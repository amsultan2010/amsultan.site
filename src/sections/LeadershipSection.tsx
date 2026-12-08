import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Button, Glass } from "glisse";
import { ArrowUpRightIcon } from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { OTHER_LEADERSHIP, Z_COMBINATOR } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function LeadershipSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = sectionRef.current?.querySelector<HTMLElement>("[data-lead-heading]");
        const rule = sectionRef.current?.querySelector<HTMLElement>("[data-lead-rule]");
        let split: SplitText | null = null;

        if (heading) {
          split = new SplitText(heading, { type: "words", mask: "words" });
          gsap.from(split.words, {
            yPercent: 108,
            opacity: 0,
            duration: 0.58,
            stagger: 0.05,
            ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 90%", once: true },
          });
        }
        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.7,
              ease: "power3.out",
              scrollTrigger: { trigger: rule, start: "top 90%", once: true },
            },
          );
        }

        return () => split?.revert();
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="leadership"
      data-chapter="leadership"
      data-theme="light"
      aria-labelledby="leadership-heading"
      className="relative starlight-chapter py-12 sm:py-28 overflow-hidden"
    >
      <div className="site-container flex flex-col gap-6 sm:gap-10">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="leadership-heading" data-lead-heading className="section-heading text-[#0f0f0e]">
            leadership
          </h2>
          <span data-lead-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        {/* Flagship Z Combinator Spread */}
        <article
          id={Z_COMBINATOR.id}
          className="rounded-[26px] overflow-hidden border-2 border-[#0f0f0e] bg-white shadow-[0.45rem_0.45rem_0_#0f0f0e]"
        >
          {/* Vibrant purple architectural grid + edge-to-edge presentation photo */}
          <div
            className="zc-grid-surface grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-5 relative min-h-[11.5rem] sm:min-h-[18rem] lg:min-h-[25rem] overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-[#0f0f0e] bg-[#220858]">
              <img
                data-zc-img
                decoding="async"
                src={Z_COMBINATOR.image}
                width={1024}
                height={512}
                alt={Z_COMBINATOR.imageAlt}
                className="absolute inset-0 size-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 p-4 sm:p-9 lg:p-10 flex flex-col justify-between gap-4 sm:gap-7" data-theme="dark">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={Z_COMBINATOR.icon}
                    alt=""
                    width={64}
                    height={64}
                    className="size-12 sm:size-14 rounded-[14px] border-2 border-white/85 bg-[#5e0fea] object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-sans-display font-semibold text-[clamp(1.85rem,3.2vw,2.6rem)] leading-[1.06] tracking-[-0.03em] text-white">
                      <a
                        href={Z_COMBINATOR.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline underline-offset-4"
                      >
                        {Z_COMBINATOR.name}
                      </a>
                    </h3>
                    <p className="font-serif-body text-[0.95rem] text-white/88 mt-0.5">{Z_COMBINATOR.meta}</p>
                  </div>
                </div>

                <Button
                  variant="glass"
                  size="lg"
                  icon={<ArrowUpRightIcon />}
                  onClick={() => window.open(Z_COMBINATOR.href, "_blank", "noopener,noreferrer")}
                  aria-label="visit zcombinator.club"
                  style={
                    {
                      "--lg-field-glass": "rgb(255 255 255 / 0.10)",
                      "--lg-field-glass-active": "rgb(255 255 255 / 0.22)",
                      "--lg-blur": "1px",
                      "--lg-glass-bend": 1.75,
                      "--lg-glass-dispersion": 0,
                      "--lg-rim-shine": 1,
                    } as React.CSSProperties
                  }
                  className="font-sans-display"
                >
                  {Z_COMBINATOR.displayUrl}
                </Button>
              </div>

              <Glass
                variant="clear"
                style={
                  {
                    borderRadius: 20,
                    padding: "clamp(1.25rem, 2.2vw, 1.65rem)",
                    "--lg-glass-clear": "rgb(255 255 255 / 0.07)",
                    "--lg-blur": "0.5px",
                    "--lg-glass-bend": 1.8,
                    "--lg-glass-dispersion": 0,
                    "--lg-saturate": 1.8,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
              >
                <p className="font-serif-body font-light text-[clamp(1.15rem,1.7vw,1.38rem)] leading-[1.46] text-white text-pretty">
                  {Z_COMBINATOR.lede}
                </p>
              </Glass>

              <ul className="flex flex-wrap gap-2 sm:gap-x-7 sm:gap-y-2 pt-3 sm:pt-4 border-t border-white/25 font-serif-body text-[0.82rem] sm:text-[1rem] text-white/92">
                {Z_COMBINATOR.facts.map((fact, idx) => (
                  <li
                    key={idx}
                    className="rounded-full bg-white/14 border border-white/20 px-2.5 py-1 sm:rounded-none sm:bg-transparent sm:border-0 sm:p-0"
                  >
                    <strong className="font-sans-display font-semibold tabular-nums-strict text-white">
                      {fact.strong}
                    </strong>{" "}
                    {fact.rest}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Crisp lower editorial band: 3 swipeable track cards on mobile / 3-column spread on desktop */}
          <div className="p-4 sm:p-9 lg:p-10 bg-white text-[#0f0f0e] border-t-2 border-[#0f0f0e]">
            <div className="md:hidden flex items-baseline justify-between mb-2.5">
              <span className="font-sans-display text-[0.8rem] font-semibold text-[#0f0f0e]/60">3 incubator tracks</span>
              <span className="font-sans-display text-[0.75rem] font-medium text-[#5e0fea]">swipe →</span>
            </div>
            <div className="flex md:grid md:grid-cols-3 overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-2.5 md:gap-6 lg:gap-8 no-scrollbar">
              {Z_COMBINATOR.tracks.map((track, idx) => (
                <div
                  key={track.num}
                  className={`w-[74vw] max-w-[18.5rem] md:w-auto md:max-w-none shrink-0 snap-center rounded-[18px] bg-[#f6f4ee] border border-[#0f0f0e]/10 p-3.5 md:rounded-none md:bg-transparent md:border-0 md:p-0 flex items-start gap-3 sm:gap-3.5 ${idx > 0 ? "md:pl-7 md:border-l md:border-[#0f0f0e]/12" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className="font-serif-display font-light text-[1.9rem] sm:text-[2.3rem] leading-[0.9] tabular-nums-strict text-[#5e0fea] shrink-0"
                  >
                    {track.num}
                  </span>
                  <div className="flex flex-col gap-1 sm:gap-1.5 min-w-0">
                    <h4 className="font-sans-display font-semibold text-[0.98rem] sm:text-[1.08rem] leading-[1.25] tracking-[-0.015em] text-[#0f0f0e]">
                      {track.title}
                    </h4>
                    <p className="font-serif-body font-light text-[0.86rem] sm:text-[0.98rem] leading-[1.45] sm:leading-[1.48] text-[#444340]">
                      {track.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Secondary Leadership: swipeable peek deck on mobile / 2-col spread on desktop */}
        <div className="relative py-2 sm:py-4">
          <div
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-[0.105] text-[#0f0f0e]"
          >
            <KineticMarquee
              words={["community", "teaching", "alphafold", "robotics", "mentoring"]}
              direction="right"
              speed={16}
            />
          </div>

          <div className="md:hidden relative z-10 flex items-baseline justify-between mb-2">
            <span className="font-sans-display text-[0.84rem] font-semibold text-[#0f0f0e]/65">more leadership</span>
            <span className="font-sans-display text-[0.75rem] text-[#0f0f0e]/50">swipe →</span>
          </div>

          <div
            data-glisse-refraction="off"
            className="relative z-10 flex md:grid md:grid-cols-2 overflow-x-auto md:overflow-visible snap-x snap-mandatory gap-3 md:gap-6 lg:gap-8 no-scrollbar pb-1 md:pb-0"
          >
            {OTHER_LEADERSHIP.map((item) => (
              <Glass
                key={item.id}
                id={item.id}
                variant="clear"
                style={
                  {
                    borderRadius: 24,
                    "--lg-glass-clear": "rgb(255 255 255 / 0.09)",
                    "--lg-blur": "1px",
                    "--lg-saturate": 1.8,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
                className="w-[82vw] md:w-auto shrink-0 snap-center p-4 sm:p-8 flex flex-col gap-2.5 sm:gap-4"
              >
                <div className="flex flex-col gap-0.5 sm:gap-1">
                  <h3 className="font-sans-display font-semibold text-[1.15rem] sm:text-[1.45rem] tracking-[-0.025em] leading-[1.18] text-[#0f0f0e]">
                    {item.title}
                  </h3>
                  <span className="font-serif-body text-[0.82rem] sm:text-[0.95rem] text-[#444340]">{item.meta}</span>
                </div>

                <ul className="flex flex-col gap-1.5 sm:gap-2.5 font-serif-body font-light text-[0.9rem] sm:text-[1.06rem] leading-[1.45] sm:leading-[1.52] text-[#0f0f0e]">
                  {item.points.map((pt, idx) => (
                    <li key={idx} className="flex items-baseline gap-2.5">
                      <span className="size-1.5 rounded-full bg-[#0f0f0e]/55 shrink-0 translate-y-[-2px]" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </Glass>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
