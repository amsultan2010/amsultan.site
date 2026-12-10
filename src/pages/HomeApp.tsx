import { useCallback, useEffect, useRef, useState } from "react";
import { inject } from "@vercel/analytics";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BgField } from "@/components/BgField";
import { CalBookingModal } from "@/components/CalBookingModal";
import { FloatingGlassDock, type ChapterId } from "@/components/FloatingGlassDock";
import { LiquidCursor } from "@/components/LiquidCursor";
import { HeroSection } from "@/sections/HeroSection";
import { StorySection } from "@/sections/StorySection";
import { WorkCinemaSection } from "@/sections/WorkCinemaSection";
import { LeadershipSection } from "@/sections/LeadershipSection";
import { RecordSection } from "@/sections/RecordSection";
import { LifeSection } from "@/sections/LifeSection";
import { FinaleSection } from "@/sections/FinaleSection";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export function HomeApp() {
  const dockSetterRef = useRef<((id: ChapterId) => void) | null>(null);
  const dockThemeSetterRef = useRef<((dark: boolean) => void) | null>(null);
  const [calOpen, setCalOpen] = useState(false);

  const openCalModal = useCallback(() => setCalOpen(true), []);

  useEffect(() => {
    // Lock scroll on body (never documentElement) so Glisse's root MutationObserver stays silent
    document.body.style.overflow = calOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [calOpen]);

  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });

    // Pre-decode below-the-fold images while idle so Chromium never stalls mid-scroll decoding JPEGs/PNGs
    const predecode = () => {
      document.querySelectorAll<HTMLImageElement>("main img").forEach((img) => {
        if (img.complete && typeof img.decode === "function") {
          img.decode().catch(() => {});
        }
      });
    };
    const ric = window.requestIdleCallback as ((cb: IdleRequestCallback, opts?: IdleRequestOptions) => number) | undefined;
    const cic = window.cancelIdleCallback as ((id: number) => void) | undefined;
    const idleId = ric ? ric(predecode, { timeout: 1500 }) : window.setTimeout(predecode, 400);
    return () => {
      if (cic) cic(idleId);
      else window.clearTimeout(idleId);
    };
  }, []);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Track active chapter without re-rendering HomeApp or any of its 7 sections
    const chapterIds: ChapterId[] = ["top", "about", "work", "leadership", "record", "life", "contact"];
    const triggers = chapterIds
      .map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 48%",
          end: "bottom 48%",
          onEnter: () => dockSetterRef.current?.(id),
          onEnterBack: () => dockSetterRef.current?.(id),
        });
      })
      .filter((t): t is ScrollTrigger => t !== null);

    // Track exact dark/light surface directly beneath the bottom floating dock (~94% viewport)
    const darkIds: ChapterId[] = ["work", "record", "contact"];
    const activeDark = new Set<ChapterId>();
    const syncDockTheme = () => dockThemeSetterRef.current?.(activeDark.size > 0);
    const themeTriggers = darkIds
      .map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 94%",
          end: "bottom 94%",
          onEnter: () => {
            activeDark.add(id);
            syncDockTheme();
          },
          onEnterBack: () => {
            activeDark.add(id);
            syncDockTheme();
          },
          onLeave: () => {
            activeDark.delete(id);
            syncDockTheme();
          },
          onLeaveBack: () => {
            activeDark.delete(id);
            syncDockTheme();
          },
        });
      })
      .filter((t): t is ScrollTrigger => t !== null);

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh);
    }
    window.addEventListener("load", refresh, { once: true });

    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        window.setTimeout(() => {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (reduced) {
            targetEl.scrollIntoView({ behavior: "auto" });
          } else {
            gsap.to(window, {
              duration: 0.65,
              ease: "power3.out",
              scrollTo: { y: targetEl, offsetY: 12, autoKill: true },
            });
          }
        }, 120);
      }
    }

    return () => {
      window.removeEventListener("load", refresh);
      triggers.forEach((t) => t.kill());
      themeTriggers.forEach((t) => t.kill());
    };
  }, []);

  const scrollToChapter = useCallback((id: ChapterId) => {
    const el = document.getElementById(id);
    if (!el) return;
    dockSetterRef.current?.(id);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
    } else {
      gsap.to(window, {
        duration: 0.72,
        ease: "power3.out",
        overwrite: "auto",
        scrollTo: { y: id === "top" ? 0 : el, offsetY: id === "top" || id === "work" ? 0 : 12, autoKill: true },
      });
    }
    window.history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
  }, []);

  return (
    <>
      <a className="skip-link" href="#content">
        skip to content
      </a>

      <BgField />
      <LiquidCursor />

      <main id="content" className="relative z-10">
        <HeroSection onScrollToStory={() => scrollToChapter("about")} />
        <StorySection />
        <WorkCinemaSection />
        <LeadershipSection />
        <RecordSection />
        <LifeSection />
        <FinaleSection onBackToTop={() => scrollToChapter("top")} onOpenCal={openCalModal} />
      </main>

      <FloatingGlassDock
        registerSetter={(fn) => {
          dockSetterRef.current = fn;
        }}
        registerThemeSetter={(fn) => {
          dockThemeSetterRef.current = fn;
        }}
        onNavigate={scrollToChapter}
      />

      <CalBookingModal open={calOpen} onOpenChange={setCalOpen} />
    </>
  );
}
