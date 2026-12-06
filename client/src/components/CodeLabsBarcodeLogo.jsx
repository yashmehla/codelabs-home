import React, { useId } from 'react';

// Exact 54 horizontal barcode stripes measured from the official 1024x351 badge
const BARCODE_STRIPES = [
  { y: 16, h: 3 },
  { y: 20, h: 2 },
  { y: 24, h: 4 },
  { y: 32, h: 3 },
  { y: 39, h: 2 },
  { y: 44, h: 3 },
  { y: 49, h: 5 },
  { y: 60, h: 1.8 },
  { y: 64, h: 3 },
  { y: 69, h: 2 },
  { y: 74, h: 6 },
  { y: 83, h: 2 },
  { y: 88, h: 1.8 },
  { y: 92, h: 2 },
  { y: 95, h: 7 },
  { y: 106, h: 1.8 },
  { y: 110, h: 5 },
  { y: 117, h: 3 },
  { y: 123, h: 2 },
  { y: 128, h: 2 },
  { y: 133, h: 6 },
  { y: 141, h: 2 },
  { y: 145, h: 3 },
  { y: 154, h: 1.8 },
  { y: 159, h: 1.8 },
  { y: 167, h: 3 },
  { y: 172, h: 1.8 },
  { y: 177, h: 1.8 },
  { y: 185, h: 1.8 },
  { y: 188, h: 1.8 },
  { y: 193, h: 3 },
  { y: 202, h: 2 },
  { y: 207, h: 3 },
  { y: 212, h: 1.8 },
  { y: 215, h: 3 },
  { y: 222, h: 1.8 },
  { y: 230, h: 1.8 },
  { y: 233, h: 1.8 },
  { y: 237, h: 6 },
  { y: 247, h: 2 },
  { y: 252, h: 3 },
  { y: 257, h: 2 },
  { y: 265, h: 2 },
  { y: 273, h: 2 },
  { y: 278, h: 3 },
  { y: 283, h: 1.8 },
  { y: 286, h: 2 },
  { y: 294, h: 3 },
  { y: 301, h: 1.8 },
  { y: 305, h: 2 },
  { y: 309, h: 6 },
  { y: 318, h: 2 },
  { y: 325, h: 2 },
  { y: 330, h: 4 }
];

/**
 * Vector SVG recreation of the official CodeLABS Crimson Barcode Badge Logo (1024x351).
 * Matches the vertical thin "Code" serif, geometric stencil "LABS", and right barcode strip.
 */
export default function CodeLabsBarcodeLogo({
  animated = false,
  className = '',
  style = {}
}) {
  const uid = useId().replace(/:/g, '');
  const clipId = `barcode-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 1024 351"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="CodeLABS Official Barcode Insignia"
      className={`codelabs-barcode-svg ${animated ? 'is-preloader-anim' : 'is-badge-interactive'} ${className}`}
      style={style}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="941" y="16" width="60" height="320" />
        </clipPath>
        <linearGradient id={`laser-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bc363e" stopOpacity="0" />
          <stop offset="50%" stopColor="#ff5b66" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#bc363e" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Crimson Outer Frame */}
      <rect
        x="0"
        y="0"
        width="1024"
        height="351"
        fill="#bc363e"
        className="svg-crimson-plate"
      />

      {/* Animated Crimson Perimeter Draw Line */}
      <rect
        x="3"
        y="3"
        width="1018"
        height="345"
        fill="none"
        stroke="#ff6b74"
        strokeWidth="4"
        pathLength="100"
        className="svg-frame-trace"
      />

      {/* Inner Jet-Black Plate */}
      <rect
        x="15"
        y="16"
        width="901"
        height="320"
        fill="#000000"
        className="svg-black-plate"
      />

      {/* Vertical Delicate Serif "Code" Wordmark centered symmetrically between x=15 and L (x=133) */}
      <g className="svg-word-code">
        <text
          transform="translate(115, 175) rotate(-90)"
          textAnchor="middle"
          dominantBaseline="alphabetic"
          fontFamily="'Newsreader', Georgia, 'Times New Roman', serif"
          fontSize="130"
          fontWeight="300"
          letterSpacing="-1.5"
          fill="#f1f1f1"
        >
          Code
        </text>
      </g>

      {/* Geometric Stencil "LABS" Letters matching exact 1024x351 reference geometry */}
      <g className="svg-word-labs">
        {/* L */}
        <path
          d="M 133 35 H 188 V 264 H 393 L 407 316 H 133 Z"
          pathLength="100"
          className="svg-letter svg-letter-l"
        />
        {/* A */}
        <path
          d="M 343 35 H 407 L 505 316 H 454 L 375 102 L 327 224 H 269 Z"
          pathLength="100"
          className="svg-letter svg-letter-a"
        />
        {/* B */}
        <path
          d="M 452 35 H 580 C 642 35 661 72 660 112 C 660 145 646 168 634 176 C 658 186 672 208 671 238 C 671 285 642 316 595 316 H 549 L 534 270 H 592 C 618 270 622 190 594 190 H 505 L 494 158 H 588 C 614 158 614 80 586 80 H 466 Z"
          pathLength="100"
          className="svg-letter svg-letter-b"
        />
        {/* S */}
        <path
          d="M 876 36 V 82 H 764 C 736 82 730 132 758 144 C 790 156 862 162 886 188 C 902 208 902 258 882 288 C 864 312 834 316 790 316 H 679 L 696 270 H 795 C 838 270 854 252 850 228 C 846 204 818 196 765 186 C 712 176 684 150 685 112 C 686 64 718 36 772 36 Z"
          pathLength="100"
          className="svg-letter svg-letter-s"
        />
      </g>

      {/* Right-Side White Barcode Strip */}
      <rect
        x="941"
        y="16"
        width="60"
        height="320"
        fill="#f1f1f1"
        className="svg-barcode-bg"
      />

      {/* Horizontal Barcode Bars + Crimson Laser Sweep */}
      <g clipPath={`url(#${clipId})`}>
        {BARCODE_STRIPES.map((bar, idx) => (
          <rect
            key={idx}
            x="941"
            y={bar.y}
            width="60"
            height={bar.h}
            fill="#000000"
            className="svg-barcode-bar"
            style={{ '--bar-idx': idx }}
          />
        ))}

        {/* Sweeping Crimson Laser Beam */}
        <rect
          x="936"
          y="0"
          width="70"
          height="24"
          fill={`url(#laser-grad-${uid})`}
          className="svg-barcode-laser"
        />
        <line
          x1="936"
          y1="12"
          x2="1006"
          y2="12"
          stroke="#ff8a93"
          strokeWidth="2.5"
          className="svg-barcode-laser-core"
        />
      </g>
    </svg>
  );
}
