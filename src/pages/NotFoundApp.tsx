import { useEffect } from "react";
import { inject } from "@vercel/analytics";
import { Button, Glass, Toolbar, ToolbarTitle } from "glisse";
import { ArrowLeftIcon, LinkChainIcon, ResumeDocIcon } from "@/components/Icons";
import { LiquidCursor } from "@/components/LiquidCursor";
import { RiyadhClock } from "@/components/RiyadhClock";
import { SpaceTunnel3D } from "@/components/SpaceTunnel3D";

export function NotFoundApp() {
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

      <main
        id="content"
        data-theme="light"
        className="relative starlight-chapter min-h-[100dvh] flex flex-col justify-between py-8 sm:py-12 overflow-hidden"
      >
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
            data-glisse-refraction="on"
            style={
              {
                borderRadius: 26,
                padding: "clamp(2rem, 4vw, 3rem)",
                "--lg-glass-clear": "rgb(255 255 255 / 0.14)",
                "--lg-blur": "1px",
                "--lg-saturate": 1.85,
                "--lg-rim-shine": 1,
              } as React.CSSProperties
            }
            className="flex flex-col items-start gap-5"
          >
            <h1 className="section-heading text-[#0f0f0e]">page not found</h1>
            <p className="font-serif-body type-body text-[#4a4843]">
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

        <footer className="site-container max-w-[54rem] flex items-center justify-between font-sans-display type-sm text-[#4a4843]">
          <span>© 2026 abdullah sultan</span>
          <RiyadhClock />
        </footer>
      </main>
    </>
  );
}
