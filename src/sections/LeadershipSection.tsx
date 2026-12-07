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

        gsap.fromTo(
          "[data-zc-img]",
          { scale: 1.1, yPercent: -5 },
          {
            scale: 1.0,
            yPercent: 5,
            ease: "none",
            force3D: true,
            scrollTrigger: { trigger: "#z-combinator", start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        gsap.from("[data-zc-speaker]", {
          y: 18,
          opacity: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-zc-speakers]", start: "top 88%", once: true },
        });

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
      className="relative starlight-chapter py-24 sm:py-32 overflow-hidden"
    >
      <div className="site-container flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <h2 id="leadership-heading" data-lead-heading className="section-heading text-[#0f0f0e]">
            leadership
          </h2>
          <span data-lead-rule className="section-rule bg-[#0f0f0e]/18" aria-hidden="true" />
        </div>

        {/* Flagship Z Combinator Spread */}
        <article
          id={Z_COMBINATOR.id}
          className="rounded-[32px] overflow-hidden border-2 border-[#0f0f0e] bg-white shadow-[0.45rem_0.45rem_0_#0f0f0e]"
        >
          {/* Vibrant purple architectural grid + parallax presentation stage */}
          <div
            data-glisse-backdrop=""
            className="zc-grid-surface grid grid-cols-1 lg:grid-cols-12 items-stretch"
          >
            <div className="lg:col-span-5 relative min-h-[16rem] lg:min-h-[24rem] overflow-hidden border-b-2 lg:border-b-0 lg:border-r-2 border-[#0f0f0e] bg-[#220858]">
              <img
                data-zc-img
                data-glisse-backdrop=""
                loading="lazy"
                decoding="async"
                src={Z_COMBINATOR.image}
                width={1024}
                height={512}
                alt={Z_COMBINATOR.imageAlt}
                className="size-full object-cover"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-7" data-theme="dark">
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
                  className="font-sans-display"
                >
                  {Z_COMBINATOR.displayUrl}
                </Button>
              </div>

              {/* Glisse Liquid Glass statement bending the purple architectural grid */}
              <Glass
                variant="regular"
                tint="rgba(94, 15, 234, 0.25)"
                style={{ borderRadius: 22, padding: "clamp(1.25rem, 2.2vw, 1.65rem)" }}
              >
                <p className="font-serif-body font-light text-[clamp(1.15rem,1.7vw,1.38rem)] leading-[1.46] text-white text-pretty">
                  {Z_COMBINATOR.lede}
                </p>
              </Glass>

              <ul className="flex flex-wrap gap-x-7 gap-y-2 pt-4 border-t border-white/25 font-serif-body text-[1rem] text-white/92">
                {Z_COMBINATOR.facts.map((fact, idx) => (
                  <li key={idx}>
                    <strong className="font-sans-display font-semibold tabular-nums-strict text-white">
                      {fact.strong}
                    </strong>{" "}
                    {fact.rest}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Crisp lower editorial band: 3 tracks + guest speakers */}
          <div className="p-6 sm:p-9 lg:p-10 bg-white text-[#0f0f0e] border-t-2 border-[#0f0f0e] flex flex-col gap-9">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 pt-6 border-t-2 border-[#5e0fea]">
              {Z_COMBINATOR.tracks.map((track, idx) => (
                <div
                  key={track.num}
                  className={`flex items-start gap-3.5 ${idx > 0 ? "md:pl-7 md:border-l md:border-[#0f0f0e]/12" : ""}`}
                >
                  <span
                    aria-hidden="true"
                    className="font-serif-display font-light text-[2.3rem] leading-[0.9] tabular-nums-strict text-[#5e0fea] shrink-0"
                  >
                    {track.num}
                  </span>
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <h4 className="font-sans-display font-semibold text-[1.08rem] leading-[1.25] tracking-[-0.015em] text-[#0f0f0e]">
                      {track.title}
                    </h4>
                    <p className="font-serif-body font-light text-[0.98rem] leading-[1.48] text-[#444340]">
                      {track.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div data-zc-speakers className="flex flex-col gap-4 pt-6 border-t border-[#0f0f0e]/14">
              <span className="font-sans-display text-[0.9375rem] font-semibold text-[#5e0fea]">
                guest speakers
              </span>
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {Z_COMBINATOR.speakers.map((sp) => (
                  <li
                    key={sp.name}
                    data-zc-speaker
                    className="flex flex-col gap-1 pl-3.5 border-l-2 border-[#5e0fea]/55"
                  >
                    <span className="font-sans-display font-semibold text-[1rem] text-[#0f0f0e] leading-[1.25]">
                      {sp.name}
                    </span>
                    <span className="font-serif-body font-light text-[0.9375rem] leading-[1.42] text-[#444340]">
                      {sp.role}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        {/* Secondary Leadership over kinetic background typography with Glisse Liquid Glass */}
        <div className="relative py-4">
          <div
            data-glisse-backdrop=""
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-[0.075] text-[#0f0f0e]"
          >
            <KineticMarquee
              words={["community", "teaching", "alphafold", "robotics", "mentoring"]}
              direction="right"
              speed={16}
            />
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {OTHER_LEADERSHIP.map((item) => (
              <Glass
                key={item.id}
                id={item.id}
                variant="regular"
                style={{ borderRadius: 26, padding: "clamp(1.5rem, 2.8vw, 2.2rem)" }}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1">
                  <h3 className="font-sans-display font-semibold text-[1.45rem] tracking-[-0.025em] leading-[1.18] text-[#0f0f0e]">
                    {item.title}
                  </h3>
                  <span className="font-serif-body text-[0.95rem] text-[#444340]">{item.meta}</span>
                </div>

                <ul className="flex flex-col gap-2.5 font-serif-body font-light text-[1.06rem] leading-[1.52] text-[#1c1c1a]">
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
