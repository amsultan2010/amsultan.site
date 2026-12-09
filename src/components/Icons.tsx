export function ArrowUpRightIcon({ className = "size-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12 12 4M6.5 4H12v5.5" />
    </svg>
  );
}

export function ArrowDownIcon({ className = "size-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4.5v15m0 0-6-6m6 6 6-6" />
    </svg>
  );
}

export function PinIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

export function ResumeDocIcon() {
  return (
    <svg className="size-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 3.5h7.2L19 8.3V20.5H7z" />
      <path d="M14.1 3.6V8.4H19M9.2 12.5h5.6M9.2 16h5.6" />
    </svg>
  );
}

export function LinkChainIcon({ className = "size-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M10.2 13.6a3.6 3.6 0 0 0 5.2.4l1.7-1.7a3.6 3.6 0 0 0-5.1-5.1l-1 1" />
      <path d="M13.8 10.4a3.6 3.6 0 0 0-5.2-.4l-1.7 1.7a3.6 3.6 0 0 0 5.1 5.1l1-1" />
    </svg>
  );
}

export function CalendarIcon() {
  return (
    <svg className="size-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="4" y="5" width="16" height="14.5" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M4 10h16" />
    </svg>
  );
}

export function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.75 10.6 12 4.75l7.25 5.85v7.4a1.75 1.75 0 0 1-1.75 1.75h-11A1.75 1.75 0 0 1 4.75 18v-7.4Z" />
      <path d="M9.75 19.75v-4.5a2.25 2.25 0 0 1 4.5 0v4.5" />
    </svg>
  );
}

export function BookOpenIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.75" y="4.75" width="14.5" height="14.5" rx="3.25" />
      <path d="M8.5 9.25h7M8.5 12.5h7M8.5 15.75h4.25" />
    </svg>
  );
}

export function BriefcaseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.25" y="7.5" width="15.5" height="11.75" rx="3" />
      <path d="M9 7.5V6a1.75 1.75 0 0 1 1.75-1.75h2.5A1.75 1.75 0 0 1 15 6v1.5" />
      <path d="M4.5 12.25h15" />
    </svg>
  );
}

export function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4.5 14.1 9.1l5 .55-3.75 3.35 1.05 4.95L12 15.4l-4.4 2.55 1.05-4.95L4.9 9.65l5-.55L12 4.5Z" />
    </svg>
  );
}

export function AwardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.25 4.75h9.5v5.5a4.75 4.75 0 0 1-9.5 0v-5.5Z" />
      <path d="M7.25 6.75H5a1.75 1.75 0 0 0-1.75 1.75v.5A2.75 2.75 0 0 0 6 11.75h1.5" />
      <path d="M16.75 6.75H19a1.75 1.75 0 0 1 1.75 1.75v.5A2.75 2.75 0 0 1 18 11.75h-1.5" />
      <path d="M12 15v4.25M8.75 19.25h6.5" />
    </svg>
  );
}

export function CompassIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" />
      <path d="m14.85 9.15-1.55 4.15-4.15 1.55 1.55-4.15 4.15-1.55Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 11.5a7 7 0 1 1 3.1 5.8L4.75 19l1.05-3.1A6.9 6.9 0 0 1 5 11.5Z" />
      <circle cx="9.75" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12.25" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.75" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GlobeIcon() {
  return (
    <svg className="size-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" />
    </svg>
  );
}

export function CodeIcon() {
  return (
    <svg className="size-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = "size-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
    </svg>
  );
}

export function DownloadIcon({ className = "size-full" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
    </svg>
  );
}
