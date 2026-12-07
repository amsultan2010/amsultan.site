import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Glass, Progress, SegmentedControl } from "glisse";
import { KineticMarquee } from "@/components/KineticMarquee";
import { AP_EXAMS, CERTIFICATIONS, HONOURS, SAT_RECORD } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

type RecordTab = "all" | "academics" | "honours" | "certs";

const RECORD_ITEMS = [
  { value: "all", label: "all" },
  { value: "academics", label: "ap & ib" },
  { value: "honours", label: "honours" },
  { value: "certs", label: "ml & certs" },
];

export function RecordSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const satNumRef = useRef<HTMLSpanElement>(null);
  const rwNumRef = useRef<HTMLSpanElement>(null);
  const mathNumRef = useRef<HTMLSpanElement>(null);
  const [tab, setTab] = useState<RecordTab>("all");
  const [rwBar, setRwBar] = useState(SAT_RECORD.readingWriting);
  const [mathBar, setMathBar] = useState(SAT_RECORD.math);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = sectionRef.current?.querySelector<HTMLElement>("[data-record-heading]");
        const rule = sectionRef.current?.querySelector<HTMLElement>("[data-record-rule]");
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

        // Kinetic SAT 1590 counter + Glisse Progress bars
        const counters = { total: 1200, rw: 580, math: 580 };
        gsap.to(counters, {
          total: SAT_RECORD.total,
          rw: SAT_RECORD.readingWriting,
          math: SAT_RECORD.math,
          duration: 1.25,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "#sat-score",
            start: "top 82%",
            once: true,
            onEnter: () => {
              setRwBar(580);
              setMathBar(580);
            },
          },
          onUpdate: () => {
            const t = Math.round(counters.total);
            const r = Math.round(counters.rw);
            const m = Math.round(counters.math);
            if (satNumRef.current) satNumRef.current.textContent = t.toString();
            if (rwNumRef.current) rwNumRef.current.textContent = r.toString();
            if (mathNumRef.current) mathNumRef.current.textContent = m.toString();
            setRwBar(r);
            setMathBar(m);
          },
        });

        return () => split?.revert();
      });
    },
    { scope: sectionRef },
  );

  const showAcademics = tab === "all" || tab === "academics";
  const showHonours = tab === "all" || tab === "honours";
  const showCerts = tab === "all" || tab === "certs";

  return (
    <section
      ref={sectionRef}
      id="record"
      data-chapter="record"
      data-theme="dark"
      aria-labelledby="record-heading"
      className="relative sat-grid-surface text-[#efece4] rounded-[36px] sm:rounded-[48px] mx-2 sm:mx-4 py-24 sm:py-32 overflow-hidden"
    >
      {/* Monumental kinetic SAT backdrop marked for Glisse refraction */}
      <div
        data-glisse-backdrop=""
        className="pointer-events-none absolute inset-x-0 top-24 sm:top-28 flex flex-col gap-3 opacity-[0.11] text-[#efece4]"
      >
        <KineticMarquee words={["1590", "sat", "800 reading & writing", "790 math"]} direction="left" speed={20} />
        <KineticMarquee words={["ib diploma", "ap 5", "ml engineering", "ais-r"]} direction="right" speed={17} />
      </div>

      <div className="site-container flex flex-col gap-10 sm:gap-12">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="record-heading" data-record-heading className="section-heading text-[#efece4]">
              record
            </h2>

            <SegmentedControl
              aria-label="filter academic record"
              value={tab}
              onValueChange={(v) => setTab(v as RecordTab)}
              items={RECORD_ITEMS}
              size="md"
            />
          </div>
          <span data-record-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        {/* HEADLINE CENTERPIECE: 1590 SAT Glisse Liquid Glass Optical Stage */}
        <article id="sat-score" className="relative">
          <Glass
            variant="regular"
            style={{ borderRadius: 32, padding: "clamp(1.75rem, 3.6vw, 3rem)" }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
              {/* Left: College Board SAT logo + monumental 1590 readout */}
              <div className="lg:col-span-6 flex flex-col gap-6">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center rounded-[14px] bg-white px-4 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
                    <img
                      src={SAT_RECORD.logo}
                      alt={SAT_RECORD.logoAlt}
                      width={132}
                      height={54}
                      className="h-9 sm:h-11 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-col">
                    <h3 className="font-sans-display font-semibold text-[1.25rem] sm:text-[1.45rem] tracking-[-0.025em] text-[#efece4] leading-tight">
                      sat composite score
                    </h3>
                    <span className="font-serif-body text-[0.95rem] text-[#efece4]/74">
                      college board · {SAT_RECORD.percentile}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline gap-3 sm:gap-4">
                  <span
                    ref={satNumRef}
                    className="font-sans-display font-semibold tabular-nums-strict text-[clamp(4.8rem,12vw,9.5rem)] leading-[0.86] tracking-[-0.055em] text-white"
                  >
                    {SAT_RECORD.total}
                  </span>
                  <span className="font-serif-display font-light tabular-nums-strict text-[clamp(1.6rem,3.4vw,2.75rem)] text-[#efece4]/55">
                    / {SAT_RECORD.maxTotal}
                  </span>
                </div>
              </div>

              {/* Right: Section Breakdown (800 Reading & Writing · 790 Math) with Glisse Progress */}
              <div className="lg:col-span-6 flex flex-col gap-7 lg:pl-8 lg:border-l lg:border-white/14">
                <div className="flex flex-col gap-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-sans-display font-medium text-[1.08rem] sm:text-[1.2rem] text-[#efece4]">
                      reading &amp; writing
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums-strict">
                      <span
                        ref={rwNumRef}
                        className="font-sans-display font-semibold text-[1.8rem] sm:text-[2.2rem] leading-none text-white"
                      >
                        {SAT_RECORD.readingWriting}
                      </span>
                      <span className="font-serif-body text-[0.95rem] text-[#efece4]/60">/ 800</span>
                    </div>
                  </div>
                  <Progress aria-label="sat reading and writing score 800 out of 800" value={rwBar} max={800} />
                  <span className="font-serif-body text-[0.9375rem] text-[#efece4]/74">
                    perfect section score
                  </span>
                </div>

                <div className="flex flex-col gap-3" style={{ "--lg-fill": "#c6de41" } as React.CSSProperties}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-sans-display font-medium text-[1.08rem] sm:text-[1.2rem] text-[#efece4]">
                      math
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums-strict">
                      <span
                        ref={mathNumRef}
                        className="font-sans-display font-semibold text-[1.8rem] sm:text-[2.2rem] leading-none text-white"
                      >
                        {SAT_RECORD.math}
                      </span>
                      <span className="font-serif-body text-[0.95rem] text-[#efece4]/60">/ 800</span>
                    </div>
                  </div>
                  <Progress aria-label="sat math score 790 out of 800" value={mathBar} max={800} />
                  <span className="font-serif-body text-[0.9375rem] text-[#efece4]/74">
                    one question off a perfect 1600
                  </span>
                </div>
              </div>
            </div>
          </Glass>
        </article>

        {/* Filtered Folio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {showAcademics && (
            <div className={`${tab === "academics" ? "lg:col-span-12" : "lg:col-span-6"} flex flex-col gap-6`}>
              <Glass
                variant="regular"
                style={{ borderRadius: 28, padding: "clamp(1.5rem, 2.8vw, 2.2rem)" }}
                className="flex flex-col gap-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-sans-display font-semibold text-[1.4rem] tracking-[-0.025em] text-white leading-tight">
                      four self-studied ap exams
                    </h3>
                    <span className="font-serif-body text-[0.9375rem] text-[#efece4]/70">
                      college board · independent study
                    </span>
                  </div>
                  <img
                    src="/images/logosicons/ap.png"
                    alt=""
                    width={52}
                    height={52}
                    className="size-11 sm:size-12 rounded-[10px] bg-white p-1.5 object-contain shrink-0"
                  />
                </div>

                <dl className="flex flex-col divide-y divide-white/12">
                  {AP_EXAMS.map((exam) => (
                    <div key={exam.name} className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0">
                      <dt className="font-serif-body font-light text-[1.08rem] text-[#efece4]/92">{exam.name}</dt>
                      <dd className="font-sans-display font-semibold text-[1.35rem] tabular-nums-strict text-white">
                        {exam.score}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Glass>

              <Glass
                id="ib"
                variant="regular"
                style={{ borderRadius: 28, padding: "clamp(1.5rem, 2.8vw, 2.2rem)" }}
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-sans-display font-semibold text-[1.4rem] tracking-[-0.025em] text-white leading-tight">
                      full ib diploma
                    </h3>
                    <span className="font-serif-body text-[0.9375rem] text-[#efece4]/70">
                      ais-r · class of 2028
                    </span>
                  </div>
                  <img
                    src="/images/logosicons/ib.png"
                    alt=""
                    width={52}
                    height={52}
                    className="size-11 sm:size-12 rounded-[10px] bg-white p-1.5 object-contain shrink-0"
                  />
                </div>
                <p className="font-serif-body font-light text-[1.06rem] leading-[1.55] text-[#efece4]/86">
                  enrolled in the full international baccalaureate diploma programme at the american international school riyadh.
                </p>
              </Glass>
            </div>
          )}

          {showHonours && (
            <div className={tab === "honours" ? "lg:col-span-12" : "lg:col-span-6"}>
              <Glass
                variant="regular"
                style={{ borderRadius: 28, padding: "clamp(1.5rem, 2.8vw, 2.2rem)", height: "100%" }}
                className="flex flex-col justify-between divide-y divide-white/12"
              >
                {HONOURS.map((h) => (
                  <article key={h.id} id={h.id} className="py-5 first:pt-0 last:pb-0 flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-sans-display font-semibold text-[1.3rem] tracking-[-0.02em] text-white leading-snug">
                        {h.title}
                      </h3>
                      <span className="font-sans-display text-[0.875rem] text-[#efece4]/68">{h.note}</span>
                    </div>
                    <p className="font-serif-body font-light text-[1.05rem] leading-[1.52] text-[#efece4]/84">
                      {h.desc}
                    </p>
                  </article>
                ))}
              </Glass>
            </div>
          )}

          {showCerts && (
            <div className="lg:col-span-12">
              <Glass
                id="datacamp"
                variant="regular"
                style={{ borderRadius: 28, padding: "clamp(1.5rem, 3vw, 2.4rem)" }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-sans-display font-semibold text-[1.4rem] tracking-[-0.025em] text-white leading-tight">
                          associate ai engineer for data scientists
                        </h3>
                        <span className="font-serif-body text-[0.9375rem] text-[#efece4]/70">
                          datacamp · in progress, 2026
                        </span>
                      </div>
                      <img
                        src="/images/logosicons/datacamp.png"
                        alt=""
                        width={52}
                        height={52}
                        className="size-11 sm:size-12 rounded-[10px] bg-white p-1.5 object-contain shrink-0"
                      />
                    </div>
                    <p className="font-serif-body font-light text-[1.06rem] leading-[1.55] text-[#efece4]/84">
                      hands-on ml engineering track covering llms, embeddings, evaluation, and production ai workflows.
                    </p>
                  </div>

                  <div className="lg:col-span-7 lg:pl-8 lg:border-l lg:border-white/14 flex flex-col gap-3">
                    <span className="font-sans-display text-[0.9375rem] font-semibold text-[#efece4]/70">
                      certifications · 2026
                    </span>
                    <ul className="flex flex-col divide-y divide-white/12">
                      {CERTIFICATIONS.map((c) => (
                        <li
                          key={`${c.org}-${c.name}`}
                          className="py-3 first:pt-1 last:pb-0 flex flex-wrap items-baseline justify-between gap-2"
                        >
                          <span className="font-sans-display font-semibold text-[1rem] text-white">{c.org}</span>
                          <span className="font-serif-body font-light text-[1.02rem] text-[#efece4]/85">{c.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Glass>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
