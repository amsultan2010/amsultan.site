import { useEffect, useState } from "react";
import { Button, Modal, Spinner } from "glisse";
import { ArrowUpRightIcon, CalendarIcon } from "@/components/Icons";
import { HERO_DATA } from "@/data/portfolio";

const CAL_EMBED_URL = `${HERO_DATA.calHref}?embed=true&theme=dark&layout=month_view`;

/**
 * Floating Liquid Glass booking window embedding cal.com/amsultan2010 natively.
 * - Lazy-mounts the iframe only on first open (0 bytes / 0ms cost on page load).
 * - Applies data-glisse-refraction="off" directly on <Modal> so it stays 60-120fps even if portaled.
 * - Includes an "open in new tab" escape hatch in the modal header bar.
 */
export function CalBookingModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [hasOpened, setHasOpened] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (open) setHasOpened(true);
  }, [open]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      dismissible
      data-theme="dark"
      data-glisse-refraction="off"
      data-lenis-prevent=""
      style={
        {
          "--lg-modal-width": "min(980px, calc(100vw - 24px))",
          "--lg-modal-height": "min(760px, calc(100dvh - 48px))",
          "--lg-modal-radius": "26px",
          "--lg-surface": "rgb(14 14 18 / 0.88)",
          "--lg-scrim-over": "rgb(0 0 0 / 0.62)",
          "--lg-blur": "18px",
        } as React.CSSProperties
      }
    >
      <Modal.Header>
        <Modal.Close aria-label="close booking window" />
        <Modal.Title>
          <span className="inline-flex items-center gap-2 font-sans-display font-semibold text-[0.95rem] tracking-[-0.015em] text-[#efece4]">
            <span className="size-4 inline-flex items-center justify-center opacity-80">
              <CalendarIcon />
            </span>
            <span>book a coffee chat</span>
          </span>
        </Modal.Title>
        <Modal.Action>
          <Button
            variant="glass"
            size="sm"
            icon={<ArrowUpRightIcon />}
            onClick={() => window.open(HERO_DATA.calHref, "_blank", "noopener,noreferrer")}
            aria-label="open cal.com in new tab"
            className="font-sans-display"
          >
            new tab
          </Button>
        </Modal.Action>
      </Modal.Header>

      <Modal.Body className="!p-0 !pt-[48px] relative flex flex-col bg-[#0d0d10]">
        {hasOpened && (
          <div className="relative w-full h-[min(680px,calc(100dvh-104px))] min-h-[480px]">
            {!loaded && (
              <div
                aria-live="polite"
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[#efece4]/78 font-sans-display text-[0.95rem]"
              >
                <Spinner size="md" />
                <span>loading cal.com/amsultan2010…</span>
              </div>
            )}

            <iframe
              title="book a coffee chat with abdullah sultan on cal.com"
              src={CAL_EMBED_URL}
              onLoad={() => setLoaded(true)}
              allow="payment"
              className={`block size-full border-0 bg-[#0d0d10] transition-opacity duration-300 ${
                loaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
