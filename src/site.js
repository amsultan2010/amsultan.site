import { inject } from "@vercel/analytics";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { initBgField } from "./bg-field.js";
import "./fonts.css";
import "./styles.css";

inject({ mode: import.meta.env.DEV ? "development" : "production" });
gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis = null;

function motionOk() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

function initAnchorLinks() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const id = anchor.getAttribute("href")?.slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -16 });
      else target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    });
  });
}

function initAutoLoopArcade() {
  const videos = document.querySelectorAll("[data-arcade-loop]");
  if (!videos.length) return;

  if (!motionOk()) {
    videos.forEach((v) => pauseVideoSafe(v));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) playVideoSafe(entry.target);
        else pauseVideoSafe(entry.target);
      });
    },
    { rootMargin: "120px 0px", threshold: 0.05 },
  );

  videos.forEach((v) => observer.observe(v));
}

function initScrubBio() {
  const el = document.querySelector("[data-scrub-bio]");
  if (!el) return;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeValue && node.nodeValue.trim().length > 0 && !node.parentElement.closest(".inline")) {
      textNodes.push(node);
    }
  }

  textNodes.forEach((textNode) => {
    const frag = document.createDocumentFragment();
    const parts = textNode.nodeValue.split(/(\s+)/);
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
      } else {
        const span = document.createElement("span");
        span.className = "bio-token";
        span.textContent = part;
        frag.appendChild(span);
      }
    });
    textNode.parentNode.replaceChild(frag, textNode);
  });

  const ordered = [...el.querySelectorAll(".bio-token, .inline")];
  if (!ordered.length) return;

  gsap.fromTo(
    ordered,
    { opacity: 0.22 },
    {
      opacity: 1,
      stagger: 0.04,
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top 84%",
        end: "bottom 52%",
        scrub: true, // direct 1:1 sync with Lenis (zero double-smoothing lag)
      },
    },
  );
}

/**
 * Desktop Pinned Horizontal Scroll Cinema — zero double-scrub lag:
 * Uses scrub: true with Lenis + single force3D track tween (no nested scrub triggers).
 */
function initHorizontalWorkCinema() {
  const pin = document.querySelector("[data-hscroll-pin]");
  const track = document.querySelector("[data-hscroll-track]");
  const fill = document.querySelector("[data-hscroll-fill]");
  if (!pin || !track) return () => {};

  const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);

  const horizontalTween = gsap.to(track, {
    x: () => -getDistance(),
    ease: "none",
    force3D: true,
    scrollTrigger: {
      trigger: pin,
      start: "top top",
      end: () => `+=${Math.max(1000, getDistance())}`,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      fastScrollEnd: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (fill) {
          const s = Math.max(0.08, self.progress);
          fill.style.transform = `scaleX(${s.toFixed(4)})`;
        }
      },
    },
  });

  return () => {
    horizontalTween.scrollTrigger?.kill();
    horizontalTween.kill();
  };
}

function initMotion() {
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set("[data-reveal], [data-enter]", { y: 0, autoAlpha: 1 });
  });

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const smooth = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1.0,
      touchMultiplier: 1.0,
      smoothWheel: true,
    });
    lenis = smooth;
    smooth.on("scroll", ScrollTrigger.update);

    const tick = (time) => smooth.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // 1. Hero Entrance (Straight portrait) + Stage Banner Scroll Rise
    const hero = document.querySelector(".hero");
    const leftWord = document.querySelector("[data-hero-left]");
    const rightWord = document.querySelector("[data-hero-right]");
    const portrait = document.querySelector("[data-hero-portrait]");
    const pen = document.querySelector(".sig-pen");
    const sub = document.querySelector("[data-hero-sub]");
    const cta = document.querySelector("[data-hero-cta]");
    const down = document.querySelector("[data-hero-down]");
    const aperture = document.querySelector("[data-aperture]");
    const apertureImg = aperture?.querySelector("img");

    if (hero && leftWord && rightWord) {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(portrait, { scale: 0.92, opacity: 0, duration: 0.6 })
        .from([leftWord, rightWord], { y: 26, opacity: 0, duration: 0.68, stagger: 0.06 }, "-=0.45")
        .fromTo(pen, { scaleX: 0 }, { scaleX: 1, duration: 0.58 }, "-=0.38")
        .from([sub, cta], { y: 14, opacity: 0, duration: 0.5, stagger: 0.06 }, "-=0.38")
        .from(aperture, { y: 20, opacity: 0, scale: 0.98, duration: 0.65 }, "-=0.38")
        .from(down, { y: 10, opacity: 0, duration: 0.45 }, "-=0.28");

      if (apertureImg) {
        gsap.fromTo(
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
initSegmentedTabs(() => ScrollTrigger.refresh());
initGamesArcade();
initHeroCanvas(document.getElementById("hero-canvas"));
initMotion();
initAnchorLinks();
