import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Glass, Progress } from "glisse";
import { BgField } from "@/components/BgField";
import { AP_EXAMS, HONOURS, PYTORCH_RECORD, SAT_RECORD } from "@/data/portfolio";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const RECORD_GLASS_STYLE = {
  borderRadius: 26,
  "--lg-glass-clear": "rgb(255 255 255 / 0.08)",
  "--lg-blur": "1.25px",
  "--lg-saturate": 1.85,
  "--lg-rim-shine": 1,
} as React.CSSProperties;

export function RecordSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const satNumRef = useRef<HTMLSpanElement>(null);
  const rwNumRef = useRef<HTMLSpanElement>(null);
  const mathNumRef = useRef<HTMLSpanElement>(null);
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

  return (
    <section
      ref={sectionRef}
      id="record"
      data-chapter="record"
      data-theme="dark"
      data-glisse-refraction="off"
      aria-labelledby="record-heading"
      className="relative obsidian-chapter text-[#efece4] rounded-[26px] mx-2 sm:mx-4 py-12 sm:py-24 overflow-x-clip"
    >
      <BgField theme="dark" local />

      <div className="site-container flex flex-col gap-6 sm:gap-9">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="record-heading" data-record-heading className="section-heading text-[#efece4]">
            record
          </h2>
          <span data-record-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        {/* Row 1: SAT 1590 Flagship Showcase */}
        <article id="sat-score" className="relative">
          <Glass
            variant="clear"
            style={{
              ...RECORD_GLASS_STYLE,
              padding: "clamp(1.35rem, 3.2vw, 2.75rem)",
            }}
            className="border border-white/12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-10">
              <div className="lg:col-span-6 flex flex-wrap lg:flex-col items-center lg:items-start justify-between gap-4 sm:gap-6">
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="inline-flex items-center rounded-[12px] bg-white px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)] shrink-0">
                    <img
                      src={SAT_RECORD.logo}
                      alt={SAT_RECORD.logoAlt}
                      width={120}
                      height={48}
                      className="h-7 sm:h-10 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-sans-display font-semibold text-[1.28rem] sm:text-[1.6rem] tracking-[-0.025em] text-white leading-tight">
                      sat score
                    </h3>
                    <span className="font-serif-body text-[0.98rem] sm:text-[1.12rem] text-[#efece4]/78">
                      {SAT_RECORD.percentile}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline gap-2 sm:gap-3 shrink-0">
                  <span
                    ref={satNumRef}
                    style={{ contain: "layout style" }}
                    className="font-sans-display font-semibold tabular-nums-strict text-[clamp(3rem,9vw,6.2rem)] leading-[0.88] tracking-[-0.05em] text-white"
                  >
                    {SAT_RECORD.total}
                  </span>
                  <span className="font-serif-display font-light tabular-nums-strict text-[clamp(1.25rem,2.8vw,2.25rem)] text-[#efece4]/58">
                    / {SAT_RECORD.maxTotal}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 lg:gap-7 pt-5 lg:pt-0 border-t lg:border-t-0 border-white/14 lg:pl-10 lg:border-l lg:border-white/14">
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-sans-display font-medium text-[1.08rem] sm:text-[1.28rem] text-[#efece4]">
                      reading &amp; writing
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums-strict shrink-0">
                      <span
                        ref={rwNumRef}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold text-[1.45rem] sm:text-[2rem] leading-none text-white"
                      >
                        {SAT_RECORD.readingWriting}
                      </span>
                      <span className="font-serif-body text-[1rem] sm:text-[1.08rem] text-[#efece4]/62">/ 800</span>
                    </div>
                  </div>
                  <Progress aria-label="sat reading and writing score 800 out of 800" value={rwBar} max={800} />
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-sans-display font-medium text-[1.08rem] sm:text-[1.28rem] text-[#efece4]">
                      math
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums-strict shrink-0">
                      <span
                        ref={mathNumRef}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold text-[1.45rem] sm:text-[2rem] leading-none text-white"
                      >
                        {SAT_RECORD.math}
                      </span>
                      <span className="font-serif-body text-[1rem] sm:text-[1.08rem] text-[#efece4]/62">/ 800</span>
                    </div>
                  </div>
                  <Progress aria-label="sat math score 790 out of 800" value={mathBar} max={800} />
                </div>
              </div>
            </div>
          </Glass>
        </article>

        {/* Row 2 & 3: Alternating 7/5 + 5/7 Unified Editorial Bento */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* PyTorch / ML Spotlight (7 cols) */}
          <div className="lg:col-span-7 flex">
            <Glass
              id="pytorch"
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-5 border border-white/12"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[1.35rem] sm:text-[1.68rem] tracking-[-0.025em] text-white leading-tight">
                    {PYTORCH_RECORD.title}
                  </h3>
                  <span className="font-serif-body text-[0.98rem] sm:text-[1.1rem] text-[#efece4]/74 block mt-1">
                    {PYTORCH_RECORD.sub}
                  </span>
                </div>
                <img
                  src={PYTORCH_RECORD.logo}
                  alt={PYTORCH_RECORD.logoAlt}
                  width={56}
                  height={56}
                  className="size-12 sm:size-14 rounded-[12px] bg-white p-2 object-contain shrink-0"
                />
              </div>

              <p className="font-serif-body font-light text-[1.08rem] sm:text-[1.24rem] leading-[1.52] text-[#efece4]/90 text-pretty">
                {PYTORCH_RECORD.desc}
              </p>
            </Glass>
          </div>

          {/* Full IB Diploma (5 cols) */}
          <div className="lg:col-span-5 flex">
            <Glass
              id="ib"
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-5 border border-white/12"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[1.35rem] sm:text-[1.68rem] tracking-[-0.025em] text-white leading-tight">
                    full ib diploma
                  </h3>
                  <span className="font-serif-body text-[0.98rem] sm:text-[1.1rem] text-[#efece4]/74 block mt-1">
                    ais-r · class of &apos;28
                  </span>
                </div>
                <img
                  src="/images/logosicons/ib.png"
                  alt=""
                  width={56}
                  height={56}
                  className="size-12 sm:size-14 rounded-[12px] bg-white p-2 object-contain shrink-0"
                />
              </div>

              <p className="font-serif-body font-light text-[1.06rem] sm:text-[1.18rem] leading-[1.52] text-[#efece4]/88 text-pretty">
                enrolled in the full international baccalaureate diploma programme at the american international school riyadh.
              </p>
            </Glass>
          </div>

          {/* Four AP Exams (5 cols) */}
          <div className="lg:col-span-5 flex">
            <Glass
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6 border border-white/12"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-sans-display font-semibold text-[1.35rem] sm:text-[1.68rem] tracking-[-0.025em] text-white leading-tight">
                    four ap exams
                  </h3>
                  <span className="font-serif-body text-[0.98rem] sm:text-[1.1rem] text-[#efece4]/74 block mt-1">
                    self-studied
                  </span>
                </div>
                <img
                  src="/images/logosicons/ap.png"
                  alt=""
                  width={56}
                  height={56}
                  className="size-12 sm:size-14 rounded-[12px] bg-white p-2 object-contain shrink-0"
                />
              </div>

              <dl className="flex flex-col divide-y divide-white/14">
                {AP_EXAMS.map((exam) => (
                  <div key={exam.name} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <dt className="font-serif-body font-light text-[1.06rem] sm:text-[1.18rem] leading-snug text-[#efece4]/92">
                      {exam.name.replace(/^ap /, "")}
                    </dt>
                    <dd className="font-sans-display font-semibold text-[1.35rem] sm:text-[1.6rem] tabular-nums-strict text-white shrink-0">
                      {exam.score}
                    </dd>
                  </div>
                ))}
              </dl>
            </Glass>
          </div>

          {/* School Honours & Distinctions (7 cols) */}
          <div className="lg:col-span-7 flex">
            <Glass
              variant="clear"
              style={RECORD_GLASS_STYLE}
              className="w-full p-6 sm:p-8 lg:p-9 flex flex-col justify-between divide-y divide-white/14 border border-white/12"
            >
              {HONOURS.map((h) => (
                <article key={h.id} id={h.id} className="py-4 sm:py-5 first:pt-0 last:pb-0 flex flex-col gap-1.5 sm:gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <h3 className="font-sans-display font-semibold text-[1.22rem] sm:text-[1.45rem] tracking-[-0.02em] text-white leading-snug">
                      {h.title}
                    </h3>
                    <span className="font-sans-display text-[0.94rem] sm:text-[1.04rem] text-[#efece4]/72">
                      {h.note}
                    </span>
                  </div>
                  <p className="font-serif-body font-light text-[1.04rem] sm:text-[1.14rem] leading-[1.5] text-[#efece4]/86">
                    {h.desc}
                  </p>
                </article>
              ))}
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}
