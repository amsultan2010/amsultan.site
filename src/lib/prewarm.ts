const DECODED_KEEPALIVE: HTMLImageElement[] = [];

function scheduleIdle(fn: () => void, timeout = 140): number {
  const ric = window.requestIdleCallback as
    | ((cb: IdleRequestCallback, opts?: IdleRequestOptions) => number)
    | undefined;
  if (ric) return ric(() => fn(), { timeout });
  return window.setTimeout(fn, 24);
}

function decodeImgElement(img: HTMLImageElement): Promise<void> {
  if (img.loading === "lazy") {
    img.loading = "eager";
  }
  img.decoding = "async";

  if (img.complete && img.naturalWidth > 0) {
    return typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const done = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", () => resolve(), { once: true });
  });
}

function decodeUrl(url: string): Promise<void> {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    const finish = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(() => {
          DECODED_KEEPALIVE.push(img);
          resolve();
        });
      } else {
        DECODED_KEEPALIVE.push(img);
        resolve();
      }
    };
    if (img.complete) finish();
    else {
      img.onload = finish;
      img.onerror = () => resolve();
    }
  });
}

/**
 * Progressively fetches and off-thread decodes all below-the-fold images and
 * video posters in top-to-bottom DOM order during idle slices right after first
 * paint — eliminating first-scroll JPEG/PNG decode & GPU upload hitches without
 * hurting initial LCP.
 */
export function startMediaPrewarm(): () => void {
  let cancelled = false;
  let startTimer = 0;

  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return () => {};

  const run = async () => {
    if (cancelled) return;
    const mainImgs = [...document.querySelectorAll<HTMLImageElement>("main img")];
    const posterUrls = [
      ...new Set(
        [...document.querySelectorAll<HTMLVideoElement>("main video[poster]")]
          .map((v) => v.getAttribute("poster"))
          .filter((p): p is string => Boolean(p)),
      ),
    ];

    // Warm in small batches of 3 across idle slices so main thread stays silky
    const batchSize = 3;
    for (let i = 0; i < mainImgs.length; i += batchSize) {
      if (cancelled) return;
      const slice = mainImgs.slice(i, i + batchSize);
      await new Promise<void>((res) => {
        scheduleIdle(() => {
          if (cancelled) {
            res();
            return;
          }
          Promise.all(slice.map(decodeImgElement)).finally(res);
        }, 140);
      });
    }

    for (let i = 0; i < posterUrls.length; i += batchSize) {
      if (cancelled) return;
      const slice = posterUrls.slice(i, i + batchSize);
      await new Promise<void>((res) => {
        scheduleIdle(() => {
          if (cancelled) {
            res();
            return;
          }
          Promise.all(slice.map(decodeUrl)).finally(res);
        }, 180);
      });
    }
  };

  // Start ~180ms after mount so Hero first paint & entrance timeline finish cleanly first
  startTimer = window.setTimeout(() => {
    if (!cancelled) void run();
  }, 180);

  return () => {
    cancelled = true;
    window.clearTimeout(startTimer);
  };
}
