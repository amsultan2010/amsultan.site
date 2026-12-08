import { useEffect } from "react";
import { inject } from "@vercel/analytics";
import { Button, Glass, Toolbar, ToolbarTitle } from "glisse";
import { BgField } from "@/components/BgField";
import { ArrowLeftIcon, LinkChainIcon, ResumeDocIcon } from "@/components/Icons";
import { KineticMarquee } from "@/components/KineticMarquee";
import { LiquidCursor } from "@/components/LiquidCursor";
import { RiyadhClock } from "@/components/RiyadhClock";

export function NotFoundApp() {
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

      <main
        id="content"
        data-theme="light"
        className="relative z-10 min-h-[100dvh] flex flex-col justify-between py-8 sm:py-12 overflow-hidden"
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-[0.07] text-[#0f0f0e]"
        >
          <KineticMarquee words={["404", "not found", "abdullahsultan.tech"]} direction="left" speed={14} />
        </div>

        <div className="site-container max-w-[54rem]">
          <Toolbar
            aria-label="site navigation"
            items={[
              [{ label: "home", href: "/", icon: <ArrowLeftIcon /> }],
              <ToolbarTitle title="abdullahsultan.tech" subtitle="404" />,
              "spacer",
              [
                { label: "resume", href: "/resume", icon: <ResumeDocIcon /> },
                { label: "links", href: "/links", icon: <LinkChainIcon /> },
              ],
            ]}
          />
        </div>

        <div className="site-container max-w-[40rem] my-auto py-12">
          <Glass
            variant="clear"
            style={
              {
                borderRadius: 26,
                padding: "clamp(2rem, 4vw, 3rem)",
                "--lg-glass-clear": "rgb(255 255 255 / 0.10)",
                "--lg-blur": "1px",
                "--lg-saturate": 1.8,
                "--lg-rim-shine": 1,
              } as React.CSSProperties
            }
            className="flex flex-col items-start gap-5"
          >
            <h1 className="section-heading text-[#0f0f0e]">page not found</h1>
            <p className="font-serif-body text-[1.125rem] text-[#444340]">
              nothing lives at this address. the homepage lists the work, record, and life sections.
            </p>
            <Button
              variant="filled"
              size="lg"
              tint="#0f0f0e"
              icon={<ArrowLeftIcon />}
              onClick={() => {
                window.location.href = "/";
              }}
              className="font-sans-display"
            >
              back to the homepage
            </Button>
          </Glass>
        </div>

        <footer className="site-container max-w-[54rem] flex items-center justify-between font-sans-display text-[0.9375rem] text-[#444340]">
          <span>© 2026 abdullah sultan</span>
          <RiyadhClock />
        </footer>
      </main>
    </>
  );
}
