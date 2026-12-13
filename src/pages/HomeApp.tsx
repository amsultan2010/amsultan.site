import { useCallback, useEffect, useRef, useState } from "react";
import { inject } from "@vercel/analytics";
import Lenis from "lenis";
import { BgField, wakeBgFields } from "@/components/BgField";
import { CalBookingModal } from "@/components/CalBookingModal";
import { FloatingGlassDock, type ChapterId } from "@/components/FloatingGlassDock";
import { ForegroundShapes, wakeForegroundShapes } from "@/components/ForegroundShapes";
import { LiquidCursor } from "@/components/LiquidCursor";
import { gsap, scrollState, ScrollTrigger, useGSAP } from "@/lib/motion";
import { startMediaPrewarm } from "@/lib/prewarm";
import { HeroSection } from "@/sections/HeroSection";
import { StorySection } from "@/sections/StorySection";
import { WorkCinemaSection } from "@/sections/WorkCinemaSection";
import { LeadershipSection } from "@/sections/LeadershipSection";
import { RecordSection } from "@/sections/RecordSection";
import { LifeSection } from "@/sections/LifeSection";
import { FinaleSection } from "@/sections/FinaleSection";

export function HomeApp() {
  const mainRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const wakeLenisRef = useRef<(() => void) | null>(null);
  const dockSetterRef = useRef<((id: ChapterId) => void) | null>(null);
  const dockThemeSetterRef = useRef<((dark: boolean) => void) | null>(null);
  const [calOpen, setCalOpen] = useState(false);

  const openCalModal = useCallback(() => setCalOpen(true), []);

  useEffect(() => {
    if (calOpen) {
      lenisRef.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [calOpen]);

  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });

    // Hibernate GPU compositor surfaces & Chromium tile caches for chapters far
    // outside the viewport using content-box-locked content-visibility: hidden.
    // Subtract padding + border so the outer height changes by 0px, and use
    // asymmetric wake (320px) / sleep (520px) margins so boundaries never oscillate.
    let wakeObs: IntersectionObserver | null = null;
    let sleepObs: IntersectionObserver | null = null;
    const chapters = [...document.querySelectorAll<HTMLElement>("main [data-chapter]")];
    const wakeChapter = (el: HTMLElement) => {
      if (el.dataset.offscreen) {
        delete el.dataset.offscreen;
        el.style.containIntrinsicBlockSize = "";
      }
    };
    const sleepChapter = (el: HTMLElement) => {
      if (el.dataset.offscreen === "true") return;
      const rect = el.getBoundingClientRect();
      if (rect.height <= 0) return;
      const cs = window.getComputedStyle(el);
      const padBorderY =
        (parseFloat(cs.paddingTop) || 0) +
        (parseFloat(cs.paddingBottom) || 0) +
        (parseFloat(cs.borderTopWidth) || 0) +
        (parseFloat(cs.borderBottomWidth) || 0);
      const contentH = Math.max(0, rect.height - padBorderY);
      el.style.containIntrinsicBlockSize = `${contentH}px`;
      el.dataset.offscreen = "true";
    };
    const onResizeWake = () => {
      for (const ch of chapters) wakeChapter(ch);
    };

    if (typeof IntersectionObserver !== "undefined" && chapters.length) {
      wakeObs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              wakeChapter(entry.target as HTMLElement);
            }
          }
        },
        { rootMargin: "320px 0px" },
      );
      sleepObs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) {
              sleepChapter(entry.target as HTMLElement);
            }
          }
        },
        { rootMargin: "520px 0px" },
      );
      for (const ch of chapters) {
        wakeObs.observe(ch);
        sleepObs.observe(ch);
      }
      window.addEventListener("resize", onResizeWake, { passive: true });
    }

    // Progressively decode images right before they enter the viewport
    const stopPrewarm = startMediaPrewarm();
    return () => {
      wakeObs?.disconnect();
      sleepObs?.disconnect();
      window.removeEventListener("resize", onResizeWake);
      for (const ch of chapters) wakeChapter(ch);
      stopPrewarm();
    };
  }, []);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let smooth: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    let lenisTickerOn = false;
    let idleFrames = 0;

    const wakeLenis = () => {
      if (!smooth || !tick) return;
      idleFrames = 0;
      if (!lenisTickerOn) {
        lenisTickerOn = true;
        gsap.ticker.add(tick, false, true);
      }
    };

    const sleepLenis = () => {
      if (!lenisTickerOn || !tick) return;
      lenisTickerOn = false;
      gsap.ticker.remove(tick);
    };

    let lastY = window.scrollY || 0;
    let velocityResetTimer = 0;

    const onNativeScroll = () => {
      if (smooth?.isScrolling) return;
      const y = window.scrollY || 0;
      scrollState.velocity = y - lastY;
      scrollState.y = y;
      lastY = y;
      wakeBgFields();
      wakeForegroundShapes();
      if (smooth) wakeLenis();
      window.clearTimeout(velocityResetTimer);
      velocityResetTimer = window.setTimeout(() => {
        scrollState.velocity = 0;
      }, 120);
    };

    window.addEventListener("scroll", onNativeScroll, { passive: true });

    if (!reduced && !isCoarsePointer) {
      // ~25% slower desktop scroll pace with snappy 0.16 lerp; auto-sleeps when idle
      smooth = new Lenis({
        lerp: 0.16,
        wheelMultiplier: 0.75,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = smooth;
      wakeLenisRef.current = wakeLenis;

      smooth.on("scroll", (e: { scroll: number; velocity: number }) => {
        scrollState.y = e.scroll;
        scrollState.velocity = e.velocity;
        wakeBgFields();
        wakeForegroundShapes();
        ScrollTrigger.update();
      });

      tick = (time: number) => {
        if (!smooth || document.hidden) {
          sleepLenis();
          return;
        }
        smooth.raf(time * 1000);
        const settled =
          !smooth.isScrolling &&
          Math.abs(smooth.velocity) < 0.001 &&
          Math.abs(smooth.targetScroll - smooth.animatedScroll) < 0.05;
        if (settled) {
          idleFrames++;
          if (idleFrames > 10) {
            scrollState.velocity = 0;
            sleepLenis();
          }
        } else {
          idleFrames = 0;
        }
      };

      window.addEventListener("wheel", wakeLenis, { passive: true });
      window.addEventListener("keydown", wakeLenis, { passive: true });
      window.addEventListener("resize", wakeLenis, { passive: true });
    }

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

    let refreshTimer = 0;
    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer);
      // Never run a synchronous ScrollTrigger.refresh() mid-scroll — wait until wheel inertia settles
      if (Math.abs(scrollState.velocity) > 0.08) {
        refreshTimer = window.setTimeout(scheduleRefresh, 160);
        return;
      }
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleRefresh);
    }
    window.addEventListener("load", scheduleRefresh, { once: true });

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
              scrollTo: { y: targetEl, offsetY: targetId === "work" ? 0 : 12 },
              duration: 0.85,
              ease: "editorial",
              overwrite: "auto",
            });
          }
        }, 120);
      }
    }

    return () => {
      window.clearTimeout(refreshTimer);
      window.clearTimeout(velocityResetTimer);
      window.removeEventListener("load", scheduleRefresh);
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("wheel", wakeLenis);
      window.removeEventListener("keydown", wakeLenis);
      window.removeEventListener("resize", wakeLenis);
      triggers.forEach((t) => t.kill());
      themeTriggers.forEach((t) => t.kill());
      sleepLenis();
      smooth?.destroy();
      lenisRef.current = null;
      wakeLenisRef.current = null;
    };
  }, []);

  useGSAP(
    () => {
      // Avoid scaling/transforming entire Obsidian sections containing backdrop-filter Glass;
      // inner section timelines handle all chapter motion cleanly without compositing spikes.
    },
    { scope: mainRef },
  );

  const scrollToChapter = useCallback((id: ChapterId) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.dataset.offscreen) {
      delete el.dataset.offscreen;
      el.style.containIntrinsicBlockSize = "";
    }
    dockSetterRef.current?.(id);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (id === "top") window.scrollTo(0, 0);
      else el.scrollIntoView({ behavior: "auto", block: "start" });
    } else if (lenisRef.current) {
      wakeLenisRef.current?.();
      lenisRef.current.scrollTo(id === "top" ? 0 : el, {
        offset: id === "top" || id === "work" ? 0 : -12,
        duration: 0.9,
      });
    } else {
      gsap.to(window, {
        scrollTo: id === "top" ? 0 : { y: el, offsetY: id === "work" ? 0 : 12 },
        duration: 0.85,
        ease: "editorial",
        overwrite: "auto",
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
      <ForegroundShapes />
      <LiquidCursor />

      <main ref={mainRef} id="content" className="relative z-10">
        <HeroSection onScrollToStory={() => scrollToChapter("about")} />
        <StorySection />
        <WorkCinemaSection />
        <LeadershipSection />
        <RecordSection />
        <LifeSection />
        <FinaleSection onOpenCal={openCalModal} />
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
