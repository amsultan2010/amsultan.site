import { GlassCard, GlassTabs } from "@/components/liquid-glass";

export type ChapterId = "top" | "about" | "work" | "leadership" | "record" | "life" | "contact";

const CHAPTER_OPTIONS: readonly { value: ChapterId; label: string }[] = [
  { value: "top", label: "top" },
  { value: "about", label: "story" },
  { value: "work", label: "work" },
  { value: "leadership", label: "lead" },
  { value: "record", label: "record" },
  { value: "life", label: "life" },
  { value: "contact", label: "chat" },
];

const DARK_CHAPTERS = new Set<ChapterId>(["work", "record", "contact"]);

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
      data-chapter-theme={isDark ? "dark" : "light"}
    >
      <GlassCard
        live
        blur={6}
        tint={isDark ? 0.56 : 0.62}
        className="rounded-full px-1.5 py-1.5"
      >
        <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <GlassTabs<ChapterId>
            aria-label="jump to section"
            value={active}
            onValueChange={onNavigate}
            options={CHAPTER_OPTIONS}
            size="sm"
            className="bg-black/[0.04] dark:bg-white/[0.07]"
            highlightClassName="bg-white text-neutral-950 dark:bg-white/20 dark:text-white"
          />
        </div>
      </GlassCard>
    </nav>
  );
}
