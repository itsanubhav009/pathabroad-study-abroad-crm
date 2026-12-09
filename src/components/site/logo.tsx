/** PathAbroad mark: a dotted flight path arcing up to a sunny destination pin. */
export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="11" fill="#2747F5" />
      <path d="M8 29c4.5 0 8-2.4 11-7.2S25.5 13 29 11" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.1 5" />
      <circle cx="28.5" cy="11.5" r="4.5" fill="#FFC83D" />
      <circle cx="8" cy="29" r="2.6" fill="#fff" />
    </svg>
  )
}

export function Wordmark({ light = false, size = 34 }: { light?: boolean; size?: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <Mark size={size} />
      <span style={{ fontSize: size * 0.62, fontWeight: 700, letterSpacing: "-0.02em", color: light ? "#fff" : "var(--pa-ink)" }}>
        Path<span style={{ color: light ? "#FFC83D" : "var(--pa-royal)" }}>Abroad</span>
      </span>
    </span>
  )
}
