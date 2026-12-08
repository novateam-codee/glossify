import type { ReactNode } from "react";

/** Illustration motif chosen from the service subcategory id (cw-* = car wash, dt-* = detailing). */
export type Motif = "wash" | "foam" | "interior" | "polish" | "shield" | "repair" | "default";

export function motifFor(subcategoryId?: string | null): Motif {
  if (!subcategoryId) return "default";
  if (subcategoryId.startsWith("cw-ext-prem") || subcategoryId.startsWith("cw-ext-eng")) return "foam";
  if (subcategoryId.startsWith("cw-int") || subcategoryId.startsWith("dt-int")) return "interior";
  if (subcategoryId.startsWith("cw-")) return "wash";
  if (subcategoryId.startsWith("dt-pol")) return "polish";
  if (subcategoryId.startsWith("dt-cer") || subcategoryId.startsWith("dt-pro")) return "shield";
  if (subcategoryId.startsWith("dt-res")) return "repair";
  return "default";
}

const GOLD = "#c8a951";

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z"
      fill={GOLD}
      opacity="0.9"
    />
  );
}

const motifs: Record<Motif, ReactNode> = {
  wash: (
    <g fill="none" stroke={GOLD} strokeWidth="2" opacity="0.8">
      {[90, 150, 210, 270, 330].map((x, i) => (
        <path key={x} d={`M${x} ${28 + (i % 2) * 14} q-7 12 0 18 q7 -6 0 -18`} fill={GOLD} opacity="0.55" />
      ))}
      <path d="M60 60 Q200 20 340 60" strokeDasharray="3 8" />
    </g>
  ),
  foam: (
    <g fill="none" stroke={GOLD} strokeWidth="1.5" opacity="0.85">
      {[
        [80, 60, 16], [118, 42, 11], [160, 66, 20], [210, 40, 13], [250, 62, 17], [292, 38, 10], [330, 58, 15], [186, 22, 8],
      ].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="rgba(200,169,81,0.12)" />
      ))}
    </g>
  ),
  interior: (
    <g fill="none" stroke={GOLD} strokeWidth="2" opacity="0.85">
      <path d="M150 70 q0 -26 28 -26 h30 q26 0 26 26 v40 h-84 z" fill="rgba(200,169,81,0.1)" />
      <path d="M140 110 h104 v26 h-104 z" fill="rgba(200,169,81,0.1)" />
    </g>
  ),
  polish: (
    <g>
      <path d="M70 120 L330 40" stroke={GOLD} strokeWidth="2" opacity="0.5" />
      <Sparkle x={140} y={86} s={1.2} />
      <Sparkle x={250} y={52} s={1.6} />
      <Sparkle x={320} y={96} s={0.9} />
    </g>
  ),
  shield: (
    <g fill="rgba(200,169,81,0.12)" stroke={GOLD} strokeWidth="2.5">
      <path d="M200 24 L252 42 V82 C252 108 228 126 200 136 C172 126 148 108 148 82 V42 Z" />
      <path d="M176 80 l18 18 l32 -36" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  repair: (
    <g stroke={GOLD} strokeWidth="2" fill="none" opacity="0.9">
      <path d="M120 120 L190 60 M140 130 L210 70 M160 140 L230 80" strokeDasharray="2 6" />
      <circle cx="290" cy="70" r="26" fill="rgba(200,169,81,0.12)" />
      <circle cx="290" cy="70" r="12" />
      <Sparkle x={290} y={70} s={0.6} />
    </g>
  ),
  default: (
    <g>
      <Sparkle x={150} y={60} s={1.1} />
      <Sparkle x={260} y={48} s={1.4} />
    </g>
  ),
};

/** Stylised side-view car with a motif above it. Temporary art until real photos are uploaded. */
export function ServiceArt({ motif }: { motif: Motif }) {
  return (
    <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`body-${motif}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a2b30" />
          <stop offset="1" stopColor="#15161a" />
        </linearGradient>
      </defs>
      <g transform="translate(70 8) scale(0.65)">{motifs[motif]}</g>
      <g transform="translate(0 20)">
        <ellipse cx="205" cy="212" rx="170" ry="9" fill="#000" opacity="0.45" />
        <path
          d="M36 176 Q44 146 88 138 L138 104 Q168 84 222 84 L272 86 Q312 94 338 132 L362 138 Q378 144 378 168 L378 182 L36 182 Z"
          fill={`url(#body-${motif})`}
          stroke={GOLD}
          strokeWidth="2"
        />
        <path d="M150 112 Q172 96 214 96 L214 134 L128 134 Z" fill="#0a0a0b" stroke={GOLD} strokeWidth="1" opacity="0.9" />
        <path d="M226 96 L266 98 Q296 106 314 134 L226 134 Z" fill="#0a0a0b" stroke={GOLD} strokeWidth="1" opacity="0.9" />
        <path d="M60 152 L100 152" stroke={GOLD} strokeWidth="2" opacity="0.6" />
        {[112, 300].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="184" r="28" fill="#0a0a0b" stroke={GOLD} strokeWidth="2" />
            <circle cx={cx} cy="184" r="13" fill="none" stroke={GOLD} strokeWidth="1.5" opacity="0.8" />
          </g>
        ))}
      </g>
    </svg>
  );
}
