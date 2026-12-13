/**
 * Viewport-ahead off-thread image decoding:
 * - Preserves native `loading="lazy"` so far-offscreen images stay unloaded (0 MB RAM)
 * - Decodes images right before they enter the viewport (`rootMargin: 900px`) to prevent
 *   first-scroll decode hitches without pinning decoded bitmaps in JS keepalive arrays.
 */
export function startMediaPrewarm(): () => void {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData || typeof IntersectionObserver === "undefined") return () => {};

  const imgs = [...document.querySelectorAll<HTMLImageElement>("main img")];
  if (!imgs.length) return () => {};

  const obs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const img = entry.target as HTMLImageElement;
        obs.unobserve(img);
        img.decoding = "async";
        if (img.complete && img.naturalWidth > 0) {
          if (typeof img.decode === "function") img.decode().catch(() => {});
        } else {
          img.addEventListener(
            "load",
            () => {
              if (typeof img.decode === "function") img.decode().catch(() => {});
            },
            { once: true },
          );
        }
      }
    },
    { rootMargin: "900px 0px" },
  );

  for (const img of imgs) obs.observe(img);

  return () => {
    obs.disconnect();
  };
}
