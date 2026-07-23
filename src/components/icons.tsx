// 가벼운 인라인 SVG 아이콘 세트 (stroke 기반, currentColor 사용)
type P = { className?: string };
const base = (p: P) => ({
  className: p.className,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export function CalendarIcon(p: P) {
  return (
    <svg {...base(p)}>
      <rect x="3" y="4.5" width="18" height="16" rx="3" />
      <path d="M3 9h18M8 2.5v4M16 2.5v4" />
    </svg>
  );
}
export function UsersIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3 3 0 0 1 0 5.6M18 20a6 6 0 0 0-3-5" />
    </svg>
  );
}
export function CoinIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9.2A3.2 3.2 0 0 0 9 11v2a3.2 3.2 0 0 0 6 1.8" />
    </svg>
  );
}
export function ListIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
    </svg>
  );
}
export function SearchIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}
export function ShieldIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
export function EyeIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
export function EyeOffIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.4 3.2M6.1 6.6A16 16 0 0 0 2.5 12S6 18.5 12 18.5c.8 0 1.6-.1 2.3-.3" />
    </svg>
  );
}
export function ArrowRightIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
export function CheckIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}
export function LinkIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M9.5 14.5l5-5M8 12l-2.2 2.2a3.1 3.1 0 0 0 4.4 4.4L12 16.6M16 12l2.2-2.2a3.1 3.1 0 0 0-4.4-4.4L12 7.4" />
    </svg>
  );
}
export function ChatIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M20 15a2 2 0 0 1-2 2H8l-4 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" />
    </svg>
  );
}
export function DocIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}
export function InboxIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3 12h5l1.5 2.5h5L16 12h5" />
      <path d="M5 5h14l2 7v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z" />
    </svg>
  );
}
export function TicketIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4z" />
      <path d="M12 7v.01M12 12v.01M12 17v.01" />
    </svg>
  );
}
export function UserCheckIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M2.5 20a6.5 6.5 0 0 1 12 0M16 12l2 2 3.5-3.5" />
    </svg>
  );
}
