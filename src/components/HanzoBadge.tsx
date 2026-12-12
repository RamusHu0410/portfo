/** Hanzo intern badge, redrawn from https://hanzo.ai/badges/hanzo-intern-26(-light).svg.
    Inlined (not an <img>) so the text can use the page's JetBrains Mono web font.
    Light/dark colours follow prefers-color-scheme, like the original <picture> did. */
export default function HanzoBadge({ className }: { className?: string }) {
  const font = { fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 500 }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 164 20"
      role="img"
      aria-label="Hanzo AI: Intern '26"
      className={className}
    >
      <title>Hanzo AI: Intern '26</title>
      <style>{`
        .hzb-right { fill: #f4f4f5 } .hzb-line { stroke: #d4d4d8 } .hzb-fg { fill: #09090b; color: #09090b }
        @media (prefers-color-scheme: dark) {
          .hzb-right { fill: #1b1b1f } .hzb-line { stroke: #2e2e34 } .hzb-fg { fill: #f4f4f5; color: #f4f4f5 }
        }
      `}</style>
      <defs>
        <clipPath id="hzb-clip">
          <rect width="164" height="20" rx="3" />
        </clipPath>
        <linearGradient id="hzb-grad" x2="0" y2="100%">
          <stop offset="0" stopColor="#fff" stopOpacity=".06" />
          <stop offset="1" stopColor="#000" stopOpacity=".08" />
        </linearGradient>
      </defs>
      <g clipPath="url(#hzb-clip)">
        <rect width="76" height="20" fill="#0a0a0b" />
        <rect x="76" width="88" height="20" className="hzb-right" />
        <rect width="164" height="20" fill="url(#hzb-grad)" />
        <line x1="76" y1="0" x2="76" y2="20" strokeWidth="1" className="hzb-line" />
      </g>
      <rect x="0.5" y="0.5" width="163" height="19" rx="2.5" fill="none" strokeOpacity="0.85" className="hzb-line" />
      <g transform="translate(7,5.5) scale(0.4091)" fill="#ffffff">
        <path d="M7.32 22v-7.35H0V22h7.32zM22 7.33H7.34L.03 14.67h14.63L22 7.33zM7.32 0H0v7.33h7.32V0zM22 0h-7.32v7.33H22V0zM22 22v-7.35h-7.32V22H22z" />
      </g>
      <text x="21" y="13.6" fill="#ffffff" style={font}>
        Hanzo AI
      </text>
      <g transform="translate(83,5.5) scale(0.9)" opacity="0.92" className="hzb-fg">
        <path d="M1.8 5.2l2.1 2.2 4.3-4.6" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x="97" y="13.6" className="hzb-fg" style={font}>
        Intern '26
      </text>
    </svg>
  )
}
