import { useEffect } from "react";
import { inject } from "@vercel/analytics";
import { Glass } from "glisse";
import { ArrowLeftIcon, DownloadIcon, LinkChainIcon } from "@/components/Icons";
import { LiquidCursor } from "@/components/LiquidCursor";
import { RiyadhClock } from "@/components/RiyadhClock";
import { SpaceTunnel3D } from "@/components/SpaceTunnel3D";
import { SOCIAL_LINKS } from "@/data/portfolio";

const RESUME_PDF_URL =
  "https://docs.google.com/document/d/1nVHxfiJFt9ZZVExdiRI2Mn0z1p83P-_988iCctnIAm8/export?format=pdf";
const RESUME_PREVIEW_URL =
  "https://docs.google.com/document/d/1nVHxfiJFt9ZZVExdiRI2Mn0z1p83P-_988iCctnIAm8/preview";

const NAV_PILL_GLASS_STYLE = {
  borderRadius: 999,
  padding: "11px 20px",
  "--lg-glass-clear": "rgb(255 255 255 / 0.22)",
  "--lg-glass-clear-active": "rgb(255 255 255 / 0.36)",
  "--lg-blur": "1.25px",
  "--lg-saturate": 1.85,
  "--lg-glass-bend": 2.1,
  "--lg-glass-dispersion": 0.5,
  "--lg-rim-shine": 1,
} as React.CSSProperties;

export function ResumeApp() {
  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });
  }, []);

  return (
    <>
      <a className="skip-link" href="#content">
        skip to content
      </a>
      <SpaceTunnel3D initialTheme="light" />
      <LiquidCursor />

      <main id="content" data-theme="light" className="relative starlight-chapter min-h-[100dvh] py-8 sm:py-12">
        <div className="site-container max-w-[68rem] flex flex-col gap-7 sm:gap-9">
          <header aria-label="resume navigation" className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/"
                className="group press-tactile outline-none rounded-full focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efece4]"
              >
                <Glass
                  variant="clear"
                  interactive
                  data-glisse-refraction="on"
                  style={NAV_PILL_GLASS_STYLE}
                  className="inline-flex items-center gap-2.5 font-sans-display font-semibold type-body text-[#0f0f0e]"
                >
                  <ArrowLeftIcon className="size-5 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  <span>home</span>
                </Glass>
              </a>

              <div className="flex flex-col leading-tight">
                <span className="font-sans-display font-semibold type-sub tracking-[-0.03em] text-[#0f0f0e]">
                  abdullahsultan.tech
                </span>
                <span className="font-serif-body type-sm text-[#4a4843]">
                  resume, 2026
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="/links"
                className="group press-tactile outline-none rounded-full focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efece4]"
              >
                <Glass
                  variant="clear"
                  interactive
                  data-glisse-refraction="on"
                  style={NAV_PILL_GLASS_STYLE}
                  className="inline-flex items-center gap-2.5 font-sans-display font-semibold type-body text-[#0f0f0e]"
                >
                  <LinkChainIcon className="size-5 shrink-0" />
                  <span>links</span>
                </Glass>
              </a>

              <a
                href={RESUME_PDF_URL}
                className="press-tactile inline-flex items-center gap-2.5 rounded-full bg-[#0a0a0c] text-white px-6 py-3 font-sans-display font-semibold type-body shadow-[0_10px_28px_rgba(15,15,14,0.18)] hover:bg-[#1c1c23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efece4]"
              >
                <DownloadIcon className="size-5 shrink-0" />
                <span>download pdf</span>
              </a>
            </div>
          </header>

          <section
            data-theme="dark"
            aria-labelledby="resume-title"
            className="rounded-[26px] bg-[#0a0a0c] text-[#efece4] border border-[#0f0f0e] p-5 sm:p-8 lg:p-10 shadow-[0_28px_72px_rgba(15,15,14,0.26)] flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex flex-col gap-1.5">
                <h1 id="resume-title" className="section-heading text-[#efece4]">
                  abdullah sultan&apos;s resume
                </h1>
                <p className="font-serif-body type-body text-[#b8b4aa]">
                  download the pdf if the embedded document stays blank.
                </p>
              </div>

              <a
                href={RESUME_PDF_URL}
                className="press-tactile inline-flex items-center gap-2.5 rounded-full bg-[#efece4] text-[#0a0a0c] px-7 py-3.5 font-sans-display font-semibold type-body hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c]"
              >
                <DownloadIcon className="size-5 shrink-0" />
                <span>download pdf</span>
              </a>
            </div>

            <div className="w-full h-[76vh] min-h-[36rem] rounded-[20px] overflow-hidden bg-white">
              <iframe title="abdullah sultan's resume" src={RESUME_PREVIEW_URL} className="size-full border-0" />
            </div>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-4 pt-2 font-sans-display type-sm text-[#4a4843]">
            <nav aria-label="elsewhere" className="flex flex-wrap items-center gap-5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="hover:text-[#0f0f0e] underline-offset-4 hover:underline"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2.5">
              <span>© 2026</span>
              <span aria-hidden="true">/</span>
              <RiyadhClock />
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
