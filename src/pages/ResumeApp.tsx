import { useEffect } from "react";
import { inject } from "@vercel/analytics";
import { Button, Glass, Toolbar, ToolbarTitle } from "glisse";
import { BgField } from "@/components/BgField";
import { ArrowLeftIcon, DownloadIcon, LinkChainIcon } from "@/components/Icons";
import { LiquidCursor } from "@/components/LiquidCursor";
import { RiyadhClock } from "@/components/RiyadhClock";
import { SOCIAL_LINKS } from "@/data/portfolio";

const RESUME_PDF_URL =
  "https://docs.google.com/document/d/1nVHxfiJFt9ZZVExdiRI2Mn0z1p83P-_988iCctnIAm8/export?format=pdf";
const RESUME_PREVIEW_URL =
  "https://docs.google.com/document/d/1nVHxfiJFt9ZZVExdiRI2Mn0z1p83P-_988iCctnIAm8/preview";

export function ResumeApp() {
  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });
  }, []);

  return (
    <>
      <a className="skip-link" href="#content">
        skip to content
      </a>
      <BgField />
      <LiquidCursor />

      <main id="content" data-theme="light" className="relative z-10 min-h-[100dvh] py-8 sm:py-12">
        <div className="site-container max-w-[62rem] flex flex-col gap-7">
          <Toolbar
            aria-label="resume navigation"
            items={[
              [{ label: "home", href: "/", icon: <ArrowLeftIcon /> }],
              <ToolbarTitle title="abdullahsultan.tech" subtitle="resume · 2026" />,
              "spacer",
              [
                { label: "links", href: "/links", icon: <LinkChainIcon /> },
                { label: "download pdf", href: RESUME_PDF_URL, icon: <DownloadIcon /> },
              ],
            ]}
          />

          <Glass
            variant="clear"
            style={
              {
                borderRadius: 26,
                padding: "clamp(1.5rem, 3vw, 2.25rem)",
                "--lg-glass-clear": "rgb(255 255 255 / 0.10)",
                "--lg-blur": "1px",
                "--lg-saturate": 1.8,
                "--lg-rim-shine": 1,
              } as React.CSSProperties
            }
            className="flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h1 className="section-heading text-[#0f0f0e]">abdullah sultan&apos;s resume</h1>
                <p className="font-serif-body text-[1rem] text-[#444340]">
                  download the pdf if the embedded document stays blank.
                </p>
              </div>
              <Button
                variant="filled"
                size="lg"
                tint="#0f0f0e"
                icon={<DownloadIcon />}
                onClick={() => {
                  window.location.href = RESUME_PDF_URL;
                }}
                className="font-sans-display"
              >
                download pdf
              </Button>
            </div>

            <div className="w-full h-[76vh] min-h-[34rem] rounded-[20px] overflow-hidden border border-[#0f0f0e]/16 bg-white">
              <iframe title="abdullah sultan's resume" src={RESUME_PREVIEW_URL} className="size-full border-0" />
            </div>
          </Glass>

          <footer className="flex flex-wrap items-center justify-between gap-4 pt-2 font-sans-display text-[0.9375rem] text-[#444340]">
            <nav aria-label="elsewhere" className="flex flex-wrap items-center gap-4">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-current={item.href === "/resume" ? "page" : undefined}
                  className="hover:text-[#0f0f0e] underline-offset-4 hover:underline"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2.5">
              <span>© 2026</span>
              <span aria-hidden="true">·</span>
              <RiyadhClock />
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
