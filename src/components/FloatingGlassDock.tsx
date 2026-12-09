import { useEffect, useState } from "react";
import { TabBar } from "glisse";
import {
  AwardIcon,
  BookOpenIcon,
  BriefcaseIcon,
  ChatIcon,
  CompassIcon,
  HomeIcon,
  UsersIcon,
} from "@/components/Icons";

export type ChapterId = "top" | "about" | "work" | "leadership" | "record" | "life" | "contact";

const DESKTOP_ITEMS = [
  { value: "top", label: "top", icon: <HomeIcon /> },
  { value: "about", label: "story", icon: <BookOpenIcon /> },
  { value: "work", label: "work", icon: <BriefcaseIcon /> },
  { value: "leadership", label: "lead", icon: <UsersIcon /> },
  { value: "record", label: "record", icon: <AwardIcon /> },
  { value: "life", label: "life", icon: <CompassIcon /> },
  { value: "contact", label: "chat", icon: <ChatIcon /> },
];

const MOBILE_ITEMS = [
  { value: "top", label: "top", icon: <HomeIcon /> },
  { value: "work", label: "work", icon: <BriefcaseIcon /> },
  { value: "record", label: "record", icon: <AwardIcon /> },
  { value: "life", label: "life", icon: <CompassIcon /> },
  { value: "contact", label: "chat", icon: <ChatIcon /> },
];

function mapMobileActive(id: ChapterId): ChapterId {
  if (id === "about") return "top";
  if (id === "leadership") return "work";
  return id;
}

export function FloatingGlassDock({
  registerSetter,
  registerThemeSetter,
  onNavigate,
}: {
  registerSetter: (setter: (id: ChapterId) => void) => void;
  registerThemeSetter: (setter: (dark: boolean) => void) => void;
  onNavigate: (id: ChapterId) => void;
}) {
  const [active, setActive] = useState<ChapterId>("top");
  const [overDark, setOverDark] = useState(false);
  const [compact, setCompact] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 639px)").matches : false,
  );

  useEffect(() => {
    registerSetter(setActive);
    registerThemeSetter(setOverDark);
  }, [registerSetter, registerThemeSetter]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = () => setCompact(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const isDark = overDark;
  const items = compact ? MOBILE_ITEMS : DESKTOP_ITEMS;
  const value = compact ? mapMobileActive(active) : active;

  return (
    <nav
      aria-label="page chapters"
      className="glass-dock-wrap"
      style={
        {
          // Never mutate data-theme dynamically on scroll — Glisse watches data-theme
          // globally via MutationObserver and synchronously repaints every Glass element!
          "--lg-foreground": isDark ? "rgba(239, 236, 228, 0.88)" : "rgba(15, 15, 14, 0.84)",
          "--lg-muted": isDark ? "rgba(239, 236, 228, 0.64)" : "rgba(15, 15, 14, 0.56)",
          "--lg-fill": isDark ? "#ffffff" : "#0f0f0e",
          "--lg-tab-selected": isDark ? "#ffffff" : "#0f0f0e",
          "--lg-glass": isDark ? "rgb(255 255 255 / 0.10)" : "rgb(255 255 255 / 0.18)",
          "--lg-field-glass": isDark ? "rgb(255 255 255 / 0.09)" : "rgb(255 255 255 / 0.16)",
          "--lg-glass-active": isDark ? "rgb(255 255 255 / 0.20)" : "rgb(255 255 255 / 0.30)",
          "--lg-selection": isDark ? "rgba(255, 255, 255, 0.16)" : "rgba(15, 15, 14, 0.09)",
          "--lg-tab-selection": isDark ? "rgba(255, 255, 255, 0.16)" : "rgba(15, 15, 14, 0.09)",
          "--lg-tab-vivid": isDark ? "#fff 18%" : "#000 8%",
          "--lg-tab-well": "transparent",
          "--lg-field-outline": isDark ? "rgba(255, 255, 255, 0.18)" : "rgba(0, 0, 0, 0.08)",
          "--lg-field-shade": isDark ? "rgba(0, 0, 0, 0.22)" : "rgba(0, 0, 0, 0.07)",
          "--lg-blur": "1.25px",
          "--lg-saturate": 1.85,
          "--lg-glass-bend": 2.45,
          "--lg-glass-dispersion": 0.72,
          "--lg-rim-shine": 1,
        } as React.CSSProperties
      }
    >
      <TabBar
        aria-label="jump to section"
        value={value}
        onValueChange={(val) => onNavigate(val as ChapterId)}
        items={items}
      />
    </nav>
  );
}
