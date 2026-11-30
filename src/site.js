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
 * Uses scrub: true with Lenis + single force3D track tween + subtle containerAnimation media parallax.
 */
function initHorizontalWorkCinema() {
  const pin = document.querySelector("[data-hscroll-pin]");
  const track = document.querySelector("[data-hscroll-track]");
  const fill = document.querySelector("[data-hscroll-fill]");
  if (!pin || !track) return () => {};

  const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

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
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (fill) {
          const s = Math.max(0.08, self.progress);
          fill.style.transform = `scaleX(${s.toFixed(4)})`;
        }
      },
    },
  });

  const mediaTweens = [...track.querySelectorAll("[data-hcard]")].map((card) => {
    const img = card.querySelector("[data-hmedia]");
    if (!img) return null;
    return gsap.fromTo(
      img,
      { xPercent: -3.5, scale: 1.08 },
      {
        xPercent: 3.5,
        scale: 1.08,
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: card,
          containerAnimation: horizontalTween,
          start: "left right",
          end: "right left",
          scrub: true,
        },
      },
    );
  }).filter(Boolean);

  return () => {
    mediaTweens.forEach((t) => {
      t.scrollTrigger?.kill();
      t.kill();
    });
    gsap.set(track.querySelectorAll("[data-hmedia]"), { clearProps: "transform" });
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
          apertureImg,
          { scale: 1.06, yPercent: -2 },
          {
            scale: 1,
            yPercent: 4,
            ease: "none",
            force3D: true,
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          },
        );
      }
    }

    // 2. Scrubbed Bio Illumination + Hairline Rule Draws
    initScrubBio();
    document.querySelectorAll("[data-draw-line]").forEach((line) => {
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: { trigger: line, start: "top 90%", once: true },
        },
      );
    });

    // 3. SplitText Word & Character Reveals (reverted on cleanup)
    const splits = [];
    const initSplits = () => {
      document.querySelectorAll("[data-split-heading]").forEach((heading) => {
        const split = new SplitText(heading, { type: "words", mask: "words" });
        splits.push(split);
        gsap.from(split.words, {
          yPercent: 105,
          opacity: 0,
          duration: 0.56,
          stagger: 0.045,
          ease: "power3.out",
          scrollTrigger: { trigger: heading, start: "top 93%", once: true },
        });
      });

      document.querySelectorAll("[data-split-chars]").forEach((heading) => {
        const split = new SplitText(heading, { type: "chars", mask: "chars" });
        splits.push(split);
        gsap.from(split.chars, {
          yPercent: 108,
          rotateZ: 2.5,
          opacity: 0,
          duration: 0.62,
          stagger: 0.022,
          ease: "power3.out",
          scrollTrigger: { trigger: heading, start: "top 92%", once: true },
        });
      });

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) initSplits();
      });
    } else {
      initSplits();
    }

    // 4. Batched Reveals for Leadership, Record, Life & Finale
    ScrollTrigger.batch("[data-reveal]", {
      start: "top 94%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          autoAlpha: 1,
          duration: 0.46,
          stagger: 0.04,
          ease: "power3.out",
          overwrite: true,
        });
      },
    });

    // Subpage entrance
    const subEnter = document.querySelectorAll("[data-enter]");
    if (subEnter.length) {
      gsap.fromTo(
        subEnter,
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.54, stagger: 0.045, ease: "power3.out" },
      );
    }

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      splits.forEach((s) => s.revert());
      gsap.ticker.remove(tick);
      smooth.destroy();
      if (lenis === smooth) lenis = null;
    };
  });

  // Desktop Pinned Horizontal Scroll Cinema
  mm.add("(min-width: 961px) and (prefers-reduced-motion: no-preference)", () => {
    const cleanup = initHorizontalWorkCinema();
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return cleanup;
  });
}

initClock();
initBgField(document.getElementById("bg-field"));
initAutoLoopArcade();
initMotion();
initAnchorLinks();
