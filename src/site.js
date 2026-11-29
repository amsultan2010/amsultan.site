import { inject } from "@vercel/analytics";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { initHeroCanvas } from "./canvas.js";
import {
  initGamesArcade,
  initMagneticButtons,
  initMobileDrawer,
  initSegmentedTabs,
} from "./interactions.js";
import "./fonts.css";
import "./styles.css";

inject({ mode: import.meta.env.DEV ? "development" : "production" });
gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis = null;

function initClock() {
  const nodes = document.querySelectorAll("[data-clock]");
  if (!nodes.length) return;
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const update = () => {
    const now = new Date();
    const text = `riyadh ${format.format(now)}`;
    nodes.forEach((node) => {
      node.textContent = text;
      if ("dateTime" in node) node.dateTime = now.toISOString();
    });
  };
  update();
  window.setInterval(update, 30000);
}

function initHeaderState() {
  const header = document.querySelector("[data-header]");
  if (!header || document.body.dataset.page !== "home") return;

  const update = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 36);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function initAnchorLinks() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const id = anchor.getAttribute("href")?.slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -80 });
      } else {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      history.replaceState(null, "", `#${id}`);
    });
  });
}

function playVideoSafe(video) {
  if (!video) return;
  const p = video.play();
  if (p && typeof p.catch === "function") p.catch(() => {});
}

function pauseVideoSafe(video) {
  if (!video) return;
  video.pause();
}

function initShowcaseMediaMobile(allowMotion) {
  const videos = document.querySelectorAll("[data-showcase-video]");
  if (!videos.length || !allowMotion) return () => {};

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) playVideoSafe(entry.target);
        else pauseVideoSafe(entry.target);
      });
    },
    { threshold: 0.35 },
  );

  videos.forEach((v) => observer.observe(v));
  return () => observer.disconnect();
}

function initMotion() {
  const mm = gsap.matchMedia();

  // Reduced motion: ensure everything is immediately visible and calm
  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set("[data-reveal]", { y: 0, autoAlpha: 1 });
    initThemeMorph();
  });

  // Full motion choreography
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const smooth = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.9,
      touchMultiplier: 1.0,
      smoothWheel: true,
    });
    lenis = smooth;
    smooth.on("scroll", ScrollTrigger.update);

    const tick = (time) => smooth.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // 1. Hero entrance & scrubbed depth split
    initHeroMotion();

    // 2. Editorial aperture clip-path reveal
    const aperture = document.querySelector("[data-aperture]");
    if (aperture) {
      const img = aperture.querySelector("img");
      gsap.fromTo(
        aperture,
        { clipPath: "inset(8% 6% 8% 6% round 24px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 20px)",
          ease: "none",
          scrollTrigger: {
            trigger: aperture,
            start: "top 92%",
            end: "top 24%",
            scrub: 0.6,
          },
        },
      );
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.12, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: aperture,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      }
    }

    // 3. Kinetic SplitText headings
    document.querySelectorAll("[data-split-heading]").forEach((heading) => {
      const split = new SplitText(heading, { type: "words", mask: "words" });
      gsap.from(split.words, {
        yPercent: 105,
        opacity: 0,
        duration: 0.72,
        stagger: 0.055,
        ease: "power3.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 88%",
          once: true,
        },
      });
    });

    // 4. Batched reveals for content rows & cards
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 96%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          autoAlpha: 1,
          duration: 0.64,
          stagger: 0.055,
          ease: "power3.out",
          overwrite: true,
        });
      },
    });

    // 5. Subtle parallax on places-lived photography
    document.querySelectorAll("[data-parallax] img").forEach((img) => {
      gsap.fromTo(
        img,
        { scale: 1.1, yPercent: -5 },
        {
          scale: 1.1,
          yPercent: 5,
          ease: "none",
          scrollTrigger: {
            trigger: img.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );
    });

    // 6. Scroll theme morph (Obsidian Dark <-> Crisp Chalk Light)
    initThemeMorph();

    // Refresh after fonts settle
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      gsap.ticker.remove(tick);
      smooth.destroy();
      if (lenis === smooth) lenis = null;
    };
  });

  // Desktop-only pinned multi-step video showcase (graceful vertical stack on mobile)
  mm.add("(min-width: 961px) and (prefers-reduced-motion: no-preference)", () => {
    return initPinnedShowcase();
  });

  mm.add("(max-width: 960px)", () => {
    const allow = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return initShowcaseMediaMobile(allow);
  });
}

function initHeroMotion() {
  const hero = document.querySelector(".hero");
  const leftWord = document.querySelector("[data-hero-left]");
  const rightWord = document.querySelector("[data-hero-right]");
  const portrait = document.querySelector("[data-hero-portrait]");
  const sub = document.querySelector("[data-hero-sub]");
  const cta = document.querySelector("[data-hero-cta]");
  if (!hero || !leftWord || !rightWord) return;

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from([leftWord, rightWord], {
    y: 36,
    opacity: 0,
    duration: 0.8,
    stagger: 0.08,
  })
    .from(
      portrait,
      {
        scale: 0.88,
        opacity: 0,
        duration: 0.72,
      },
      "-=0.58",
    )
    .from(
      [sub, cta],
      {
        y: 18,
        opacity: 0,
        duration: 0.62,
        stagger: 0.08,
      },
      "-=0.45",
    );

  // Scrubbed horizontal counter-drift as user scrolls out of the hero
  gsap.to(leftWord, {
    xPercent: -10,
    ease: "none",
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: 0.6,
    },
  });

  gsap.to(rightWord, {
    xPercent: 10,
    ease: "none",
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: 0.6,
    },
  });

  if (portrait) {
    gsap.to(portrait, {
      scale: 1.14,
      yPercent: -8,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      },
    });
  }
}

function initPinnedShowcase() {
  const pinEl = document.querySelector("[data-showcase-pin]");
  const buttons = [...document.querySelectorAll("[data-chapter-btn]")];
  const slides = [...document.querySelectorAll(".work-slide")];
  const railFill = document.querySelector("[data-rail-fill]");
  if (!pinEl || !buttons.length || !slides.length) return () => {};

  let activeIndex = 0;

  const setActive = (index) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    if (clamped === activeIndex && slides[clamped].classList.contains("is-active")) {
      return;
    }
    activeIndex = clamped;

    buttons.forEach((btn, i) => {
      const on = i === clamped;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });

    slides.forEach((slide, i) => {
      const on = i === clamped;
      slide.classList.toggle("is-active", on);
      const video = slide.querySelector("[data-showcase-video]");
      if (video) {
        if (on) playVideoSafe(video);
        else pauseVideoSafe(video);
      }
    });
  };

  // Start first video when showcase enters viewport
  const st = ScrollTrigger.create({
    trigger: pinEl,
    start: "top 12%",
    end: () => `+=${slides.length * 460}`,
    pin: true,
    scrub: 0.5,
    anticipatePin: 1,
    onEnter: () => setActive(activeIndex),
    onLeave: () => {
      slides.forEach((s) => pauseVideoSafe(s.querySelector("[data-showcase-video]")));
    },
    onEnterBack: () => {
      playVideoSafe(slides[activeIndex]?.querySelector("[data-showcase-video]"));
    },
    onUpdate: (self) => {
      if (railFill) {
        const scale = Math.max(1 / slides.length, self.progress);
        railFill.style.transform = `scaleY(${scale.toFixed(4)})`;
      }
      const next = Math.min(slides.length - 1, Math.floor(self.progress * slides.length));
      setActive(next);
    },
  });

  // Click any chapter button to scroll smoothly to its pinned progress
  const clickHandlers = buttons.map((btn, i) => {
    const handler = () => {
      const targetProgress = (i + 0.15) / slides.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      setActive(i);
      if (lenis) lenis.scrollTo(targetY);
      else window.scrollTo({ top: targetY, behavior: "smooth" });
    };
    btn.addEventListener("click", handler);
    return { btn, handler };
  });

  return () => {
    clickHandlers.forEach(({ btn, handler }) => btn.removeEventListener("click", handler));
    st.kill();
  };
}

function initThemeMorph() {
  const lightSections = document.querySelectorAll('[data-theme="light"]');
  if (!lightSections.length) return;

  const firstLight = lightSections[0];
  const lastLight = lightSections[lightSections.length - 1];

  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const setSurface = (surface) => {
    document.body.dataset.surface = surface;
    if (themeMeta) {
      themeMeta.setAttribute("content", surface === "light" ? "#f5f4f0" : "#090a0d");
    }
  };

  ScrollTrigger.create({
    trigger: firstLight,
    endTrigger: lastLight,
    start: "top 30%",
    end: "bottom 58%",
    refreshPriority: -1,
    onEnter: () => setSurface("light"),
    onEnterBack: () => setSurface("light"),
    onLeave: () => setSurface("dark"),
    onLeaveBack: () => setSurface("dark"),
  });
}

// Initialize everything
initClock();
initHeaderState();
initMobileDrawer();
initMagneticButtons();
initSegmentedTabs(() => ScrollTrigger.refresh());
initGamesArcade();
initHeroCanvas(document.getElementById("hero-canvas"));
initMotion();
initAnchorLinks();
