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

const DARK_CHAPTERS = new Set<ChapterId>(["work", "record", "contact"]);

const CHAPTER_ITEMS = [
  { value: "top", label: "top", icon: <HomeIcon /> },
  { value: "about", label: "story", icon: <BookOpenIcon /> },
  { value: "work", label: "work", icon: <BriefcaseIcon /> },
  { value: "leadership", label: "lead", icon: <UsersIcon /> },
  { value: "record", label: "record", icon: <AwardIcon /> },
  { value: "life", label: "life", icon: <CompassIcon /> },
  { value: "contact", label: "chat", icon: <ChatIcon /> },
];

export function FloatingGlassDock({
  active,
  onNavigate,
}: {
  active: ChapterId;
  onNavigate: (id: ChapterId) => void;
}) {
  const isDark = DARK_CHAPTERS.has(active);

  return (
    <nav
      aria-label="page chapters"
      className="glass-dock-wrap"
      data-theme={isDark ? "dark" : "light"}
    >
      <TabBar
        aria-label="jump to section"
        value={active}
        onValueChange={(val) => onNavigate(val as ChapterId)}
        items={CHAPTER_ITEMS}
      />
    </nav>
  );
}
