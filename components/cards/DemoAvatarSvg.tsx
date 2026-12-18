import React from 'react';

export interface DemoAvatarSvgProps {
  className?: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

/**
 * Inline vector rendering of the default Grovia demo portrait so Chrome renders
 * it directly in the main document without spawning an isolated SVGImage frame.
 */
export function DemoAvatarSvg({ className, svgRef }: DemoAvatarSvgProps) {
  return (
    <svg
      ref={svgRef}
      className={className}
      viewBox="0 0 640 760"
      preserveAspectRatio="xMidYMin slice"
      role="img"
      aria-label="Fictional demo avatar illustration"
    >
      <defs>
        <linearGradient id="demo-av-room" x2="1" y2="1">
          <stop stopColor="#e9ddbf" />
          <stop offset="1" stopColor="#9eae89" />
        </linearGradient>
        <linearGradient id="demo-av-knit" x2=".4" y2="1">
          <stop stopColor="#f3e7d3" />
          <stop offset="1" stopColor="#c4b9a2" />
        </linearGradient>
        <radialGradient id="demo-av-face">
          <stop stopColor="#ca986f" />
          <stop offset="1" stopColor="#af7955" />
        </radialGradient>
        <radialGradient id="demo-av-glow1">
          <stop stopColor="#fcf7e8" stopOpacity=".65" />
          <stop offset="1" stopColor="#fcf7e8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="demo-av-glow2">
          <stop stopColor="#64845b" stopOpacity=".55" />
          <stop offset="1" stopColor="#64845b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="760" fill="url(#demo-av-room)" />
      <ellipse cx="100" cy="240" rx="140" ry="260" fill="url(#demo-av-glow1)" />
      <ellipse cx="570" cy="435" rx="125" ry="155" fill="url(#demo-av-glow2)" />
      <ellipse cx="45" cy="540" rx="105" ry="155" fill="url(#demo-av-glow2)" />
      <path d="M78 760v-115c0-134 105-216 242-216s242 82 242 216v115" fill="url(#demo-av-knit)" />
      <g fill="none" stroke="#b6ab96" strokeWidth="2" opacity=".32">
        <path d="M130 760V605m30 155V580m30 180V560m30 200V545m30 215V530m30 230V525m30 235V520m30 240V520m30 240V525m30 235V530m30 230V545m30 215V560m30 200V580" />
      </g>
      <path d="M274 374h92v102c0 46-92 46-92 0z" fill="#b5825e" />
      <ellipse cx="320" cy="466" rx="83" ry="43" fill="none" stroke="#e9ddc7" strokeWidth="18" />
      <g fill="#29251f">
        <ellipse cx="320" cy="255" rx="151" ry="167" />
        <circle cx="204" cy="178" r="41" />
        <circle cx="242" cy="120" r="44" />
        <circle cx="298" cy="93" r="43" />
        <circle cx="353" cy="103" r="46" />
        <circle cx="413" cy="136" r="45" />
        <circle cx="451" cy="198" r="44" />
        <circle cx="464" cy="264" r="36" />
        <circle cx="172" cy="248" r="34" />
        <circle cx="179" cy="313" r="34" />
        <circle cx="454" cy="322" r="33" />
      </g>
      <ellipse cx="212" cy="301" rx="21" ry="31" fill="#b5805c" />
      <ellipse cx="428" cy="301" rx="21" ry="31" fill="#b5805c" />
      <path d="M215 228q105-91 210 0v85c0 81-45 139-105 139s-105-58-105-139z" fill="url(#demo-av-face)" />
      <path d="M215 234q9-73 94-85 88-7 116 85-63-18-90-65-31 53-120 65" fill="#29251f" />
      <path
        d="M250 280q22-13 43 0m54 0q22-13 43 0"
        fill="none"
        stroke="#4b3425"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <ellipse cx="272" cy="301" rx="8" ry="10" fill="#30261e" />
      <ellipse cx="368" cy="301" rx="8" ry="10" fill="#30261e" />
      <circle cx="275" cy="298" r="2.4" fill="#fff8e8" />
      <circle cx="371" cy="298" r="2.4" fill="#fff8e8" />
      <path
        d="M318 311l-10 36q12 7 25 0"
        fill="none"
        stroke="#9a6548"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M274 370q46 46 92 0"
        fill="#fff5e4"
        stroke="#8d533c"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <ellipse cx="245" cy="348" rx="16" ry="8" fill="#c78468" opacity=".3" />
      <ellipse cx="394" cy="348" rx="16" ry="8" fill="#c78468" opacity=".3" />
    </svg>
  );
}
