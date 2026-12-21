import { useId } from "react";

/*
 * Soft illustrated scenes used where the design shows photographs
 * (landing page, and posts that have no picture).
 * To use a real photo instead, render an <img src="/landing/photo.jpg"> where
 * you see <Scene /> (put the file in the `public/landing` folder).
 */
const CATEGORY_SCENE = {
  "Life & culture": "lake",
  Creativity: "coffee",
  Travel: "street",
  Technology: "studio",
  Wellness: "lake",
  Food: "coffee",
  Other: "library",
};

const SCENES = {
  lake: (u) => (
    <>
      <defs>
        <linearGradient id={`${u}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d3a6" />
          <stop offset="0.6" stopColor="#c9d6e6" />
        </linearGradient>
        <linearGradient id={`${u}water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f9a9c" />
          <stop offset="1" stopColor="#2f5b60" />
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill={`url(#${u}sky)`} />
      <polygon points="0,150 70,92 120,128 190,70 270,140 330,104 400,150" fill="#8fa4ba" />
      <polygon points="0,160 90,118 160,150 250,108 330,150 400,126 400,170 0,170" fill="#5f7b90" />
      <rect y="140" width="400" height="26" fill="#fff" opacity="0.35" />
      <g fill="#1f3f35">
        <polygon points="300,170 318,110 336,170" />
        <polygon points="326,170 346,98 366,170" />
        <polygon points="356,170 376,116 396,170" />
        <polygon points="280,170 296,128 312,170" />
      </g>
      <rect y="166" width="400" height="84" fill={`url(#${u}water)`} />
      <g fill="#1f3f35" opacity="0.4">
        <polygon points="300,166 318,226 336,166" />
        <polygon points="326,166 346,238 366,166" />
        <polygon points="356,166 376,222 396,166" />
      </g>
    </>
  ),
  coffee: () => (
    <>
      <rect width="400" height="250" fill="#b3834f" />
      <rect y="150" width="400" height="100" fill="#8a5d33" />
      <polygon points="40,170 200,150 200,230 40,240" fill="#f4ecd8" />
      <polygon points="200,150 360,170 360,240 200,230" fill="#efe4cb" />
      <g stroke="#b9a98a" strokeWidth="2">
        <line x1="60" y1="185" x2="180" y2="172" />
        <line x1="60" y1="200" x2="180" y2="187" />
        <line x1="220" y1="172" x2="340" y2="185" />
        <line x1="220" y1="187" x2="340" y2="200" />
      </g>
      <ellipse cx="110" cy="96" rx="62" ry="20" fill="#f7f3ea" />
      <ellipse cx="110" cy="90" rx="42" ry="13" fill="#3b2415" />
      <circle cx="300" cy="100" r="22" fill="none" stroke="#2a2a2a" strokeWidth="4" />
      <circle cx="350" cy="100" r="22" fill="none" stroke="#2a2a2a" strokeWidth="4" />
    </>
  ),
  street: () => (
    <>
      <rect width="400" height="250" fill="#d8b98a" />
      <rect width="400" height="50" fill="#bcd3e6" />
      <rect x="20" y="70" width="110" height="180" fill="#c79d6b" />
      <path d="M40 250 V140 a35 35 0 0 1 70 0 V250 Z" fill="#8a5b36" />
      <rect x="150" y="50" width="100" height="200" fill="#e2c496" />
      <rect x="175" y="90" width="22" height="40" fill="#6f4a2a" />
      <rect x="205" y="90" width="22" height="40" fill="#6f4a2a" />
      <rect x="270" y="80" width="110" height="170" fill="#caa273" />
      <path d="M290 250 V160 a30 30 0 0 1 60 0 V250 Z" fill="#7d5231" />
      <g fill="#4e7a3e" opacity="0.9">
        <circle cx="30" cy="100" r="26" />
        <circle cx="60" cy="86" r="22" />
        <circle cx="370" cy="110" r="28" />
        <circle cx="345" cy="92" r="20" />
      </g>
    </>
  ),
  library: () => (
    <>
      <rect width="400" height="250" fill="#c08a4e" />
      <rect x="22" y="20" width="150" height="130" fill="#f6ead0" />
      <g stroke="#b88a52" strokeWidth="4">
        <line x1="97" y1="20" x2="97" y2="150" />
        <line x1="22" y1="85" x2="172" y2="85" />
      </g>
      <rect x="215" y="20" width="165" height="170" fill="#7a4d27" />
      {[40, 80, 120, 160].map((y) => (
        <g key={y}>
          <rect x="222" y={y - 14} width="16" height="30" fill="#c0563a" />
          <rect x="242" y={y - 18} width="14" height="34" fill="#3f6d8c" />
          <rect x="260" y={y - 12} width="18" height="28" fill="#d8a84a" />
          <rect x="282" y={y - 16} width="14" height="32" fill="#5d8a55" />
          <rect x="300" y={y - 14} width="18" height="30" fill="#8a3f5c" />
          <rect x="322" y={y - 18} width="14" height="34" fill="#e6d7b3" />
          <rect x="340" y={y - 12} width="30" height="28" fill="#4a5a8a" />
        </g>
      ))}
      <rect y="190" width="400" height="60" fill="#9a6532" />
      <polygon points="70,196 200,184 200,236 70,244" fill="#f7efdc" />
      <polygon points="200,184 330,196 330,244 200,236" fill="#efe3c8" />
    </>
  ),
  studio: () => (
    <>
      <rect width="400" height="250" fill="#cfd8c6" />
      <rect x="260" y="20" width="120" height="140" fill="#f4f1e4" />
      <g stroke="#a7b39a" strokeWidth="4">
        <line x1="320" y1="20" x2="320" y2="160" />
        <line x1="260" y1="90" x2="380" y2="90" />
      </g>
      <rect y="170" width="400" height="80" fill="#8f6a44" />
      <polygon points="60,176 190,170 200,236 50,240" fill="#fbf7ec" />
      <line x1="80" y1="196" x2="180" y2="192" stroke="#b9ad92" strokeWidth="3" />
      <line x1="78" y1="212" x2="182" y2="208" stroke="#b9ad92" strokeWidth="3" />
      <rect x="215" y="190" width="150" height="10" rx="5" fill="#2e3a5a" transform="rotate(-8 215 190)" />
      <ellipse cx="300" cy="200" rx="30" ry="9" fill="#f7f3ea" />
      <ellipse cx="300" cy="196" rx="20" ry="6" fill="#3b2415" />
    </>
  ),
};

export default function Scene({ kind = "lake", seed = "" }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  // Choose a scene directly or infer one from the supplied category
  const name = kind === "auto" ? CATEGORY_SCENE[seed] || "lake" : kind;

  return (
    <svg className="scene" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration">
      {SCENES[name](uid)}
    </svg>
  );
}
