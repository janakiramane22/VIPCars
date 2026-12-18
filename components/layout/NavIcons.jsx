export function PhoneIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4.2 3.5h2.8l1.2 3.2-1.6 1.3a9.5 9.5 0 005 5l1.3-1.6 3.2 1.2v2.8a1.4 1.4 0 01-1.5 1.4A12.5 12.5 0 012.8 5 1.4 1.4 0 014.2 3.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2.75a7.25 7.25 0 00-6.24 10.94L2.9 17.1l3.52-.83A7.25 7.25 0 1010 2.75z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.6 7.4c.18-.4.38-.41.55-.42h.47c.16 0 .38.06.58.48.2.43.67 1.48.73 1.59.06.11.1.24.02.39-.08.15-.12.24-.24.37-.12.13-.25.29-.36.39-.12.11-.24.23-.1.46.14.23.62.98 1.33 1.58.92.78 1.69 1.03 1.93 1.14.24.11.38.09.52-.06.14-.15.6-.68.76-.91.16-.23.32-.19.54-.11.22.08 1.4.64 1.64.76.24.12.4.18.46.28.06.1.06.59-.15 1.16-.21.57-1.22 1.11-1.7 1.15-.44.04-.99.06-1.6-.13a14.4 14.4 0 01-1.45-.52c-2.55-1.08-4.22-3.6-4.35-3.77-.13-.17-1.04-1.35-1.04-2.58 0-1.23.66-1.84.9-2.09z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MenuIcon({ open }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {open ? (
        <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      ) : (
        <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function InstagramIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14.2" cy="5.8" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function YouTubeIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.5" y="4.5" width="15" height="11" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8.5 7.7v4.6l4-2.3-4-2.3z" fill="currentColor" />
    </svg>
  );
}
