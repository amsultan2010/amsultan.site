import { useEffect, useRef, useState } from "react";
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
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<ChapterId>("top");
  const [compact, setCompact] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 639px)").matches : false,
  );

  useEffect(() => {
    registerSetter(setActive);
    // Toggle theme tokens via class on the nav node only — zero React re-renders
    // and never mutates documentElement (which Glisse observes globally).
    registerThemeSetter((dark: boolean) => {
      navRef.current?.classList.toggle("dock-over-dark", dark);
    });
  }, [registerSetter, registerThemeSetter]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = () => setCompact(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const items = compact ? MOBILE_ITEMS : DESKTOP_ITEMS;
  const value = compact ? mapMobileActive(active) : active;

  return (
    <nav
      ref={navRef}
      aria-label="page chapters"
      data-glisse-refraction="off"
      className="glass-dock-wrap"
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
