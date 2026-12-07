import { useEffect, useState } from "react";

export function RiyadhClock({ className = "" }: { className?: string }) {
  const [label, setLabel] = useState("riyadh --:--");
  const [iso, setIso] = useState<string | undefined>(undefined);

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Riyadh",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => {
      const now = new Date();
      setLabel(`riyadh ${formatter.format(now)}`);
      setIso(now.toISOString());
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <time dateTime={iso} aria-label="current time in riyadh" className={`tabular-nums-strict ${className}`}>
      {label}
    </time>
  );
}
