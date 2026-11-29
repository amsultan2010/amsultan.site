import { animate, spring } from "motion";

const finePointer = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const motionAllowed = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Spring-driven magnetic pull on primary CTAs (fine pointers + motion allowed).
 */
export function initMagneticButtons() {
  if (!finePointer() || !motionAllowed()) return;

  const buttons = document.querySelectorAll("[data-magnetic]");
  buttons.forEach((btn) => {
    const strength = 0.22;

    const onMove = (event) => {
      const rect = btn.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
      animate(
        btn,
        { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)` },
        { duration: 0.28, easing: [0.23, 1, 0.32, 1] },
      );
    };

    const onLeave = () => {
      animate(
        btn,
        { transform: "translate3d(0px, 0px, 0)" },
        { type: spring, stiffness: 320, damping: 22, mass: 0.6 },
      );
    };

    btn.addEventListener("pointermove", onMove);
    btn.addEventListener("pointerleave", onLeave);
  });
}

/**
 * Connected segmented tabs with clip-path active indicator & full keyboard nav.
 */
export function initSegmentedTabs(onSwitch) {
  const containers = document.querySelectorAll("[data-tabs]");
  containers.forEach((container) => {
    const tabs = [...container.querySelectorAll("[role='tab']")];
    if (!tabs.length) return;

    const activate = (index, focusTab = false) => {
      container.dataset.activeIndex = String(index);
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", selected ? "true" : "false");
        tab.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute("aria-controls"));
        if (!panel) return;
        panel.hidden = !selected;
        if (selected && motionAllowed()) {
          const rows = panel.querySelectorAll(".editorial-row");
          rows.forEach((row, idx) => {
            animate(
              row,
              {
                opacity: [0, 1],
                transform: ["translateY(10px)", "translateY(0px)"],
              },
              {
                duration: 0.24,
                delay: idx * 0.035,
                easing: [0.23, 1, 0.32, 1],
              },
            );
          });
        }
      });
      if (focusTab) tabs[index].focus();
      onSwitch?.();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(i, false));
      tab.addEventListener("keydown", (event) => {
        let next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown")
          next = (i + 1) % tabs.length;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp")
          next = (i - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        activate(next, true);
      });
    });

    const initial = Math.max(
      tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"),
      0,
    );
    container.dataset.activeIndex = String(initial);
  });
}

/**
 * Origin-aware mobile navigation drawer with Escape & link-click dismissal.
 */
export function initMobileDrawer() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-menu-drawer]");
  if (!toggle || !drawer) return;

  let closeTimer = null;

  const setOpen = (open) => {
    window.clearTimeout(closeTimer);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "close menu" : "open menu");

    if (open) {
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add("is-open"));
    } else {
      drawer.classList.remove("is-open");
      closeTimer = window.setTimeout(() => {
        drawer.hidden = true;
      }, 240);
    }
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  drawer.querySelectorAll("[data-drawer-link]").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
}

/**
 * Lazy hover-to-play MP4 gameplay previews for the 8 games in the arcade grid.
 */
export function initGamesArcade() {
  if (!finePointer() || !motionAllowed()) return;

  const cards = document.querySelectorAll("[data-arcade-video]");
  cards.forEach((card) => {
    const src = card.dataset.arcadeVideo;
    const media = card.querySelector(".arcade-media");
    if (!src || !media) return;

    let video = null;

    const startPreview = () => {
      if (!video) {
        video = document.createElement("video");
        video.src = src;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "none";
        video.setAttribute("aria-hidden", "true");
        media.appendChild(video);
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => card.classList.add("is-playing"))
          .catch(() => {});
      } else {
        card.classList.add("is-playing");
      }
    };

    const stopPreview = () => {
      card.classList.remove("is-playing");
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
    };

    card.addEventListener("pointerenter", startPreview);
    card.addEventListener("pointerleave", stopPreview);
    card.addEventListener("focus", startPreview);
    card.addEventListener("blur", stopPreview);
  });
}
