import { useRef } from "react";
import { Tilt3DCard } from "@/components/Tilt3DCard";
import { AP_EXAMS, HONOURS, PYTORCH_RECORD, SAT_RECORD } from "@/data/portfolio";
import { gsap, SplitText, useGSAP } from "@/lib/motion";

export function RecordSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const satNumRef = useRef<HTMLSpanElement>(null);
  const rwNumRef = useRef<HTMLSpanElement>(null);
  const mathNumRef = useRef<HTMLSpanElement>(null);
  const rwBarRef = useRef<HTMLSpanElement>(null);
  const mathBarRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (context) => {
          const { ok, desktop } = context.conditions ?? {};
          if (!ok) return;

          const heading = root.querySelector<HTMLElement>("[data-record-heading]");
          const rule = root.querySelector<HTMLElement>("[data-record-rule]");
          const satSlab = root.querySelector<HTMLElement>("[data-sat-slab]");
          const satGauge = root.querySelector<SVGLineElement>("[data-sat-gauge]");
          const bentoCards = root.querySelectorAll<HTMLElement>("[data-record-plate]");
          const apScores = root.querySelectorAll<HTMLElement>("[data-ap-score]");
          const honourRows = root.querySelectorAll<HTMLElement>("[data-honour-row]");
          let split: SplitText | null = null;

          if (heading) {
            split = SplitText.create(heading, { type: "words", mask: "words" });
            gsap.from(split.words, {
              yPercent: 112,
              rotateX: -65,
              opacity: 0,
              duration: 0.7,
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

          // 3D Scrubbed unfold for the SAT 1590 flagship slab
          if (satSlab) {
            gsap.fromTo(
              satSlab,
              { rotateX: desktop ? 14 : 6, scale: 0.95, y: desktop ? 34 : 16 },
              {
                rotateX: 0,
                scale: 1,
                y: 0,
                ease: "none",
                force3D: "auto",
                scrollTrigger: {
                  trigger: satSlab,
                  start: "top 94%",
                  end: "top 40%",
                  scrub: true,
                },
              },
            );
          }

          // Synchronized SAT 1590 rolling counters + DrawSVG 99.4% gauge + GPU scaleX bars
          const counters = { total: 1100, rw: 520, math: 520 };
          let lastTotal = -1;
          let lastRw = -1;
          let lastMath = -1;
          const satTl = gsap.timeline({
            scrollTrigger: { trigger: "#sat-score", start: "top 84%", once: true },
          });

          satTl.to(
            counters,
            {
              total: SAT_RECORD.total,
              rw: SAT_RECORD.readingWriting,
              math: SAT_RECORD.math,
              duration: 1.25,
              ease: "editorial",
              onUpdate: () => {
                const t = Math.round(counters.total);
                const r = Math.round(counters.rw);
                const m = Math.round(counters.math);
                if (t !== lastTotal && satNumRef.current) {
                  lastTotal = t;
                  satNumRef.current.textContent = String(t);
                }
                if (r !== lastRw && rwNumRef.current) {
                  lastRw = r;
                  rwNumRef.current.textContent = String(r);
                }
                if (m !== lastMath && mathNumRef.current) {
                  lastMath = m;
                  mathNumRef.current.textContent = String(m);
                }
              },
            },
            0,
          );

          if (satGauge) {
            const pct = ((SAT_RECORD.total / SAT_RECORD.maxTotal) * 100).toFixed(2);
            satTl.fromTo(
              satGauge,
              { drawSVG: "0% 0%" },
              { drawSVG: `0% ${pct}%`, duration: 1.25, ease: "inkDraw" },
              0,
            );
          }

          if (rwBarRef.current) {
            satTl.fromTo(
              rwBarRef.current,
              { scaleX: 0 },
              {
                scaleX: SAT_RECORD.readingWriting / SAT_RECORD.maxSection,
                duration: 1.15,
                ease: "editorial",
              },
              0,
            );
          }
          if (mathBarRef.current) {
            satTl.fromTo(
              mathBarRef.current,
              { scaleX: 0 },
              {
                scaleX: SAT_RECORD.math / SAT_RECORD.maxSection,
                duration: 1.15,
                ease: "editorial",
              },
              0.08,
            );
          }

          // 3D perspective unfold on academic plates
          if (bentoCards.length) {
            bentoCards.forEach((card, idx) => {
              gsap.fromTo(
                card,
                {
                  rotateX: desktop ? 14 : 6,
                  rotateY: desktop ? (idx % 2 === 0 ? 5 : -5) : 0,
                  y: desktop ? 36 : 18,
                  opacity: 0.35,
                },
                {
                  rotateX: 0,
                  rotateY: 0,
                  y: 0,
                  opacity: 1,
                  duration: 0.72,
                  ease: "editorial",
                  clearProps: "transform",
                  scrollTrigger: { trigger: card, start: "top 90%", once: true },
                },
              );
            });
          }

          // 3D medallion flip + counter on AP exam scores
          if (apScores.length) {
            apScores.forEach((el, idx) => {
              const target = Number(el.dataset.apScore);
              if (!Number.isFinite(target)) return;
              const p = { v: 1 };
              gsap.fromTo(
                el,
                { scale: 0.9, rotateY: -120, opacity: 0.25 },
                {
                  scale: 1,
                  rotateY: 0,
                  opacity: 1,
                  duration: 0.56,
                  delay: idx * 0.08,
                  ease: "editorial",
                  scrollTrigger: { trigger: el, start: "top 90%", once: true },
                },
              );
              gsap.to(p, {
                v: target,
                duration: 0.65,
                delay: idx * 0.08,
                ease: "power2.out",
                scrollTrigger: { trigger: el, start: "top 90%", once: true },
                onUpdate: () => {
                  el.textContent = Math.round(p.v).toString();
                },
                onComplete: () => {
                  el.textContent = target.toString();
                },
              });
            });
          }

          if (honourRows.length) {
            gsap.from(honourRows, {
              y: 18,
              opacity: 0.25,
              duration: 0.54,
              stagger: 0.08,
              ease: "editorial",
              scrollTrigger: { trigger: honourRows[0], start: "top 88%", once: true },
            });
          }

          return () => split?.revert();
        },
      );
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
      className="relative obsidian-chapter text-[#efece4] rounded-[26px] mx-2 sm:mx-4 pt-9 pb-12 sm:pt-14 sm:pb-18 overflow-x-clip"
    >
      <div className="site-container stage-3d flex flex-col gap-7 sm:gap-10">
        <div className="flex flex-col gap-3 sm:gap-4">
          <h2 id="record-heading" data-record-heading className="section-heading text-[#efece4]">
            record
          </h2>
          <span data-record-rule className="section-rule bg-white/18" aria-hidden="true" />
        </div>

        {/* Row 1: SAT 1590 Flagship 3D Telemetry Slab */}
        <div data-sat-slab className="plane-3d">
          <Tilt3DCard options={{ maxTilt: 4, maxShift: 5, hoverScale: 1.008 }}>
            <article
              id="sat-score"
              className="surface-dark rounded-[26px] p-5 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-10">
                <div className="lg:col-span-6 flex flex-wrap lg:flex-col items-center lg:items-start justify-between gap-4 sm:gap-6">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="inline-flex items-center rounded-[12px] bg-white px-3 py-2 sm:px-4 sm:py-2.5 shrink-0">
                      <img
                        loading="lazy"
                        src={SAT_RECORD.logo}
                        alt={SAT_RECORD.logoAlt}
                        width={120}
                        height={48}
                        className="h-7 sm:h-10 w-auto object-contain"
                      />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                        sat score
                      </h3>
                      <span className="font-serif-body type-sm text-[#b8b4aa]">
                        {SAT_RECORD.percentile}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 shrink-0">
                    <div className="flex items-baseline gap-2.5 sm:gap-3">
                      <span
                        ref={satNumRef}
                        style={{ contain: "layout style" }}
                        className="font-sans-display font-semibold tabular-nums-strict text-[clamp(3.2rem,9vw,6.4rem)] leading-[0.88] tracking-[-0.05em] text-white"
                      >
                        {SAT_RECORD.total}
                      </span>
                      <span className="font-serif-display font-light tabular-nums-strict text-[clamp(1.75rem,2.8vw,2.25rem)] text-[#b8b4aa]">
                        / {SAT_RECORD.maxTotal}
                      </span>
                    </div>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 6"
                      preserveAspectRatio="none"
                      className="w-full h-[4px] overflow-visible"
                    >
                      <line
                        x1="0"
                        y1="3"
                        x2="280"
                        y2="3"
                        stroke="rgba(239,236,228,0.18)"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <line
                        data-sat-gauge
                        x1="0"
                        y1="3"
                        x2="280"
                        y2="3"
                        stroke="#efece4"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>

                <div className="lg:col-span-6 grid grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5 lg:gap-7 pt-5 lg:pt-0 border-t lg:border-t-0 border-white/14 lg:pl-10 lg:border-l lg:border-white/14">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <span className="font-sans-display font-medium type-body text-[#efece4]">
                        reading &amp; writing
                      </span>
                      <div className="flex items-baseline gap-1 tabular-nums-strict shrink-0">
                        <span
                          ref={rwNumRef}
                          style={{ contain: "layout style" }}
                          className="font-sans-display font-semibold type-sub text-white"
                        >
                          {SAT_RECORD.readingWriting}
                        </span>
                        <span className="font-serif-body type-sm text-[#b8b4aa]">/ 800</span>
                      </div>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="sat reading and writing score 800 out of 800"
                      aria-valuemin={0}
                      aria-valuemax={SAT_RECORD.maxSection}
                      aria-valuenow={SAT_RECORD.readingWriting}
                      className="h-[6px] w-full rounded-full bg-white/14 overflow-hidden"
                    >
                      <span
                        ref={rwBarRef}
                        className="block size-full rounded-full bg-[#efece4] origin-left"
                        style={{ transform: `scaleX(${SAT_RECORD.readingWriting / SAT_RECORD.maxSection})` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <span className="font-sans-display font-medium type-body text-[#efece4]">
                        math
                      </span>
                      <div className="flex items-baseline gap-1 tabular-nums-strict shrink-0">
                        <span
                          ref={mathNumRef}
                          style={{ contain: "layout style" }}
                          className="font-sans-display font-semibold type-sub text-white"
                        >
                          {SAT_RECORD.math}
                        </span>
                        <span className="font-serif-body type-sm text-[#b8b4aa]">/ 800</span>
                      </div>
                    </div>
                    <div
                      role="progressbar"
                      aria-label="sat math score 790 out of 800"
                      aria-valuemin={0}
                      aria-valuemax={SAT_RECORD.maxSection}
                      aria-valuenow={SAT_RECORD.math}
                      className="h-[6px] w-full rounded-full bg-white/14 overflow-hidden"
                    >
                      <span
                        ref={mathBarRef}
                        className="block size-full rounded-full bg-[#efece4] origin-left"
                        style={{ transform: `scaleX(${SAT_RECORD.math / SAT_RECORD.maxSection})` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </Tilt3DCard>
        </div>

        {/* Row 2 & 3: Solid elevated Obsidian plates with spring 3D tilt */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* PyTorch / ML Spotlight (7 cols) */}
          <div data-record-plate className="plane-3d lg:col-span-7 flex">
            <Tilt3DCard className="w-full flex" options={{ maxTilt: 5.5, maxShift: 5 }}>
              <article
                id="pytorch"
                className="surface-dark w-full rounded-[26px] p-6 sm:p-8 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                      {PYTORCH_RECORD.title}
                    </h3>
                    <span className="font-serif-body type-sm text-[#b8b4aa] block mt-1">
                      {PYTORCH_RECORD.sub}
                    </span>
                  </div>
                  <img
                    loading="lazy"
                    src={PYTORCH_RECORD.logo}
                    alt={PYTORCH_RECORD.logoAlt}
                    width={56}
                    height={56}
                    className="size-12 sm:size-14 rounded-[12px] bg-white p-2 object-contain shrink-0"
                  />
                </div>

                <p className="font-serif-body type-body text-[#efece4] text-pretty">
                  {PYTORCH_RECORD.desc}
                </p>
              </article>
            </Tilt3DCard>
          </div>

          {/* Full IB Diploma (5 cols) */}
          <div data-record-plate className="plane-3d lg:col-span-5 flex">
            <Tilt3DCard className="w-full flex" options={{ maxTilt: 5.5, maxShift: 5 }}>
              <article
                id="ib"
                className="surface-dark w-full rounded-[26px] p-6 sm:p-8 flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                      full ib diploma
                    </h3>
                    <span className="font-serif-body type-sm text-[#b8b4aa] block mt-1">
                      ais-r, class of &apos;28
                    </span>
                  </div>
                  <img
                    loading="lazy"
                    src="/images/logosicons/ib.png"
                    alt=""
                    width={56}
                    height={56}
                    className="size-12 sm:size-14 rounded-[12px] bg-white p-2 object-contain shrink-0"
                  />
                </div>

                <p className="font-serif-body type-body text-[#efece4] text-pretty">
                  enrolled in the full international baccalaureate diploma programme at the american international school riyadh.
                </p>
              </article>
            </Tilt3DCard>
          </div>

          {/* Four AP Exams (5 cols) */}
          <div data-record-plate className="plane-3d lg:col-span-5 flex">
            <Tilt3DCard className="w-full flex" options={{ maxTilt: 5.5, maxShift: 5 }}>
              <article className="surface-dark w-full rounded-[26px] p-6 sm:p-8 flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-white">
                      four ap exams
                    </h3>
                    <span className="font-serif-body type-sm text-[#b8b4aa] block mt-1">
                      self-studied
                    </span>
                  </div>
                  <img
                    loading="lazy"
                    src="/images/logosicons/ap.png"
                    alt=""
                    width={56}
                    height={56}
                    className="size-12 sm:size-14 rounded-[12px] bg-white p-2 object-contain shrink-0"
                  />
                </div>

                <dl className="flex flex-col divide-y divide-white/12">
                  {AP_EXAMS.map((exam) => (
                    <div
                      key={exam.name}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <dt className="font-serif-body type-body text-[#efece4] min-w-0">
                        {exam.name.replace(/^ap /, "")}
                      </dt>
                      <dd
                        data-ap-score={exam.score}
                        style={{ contain: "layout style" }}
                        className="inline-flex items-center justify-center min-w-[2.25rem] h-[2.25rem] rounded-full bg-[#1c1c23] font-sans-display font-semibold type-body tabular-nums-strict text-white shrink-0"
                      >
                        {exam.score}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            </Tilt3DCard>
          </div>

          {/* School Honours & Distinctions (7 cols) */}
          <div data-record-plate className="plane-3d lg:col-span-7 flex">
            <Tilt3DCard className="w-full flex" options={{ maxTilt: 5, maxShift: 5 }}>
              <div className="surface-dark w-full rounded-[26px] p-6 sm:p-8 flex flex-col justify-between divide-y divide-white/14">
                {HONOURS.map((h) => (
                  <article
                    key={h.id}
                    id={h.id}
                    data-honour-row
                    className="py-4 first:pt-0 last:pb-0 flex flex-col gap-1.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <h3 className="font-sans-display font-semibold type-sub tracking-[-0.02em] text-white">
                        {h.title}
                      </h3>
                      <span className="font-sans-display type-sm text-[#b8b4aa] tabular-nums-strict">
                        {h.note}
                      </span>
                    </div>
                    <p className="font-serif-body type-body text-[#efece4]">
                      {h.desc}
                    </p>
                  </article>
                ))}
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}
