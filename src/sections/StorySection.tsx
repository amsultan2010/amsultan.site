import { STORY_FACTS } from "@/data/portfolio";

interface TokenSegment {
  kind: "text" | "strong" | "link" | "school";
  text: string;
  href?: string;
  icon?: string;
}

const MANIFESTO_SEGMENTS: TokenSegment[] = [
  { kind: "strong", text: "working towards a career in machine learning." },
  { kind: "text", text: " interned at " },
  { kind: "link", text: "cycls", href: "https://cycls.com", icon: "/images/projects/cycls-icon.png" },
  { kind: "text", text: ", after a summer at " },
  { kind: "link", text: "fschoolai", href: "https://fschoolai.com", icon: "/images/projects/fschoolai-icon.png" },
  { kind: "text", text: ". i founded and run " },
  { kind: "link", text: "z combinator", href: "https://www.zcombinator.club", icon: "/images/projects/zcombinator-icon.png" },
  { kind: "text", text: ". i built " },
  { kind: "link", text: "crosscode", href: "https://getcrosscode.dev", icon: "/images/projects/crosscode-icon.png" },
  { kind: "text", text: ". currently in my junior year of high school at " },
  { kind: "school", text: "ais-r", icon: "/images/logosicons/aisr.png" },
  { kind: "text", text: "." },
];

export function StorySection() {
  const proofPoints = STORY_FACTS.filter((fact) => !fact.emphasis);
  const focalPoint = STORY_FACTS.find((fact) => fact.emphasis);

  return (
    <section
      id="about"
      data-chapter="about"
      data-theme="light"
      className="relative starlight-chapter overflow-x-clip"
    >
      <div className="relative pt-5 pb-14 sm:pt-9 sm:pb-22">
        <div className="site-container flex flex-col gap-8 sm:gap-11">
          {/* Full-width editorial manifesto */}
          <p className="font-serif-display font-light text-[clamp(1.38rem,2.75vw,2.55rem)] leading-[1.38] sm:leading-[1.34] tracking-[-0.018em] text-[#0f0f0e] text-pretty max-w-[82rem]">
            {MANIFESTO_SEGMENTS.map((seg, i) => {
              if (seg.kind === "strong") {
                return (
                  <span key={i} className="font-sans-display font-semibold tracking-[-0.032em]">
                    {seg.text}
                  </span>
                );
              }
              if (seg.kind === "link" && seg.href) {
                return (
                  <a
                    key={i}
                    href={seg.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bio-inline"
                  >
                    {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                    {seg.text}
                  </a>
                );
              }
              if (seg.kind === "school") {
                return (
                  <span key={i} className="bio-inline">
                    {seg.icon && <img src={seg.icon} alt="" width={64} height={64} />}
                    {seg.text}
                  </span>
                );
              }
              return <span key={i}>{seg.text}</span>;
            })}
          </p>

          {/* Open asymmetric editorial ledger: zero cards, zero leading-zero numbers */}
          <div className="border-t border-[#0f0f0e]/22 pt-7 sm:pt-9 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-0 items-stretch">
            <ul className="lg:col-span-7 lg:pr-10 flex flex-col divide-y divide-[#0f0f0e]/14">
              {proofPoints.map((fact, idx) => (
                <li
                  key={idx}
                  className="py-5 first:pt-0 last:pb-0 flex items-start gap-4 font-serif-body font-light text-[1.18rem] sm:text-[1.38rem] lg:text-[1.46rem] leading-[1.42] text-[#0f0f0e] text-pretty"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.58em] size-2 rounded-full bg-[#0f0f0e] shrink-0"
                  />
                  <span>{fact.text}</span>
                </li>
              ))}
            </ul>

            {focalPoint && (
              <div className="lg:col-span-5 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#0f0f0e]/22 lg:pl-10 flex items-center">
                <p className="font-sans-display font-semibold text-[clamp(1.42rem,2.35vw,2.15rem)] leading-[1.22] tracking-[-0.032em] text-[#0f0f0e] text-balance">
                  {focalPoint.text}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
