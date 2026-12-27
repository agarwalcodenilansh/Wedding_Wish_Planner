import React from "react";

// Delicate fine-line icons styled in muted taupe/olive (#1A1714 / #C9BBA3)
// matching the reference image's chapel, toast, dinner cloche, disco ball, and botanicals.

export function VenueChapelIcon({ className = "h-8 w-8 text-[#1A1714]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Steeple / Cross */}
      <path d="M24 4v7" />
      <path d="M21 7h6" />
      {/* Roof peak */}
      <path d="M24 11l-9 8v22h18V19l-9-8z" />
      {/* Side wings */}
      <path d="M15 22l-6 4v15h6" />
      <path d="M33 22l6 4v15h-6" />
      {/* Arch door */}
      <path d="M21 41v-9a3 3 0 016 0v9" />
      {/* Small rose window */}
      <circle cx="24" cy="22" r="2.5" />
      {/* Trees at sides */}
      <path d="M6 37c1-3 3-5 3-7s2 4 3 7" />
      <path d="M36 37c1-3 3-5 3-7s2 4 3 7" />
    </svg>
  );
}

export function ToastGlassesIcon({ className = "h-8 w-8 text-[#1A1714]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Left flute */}
      <path d="M18 10l-3 12c-0.5 2 0.5 4 3 4h1c2.5 0 3.5-2 3-4l-3-12h-1z" />
      <path d="M18.5 26v10" />
      <path d="M14.5 36h8" />
      {/* Right flute (clinking) */}
      <path d="M30 10l3 12c0.5 2-0.5 4-3 4h-1c-2.5 0-3.5-2-3-4l3-12h1z" />
      <path d="M29.5 26v10" />
      <path d="M25.5 36h8" />
      {/* Bubbles & clink sparks */}
      <circle cx="24" cy="12" r="0.75" fill="currentColor" />
      <circle cx="21" cy="8" r="0.75" fill="currentColor" />
      <circle cx="27" cy="7" r="0.75" fill="currentColor" />
      <path d="M11 28c1-1 3-1 4 0" />
      <path d="M33 28c1-1 3-1 4 0" />
    </svg>
  );
}

export function LocationArrivalIcon({ className = "h-8 w-8 text-[#1A1714]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M24 10l-12 8v20h24V18l-12-8z" />
      <path d="M18 24h12v14H18z" />
      <path d="M24 24v14" />
      <path d="M12 20H8v18h4" />
      <path d="M36 20h4v18h-4" />
      <circle cx="24" cy="16" r="1.5" />
    </svg>
  );
}

export function DinnerSettingIcon({ className = "h-8 w-8 text-[#1A1714]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Plate */}
      <circle cx="24" cy="24" r="10" />
      <circle cx="24" cy="24" r="7" />
      {/* Fork on left */}
      <path d="M9 14v10a2 2 0 002 2h0a2 2 0 002-2V14" />
      <path d="M11 14v8" />
      <path d="M11 26v8" />
      {/* Knife & spoon on right */}
      <path d="M37 14c0 4-1 8-3 10v10" />
      <path d="M39 14c0 4-1 6-2 7" />
    </svg>
  );
}

export function DiscoBallPartyIcon({ className = "h-8 w-8 text-[#1A1714]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M24 4v5" />
      <circle cx="24" cy="22" r="13" />
      {/* Mirror ball grid lines */}
      <ellipse cx="24" cy="22" rx="6" ry="13" />
      <path d="M11 22h26" />
      <path d="M13 16h22" />
      <path d="M13 28h22" />
      {/* Little sparkle bursts */}
      <path d="M8 8l2 2" />
      <path d="M38 10l2-2" />
      <path d="M7 25l-3 1" />
      <path d="M41 25l3 1" />
    </svg>
  );
}

export function MusicNoteIllustration({ className = "h-8 w-8 text-[#1A1714]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M18 32a4 4 0 100-8 4 4 0 000 8z" />
      <path d="M34 26a4 4 0 100-8 4 4 0 000 8z" />
      <path d="M22 28V12l16-3v14" />
      <path d="M22 17l16-3" />
    </svg>
  );
}

export function BotanicalSprig({ className = "w-28 text-[#8A6D1F]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {/* Central stem */}
      <path d="M10 12h100" />
      {/* Center olive/bud */}
      <circle cx="60" cy="12" r="1.5" fill="currentColor" />
      {/* Left leaves */}
      <path d="M30 12c-4-4-10-4-14-1 4 5 10 4 14 1z" fill="currentColor" fillOpacity="0.15" />
      <path d="M30 12c-4 4-10 4-14 1 4-5 10-4 14-1z" fill="currentColor" fillOpacity="0.15" />
      <path d="M48 12c-3-3-8-3-11-1 3 4 8 3 11 1z" fill="currentColor" fillOpacity="0.15" />
      <path d="M48 12c-3 3-8 3-11 1 3-4 8-3 11-1z" fill="currentColor" fillOpacity="0.15" />
      {/* Right leaves */}
      <path d="M90 12c4-4 10-4 14-1-4 5-10 4-14 1z" fill="currentColor" fillOpacity="0.15" />
      <path d="M90 12c4 4 10 4 14 1-4-5-10-4-14-1z" fill="currentColor" fillOpacity="0.15" />
      <path d="M72 12c3-3 8-3 11-1-3 4-8 3-11 1z" fill="currentColor" fillOpacity="0.15" />
      <path d="M72 12c3 3 8 3 11 1-3-4-8-3-11-1z" fill="currentColor" fillOpacity="0.15" />
    </svg>
  );
}

export function BotanicalCornerSprig({ className = "w-10 h-10 text-[#8A6D1F]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 36c4-16 16-28 32-32" />
      <path d="M12 28c-2-5 0-9 4-10-1 5-2 8-4 10z" fill="currentColor" fillOpacity="0.2" />
      <path d="M22 18c-2-5 0-9 4-10-1 5-2 8-4 10z" fill="currentColor" fillOpacity="0.2" />
      <path d="M28 12c5-2 9 0 10 4-5-1-8-2-10-4z" fill="currentColor" fillOpacity="0.2" />
      <path d="M18 22c5-2 9 0 10 4-5-1-8-2-10-4z" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}
