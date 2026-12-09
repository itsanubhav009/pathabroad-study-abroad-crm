/**
 * Friendly spot illustrations, drawn inline as SVG so there are no image requests
 * and they inherit the brand palette. Decorative: each is aria-hidden.
 */
const R = "#2747F5"
const Y = "#FFC83D"
const INK = "#0E1430"

export function SpotQuiz({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="52" fill="#EEF1FF" />
      <rect x="34" y="26" width="52" height="68" rx="8" fill="#fff" stroke={R} strokeWidth="3" />
      <rect x="44" y="40" width="32" height="5" rx="2.5" fill={R} opacity=".35" />
      <rect x="44" y="54" width="24" height="5" rx="2.5" fill={R} opacity=".35" />
      <rect x="44" y="68" width="28" height="5" rx="2.5" fill={R} opacity=".35" />
      <circle cx="84" cy="84" r="16" fill={Y} />
      <path d="M77 84.5l5 5 9-10" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SpotMatch({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="52" fill="#FFF8E7" />
      <path d="M26 78c14 0 24-6 32-18s16-20 30-24" fill="none" stroke={R} strokeWidth="3.4" strokeLinecap="round" strokeDasharray="0.1 8" />
      <circle cx="26" cy="78" r="6" fill={R} />
      <path d="M88 24c6.6 0 12 5.4 12 12 0 9-12 20-12 20S76 45 76 36c0-6.6 5.4-12 12-12z" fill={Y} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="88" cy="36" r="4" fill="#fff" />
    </svg>
  )
}

export function SpotCounsel({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="52" fill="#EEF1FF" />
      <rect x="20" y="36" width="48" height="34" rx="9" fill="#fff" stroke={R} strokeWidth="3" />
      <path d="M32 70l-2 12 14-12z" fill="#fff" stroke={R} strokeWidth="3" strokeLinejoin="round" />
      <rect x="30" y="47" width="26" height="4.5" rx="2.25" fill={R} opacity=".35" />
      <rect x="30" y="57" width="16" height="4.5" rx="2.25" fill={R} opacity=".35" />
      <rect x="58" y="54" width="42" height="30" rx="9" fill={Y} stroke={INK} strokeWidth="2.6" />
      <path d="M90 84l3 10-13-10z" fill={Y} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="66" y="64" width="24" height="4.5" rx="2.25" fill={INK} opacity=".45" />
    </svg>
  )
}

export function SpotVisa({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="52" fill="#FFF8E7" />
      <rect x="34" y="24" width="50" height="68" rx="8" fill={R} />
      <rect x="42" y="34" width="34" height="48" rx="5" fill="#fff" />
      <circle cx="59" cy="52" r="10" fill={Y} stroke={INK} strokeWidth="2.4" />
      <rect x="48" y="68" width="22" height="4" rx="2" fill={R} opacity=".4" />
      <path d="M78 78l8 8 16-18" fill="none" stroke="#12A150" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SpotPlane({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <circle cx="60" cy="60" r="52" fill="#EEF1FF" />
      <path d="M22 66l72-28-24 46-10-14-14-2z" fill={Y} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M46 70l24-24" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="94" cy="38" r="5" fill={R} />
    </svg>
  )
}
