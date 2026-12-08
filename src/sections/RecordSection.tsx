import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Glass, Progress, SegmentedControl } from "glisse";
import { BgField } from "@/components/BgField";
import { KineticMarquee } from "@/components/KineticMarquee";
import { AP_EXAMS, CERTIFICATIONS, HONOURS, PYTORCH_RECORD, SAT_RECORD } from "@/data/portfolio";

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

        const counters = { total: 1200, rw: 580, math: 580 };
        gsap.to(counters, {
          total: SAT_RECORD.total,
          rw: SAT_RECORD.readingWriting,
          math: SAT_RECORD.math,
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: {
            trigger: "#sat-score",
            start: "top 84%",
            once: true,
            onEnter: () => {
              setRwBar(SAT_RECORD.readingWriting);
              setMathBar(SAT_RECORD.math);
            },
          },
          onUpdate: () => {
            if (satNumRef.current) satNumRef.current.textContent = Math.round(counters.total).toString();
            if (rwNumRef.current) rwNumRef.current.textContent = Math.round(counters.rw).toString();
            if (mathNumRef.current) mathNumRef.current.textContent = Math.round(counters.math).toString();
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
      className="relative obsidian-chapter text-[#efece4] rounded-[26px] mx-2 sm:mx-4 py-12 sm:py-28 overflow-hidden"
    >
      {/* White waves & geometric shapes flowing across the dark Record chapter */}
      <BgField theme="dark" local />

      <div
        className="pointer-events-none absolute inset-x-0 top-24 sm:top-28 flex flex-col gap-3 opacity-[0.11] text-[#efece4] z-[1]"
      >
        <KineticMarquee words={["academics", "honours", "pytorch", "ib diploma", "ap 5"]} direction="left" speed={18} />
      </div>

      <div className="site-container flex flex-col gap-6 sm:gap-11">
        <div className="flex flex-col gap-3 sm:gap-4">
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
              style={
                {
                  "--lg-field-glass": "rgb(255 255 255 / 0.08)",
                  "--lg-segment-thumb": "rgb(255 255 255 / 0.16)",
                  "--lg-segment-label": "#ffffff",
                  "--lg-blur": "1.5px",
                  "--lg-glass-bend": 1.75,
                  "--lg-glass-dispersion": 0,
                  "--lg-rim-shine": 1,
                } as React.CSSProperties
              }
            />
          </div>
          <span data-record-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        {/* Refined SAT 1590 Monochrome Clear Liquid Glass Showcase */}
        <article id="sat-score" data-glisse-refraction="off" className="relative">
          <Glass
            variant="clear"
            style={{
              borderRadius: 26,
              padding: "clamp(1.1rem, 3vw, 2.5rem)",
              "--lg-glass-clear": "rgb(255 255 255 / 0.045)",
              "--lg-blur": "1px",
              "--lg-saturate": 1.85,
              "--lg-rim-shine": 1,
            } as React.CSSProperties}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4 sm:gap-7 lg:gap-10">
              <div className="lg:col-span-6 flex flex-row lg:flex-col items-center lg:items-start justify-between gap-3 sm:gap-5">
                <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
                  <div className="inline-flex items-center rounded-[10px] sm:rounded-[12px] bg-white px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-[0_8px_24px_rgba(0,0,0,0.35)] shrink-0">
                    <img
                      src={SAT_RECORD.logo}
                      alt={SAT_RECORD.logoAlt}
                      width={120}
                      height={48}
                      className="h-6 sm:h-9 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-sans-display font-semibold text-[0.95rem] sm:text-[1.35rem] tracking-[-0.025em] text-[#efece4] leading-tight">
                      sat score
                    </h3>
                    <span className="font-serif-body text-[0.78rem] sm:text-[0.9375rem] text-[#efece4]/72 truncate">
                      {SAT_RECORD.percentile}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline gap-1.5 sm:gap-3 shrink-0">
                  <span
                    ref={satNumRef}
                    style={{ contain: "layout style" }}
                    className="font-sans-display font-semibold tabular-nums-strict text-[clamp(2.45rem,8.2vw,5.8rem)] leading-[0.9] tracking-[-0.05em] text-white"
                  >
                    {SAT_RECORD.total}
                  </span>
                  <span className="font-serif-display font-light tabular-nums-strict text-[clamp(0.95rem,2.6vw,2.1rem)] text-[#efece4]/55">
                    / {SAT_RECORD.maxTotal}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-6 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/12 lg:pl-8 lg:border-l lg:border-white/14">
                <div className="flex flex-col gap-1.5 sm:gap-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-sans-display font-medium text-[0.78rem] sm:text-[1.15rem] text-[#efece4] truncate">
                      reading &amp; writing
                    </span>
                    <div className="flex items-baseline gap-1 tabular-nums-strict shrink-0">
                      <span
                        ref={rwNumRef}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold text-[1.15rem] sm:text-[1.85rem] leading-none text-white"
                      >
                        {SAT_RECORD.readingWriting}
                      </span>
                      <span className="hidden sm:inline font-serif-body text-[0.9375rem] text-[#efece4]/60">/ 800</span>
                    </div>
                  </div>
                  <Progress aria-label="sat reading and writing score 800 out of 800" value={rwBar} max={800} />
                </div>

                <div className="flex flex-col gap-1.5 sm:gap-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-sans-display font-medium text-[0.78rem] sm:text-[1.15rem] text-[#efece4]">
                      math
                    </span>
                    <div className="flex items-baseline gap-1 tabular-nums-strict shrink-0">
                      <span
                        ref={mathNumRef}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold text-[1.15rem] sm:text-[1.85rem] leading-none text-white"
                      >
                        {SAT_RECORD.math}
                      </span>
                      <span className="hidden sm:inline font-serif-body text-[0.9375rem] text-[#efece4]/60">/ 800</span>
                    </div>
                  </div>
                  <Progress aria-label="sat math score 790 out of 800" value={mathBar} max={800} />
                </div>
              </div>
            </div>
          </Glass>
        </article>

        {/* Filtered Folio Grid — 2-col Bento + Horizontal Swipeable Honours on Mobile; Editorial Folio on Desktop */}
        <div data-glisse-refraction="off" className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 lg:gap-8">
          {showAcademics && (
            <div className={`${tab === "academics" ? "lg:col-span-12" : "lg:col-span-6"} grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-6 items-stretch`}>
              <Glass
                variant="clear"
                style={
                  {
                    borderRadius: 22,
                    "--lg-glass-clear": "rgb(255 255 255 / 0.045)",
                    "--lg-blur": "1px",
                    "--lg-saturate": 1.85,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
                className="flex flex-col justify-between gap-3 sm:gap-6 p-3.5 sm:p-7"
              >
                <div className="flex items-start justify-between gap-2 sm:gap-4">
                  <div className="min-w-0">
                    <h3 className="font-sans-display font-semibold text-[0.96rem] sm:text-[1.4rem] tracking-[-0.025em] text-white leading-tight">
                      four ap exams
                    </h3>
                    <span className="font-serif-body text-[0.74rem] sm:text-[0.9375rem] text-[#efece4]/72 block mt-0.5">
                      self-studied
                    </span>
                  </div>
                  <img
                    src="/images/logosicons/ap.png"
                    alt=""
                    width={52}
                    height={52}
                    className="size-8 sm:size-12 rounded-[8px] sm:rounded-[10px] bg-white p-1 sm:p-1.5 object-contain shrink-0"
                  />
                </div>

                <dl className="flex flex-col divide-y divide-white/12">
                  {AP_EXAMS.map((exam) => (
                    <div key={exam.name} className="flex items-center justify-between gap-2 py-1.5 sm:py-3 first:pt-0 last:pb-0">
                      <dt className="font-serif-body font-light text-[0.78rem] sm:text-[1.08rem] leading-snug text-[#efece4]/92 truncate">
                        {exam.name.replace(/^ap /, "")}
                      </dt>
                      <dd className="font-sans-display font-semibold text-[0.95rem] sm:text-[1.35rem] tabular-nums-strict text-white shrink-0">
                        {exam.score}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Glass>

              <Glass
                id="ib"
                variant="clear"
                style={
                  {
                    borderRadius: 22,
                    "--lg-glass-clear": "rgb(255 255 255 / 0.045)",
                    "--lg-blur": "1px",
                    "--lg-saturate": 1.85,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
                className="flex flex-col justify-between gap-3 p-3.5 sm:p-7"
              >
                <div className="flex items-start justify-between gap-2 sm:gap-4">
                  <div className="min-w-0">
                    <h3 className="font-sans-display font-semibold text-[0.96rem] sm:text-[1.4rem] tracking-[-0.025em] text-white leading-tight">
                      full ib diploma
                    </h3>
                    <span className="font-serif-body text-[0.74rem] sm:text-[0.9375rem] text-[#efece4]/72 block mt-0.5">
                      ais-r · &apos;28
                    </span>
                  </div>
                  <img
                    src="/images/logosicons/ib.png"
                    alt=""
                    width={52}
                    height={52}
                    className="size-8 sm:size-12 rounded-[8px] sm:rounded-[10px] bg-white p-1 sm:p-1.5 object-contain shrink-0"
                  />
                </div>
                <p className="font-serif-body font-light text-[0.8rem] sm:text-[1.06rem] leading-[1.45] sm:leading-[1.55] text-[#efece4]/86">
                  enrolled in the full international baccalaureate diploma programme at the american international school riyadh.
                </p>
              </Glass>
            </div>
          )}

          {showHonours && (
            <div className={tab === "honours" ? "lg:col-span-12" : "lg:col-span-6"}>
              {/* Mobile horizontal swipeable honours deck */}
              <div className="lg:hidden flex flex-col gap-2">
                <div className="flex items-baseline justify-between px-0.5">
                  <span className="font-sans-display text-[0.84rem] font-semibold text-[#efece4]/75">honours</span>
                  <span className="font-sans-display text-[0.75rem] text-[#efece4]/50">swipe →</span>
                </div>
                <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 no-scrollbar pb-1">
                  {HONOURS.map((h, i) => (
                    <Glass
                      key={h.id}
                      variant="clear"
                      style={
                        {
                          borderRadius: 22,
                          "--lg-glass-clear": "rgb(255 255 255 / 0.045)",
                          "--lg-blur": "1px",
                          "--lg-saturate": 1.85,
                          "--lg-rim-shine": 1,
                        } as React.CSSProperties
                      }
                      className="w-[74vw] max-w-[19rem] shrink-0 snap-center p-4 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif-display text-[1.1rem] text-[#efece4]/45 tabular-nums-strict">
                          0{i + 1}
                        </span>
                        <span className="rounded-full bg-white/10 border border-white/14 px-2.5 py-0.5 font-sans-display text-[0.7rem] text-[#efece4]/84">
                          {h.note}
                        </span>
                      </div>
                      <h3 className="font-sans-display font-semibold text-[1.04rem] tracking-[-0.02em] text-white leading-snug">
                        {h.title}
                      </h3>
                      <p className="font-serif-body font-light text-[0.84rem] leading-[1.45] text-[#efece4]/82">
                        {h.desc}
                      </p>
                    </Glass>
                  ))}
                </div>
              </div>

              {/* Desktop unified honours panel (unchanged) */}
              <Glass
                variant="clear"
                style={
                  {
                    borderRadius: 26,
                    padding: "clamp(1.5rem, 2.8vw, 2.2rem)",
                    height: "100%",
                    "--lg-glass-clear": "rgb(255 255 255 / 0.045)",
                    "--lg-blur": "1px",
                    "--lg-saturate": 1.85,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
                className="hidden lg:flex flex-col justify-between divide-y divide-white/12"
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
                id="pytorch"
                variant="clear"
                style={
                  {
                    borderRadius: 26,
                    "--lg-glass-clear": "rgb(255 255 255 / 0.045)",
                    "--lg-blur": "1px",
                    "--lg-saturate": 1.85,
                    "--lg-rim-shine": 1,
                  } as React.CSSProperties
                }
                className="p-4 sm:p-8"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
                  <div className="lg:col-span-5 flex flex-col gap-2.5 sm:gap-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-sans-display font-semibold text-[1.1rem] sm:text-[1.4rem] tracking-[-0.025em] text-white leading-tight">
                          {PYTORCH_RECORD.title}
                        </h3>
                        <span className="font-serif-body text-[0.8rem] sm:text-[0.9375rem] text-[#efece4]/72">
                          {PYTORCH_RECORD.sub}
                        </span>
                      </div>
                      <img
                        src={PYTORCH_RECORD.logo}
                        alt={PYTORCH_RECORD.logoAlt}
                        width={52}
                        height={52}
                        className="size-9 sm:size-12 rounded-[9px] sm:rounded-[10px] bg-white p-1.5 object-contain shrink-0"
                      />
                    </div>
                    <p className="font-serif-body font-light text-[0.88rem] sm:text-[1.06rem] leading-[1.48] sm:leading-[1.55] text-[#efece4]/86">
                      {PYTORCH_RECORD.desc}
                    </p>
                  </div>

                  <div className="lg:col-span-7 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/12 lg:pl-8 lg:border-l lg:border-white/14 flex flex-col gap-2.5 sm:gap-3">
                    <span className="font-sans-display text-[0.82rem] sm:text-[0.9375rem] font-semibold text-[#efece4]/72">
                      certifications · 2026
                    </span>
                    <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-0 lg:divide-y lg:divide-white/12">
                      {CERTIFICATIONS.map((c, idx) => (
                        <li
                          key={`${c.org}-${c.name}`}
                          className={`${idx === CERTIFICATIONS.length - 1 ? "col-span-2 lg:col-span-1" : ""} rounded-[14px] bg-white/[0.06] border border-white/10 px-3 py-2 lg:rounded-none lg:bg-transparent lg:border-0 lg:px-0 lg:py-3 lg:first:pt-1 lg:last:pb-0 flex flex-col lg:flex-row lg:items-baseline lg:justify-between gap-0.5 lg:gap-2`}
                        >
                          <span className="font-sans-display font-semibold text-[0.86rem] sm:text-[1rem] text-white">{c.org}</span>
                          <span className="font-serif-body font-light text-[0.76rem] sm:text-[1.02rem] leading-snug text-[#efece4]/82">
                            {c.name}
                          </span>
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
