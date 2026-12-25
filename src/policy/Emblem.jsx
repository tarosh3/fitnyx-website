const artwork = {
  privacy: {
    contour:
      'M0 -148Q61 -106 126 -101V-31Q126 91 0 158Q-126 91 -126 -31V-101Q-61 -106 0 -148Z',
    detail: <path d="M-53 -4L-15 35L57 -45" />,
  },
  terms: {
    contour: 'M-112 -145H38L112 -71V145H-112Z',
    detail: (
      <>
        <path d="M-62 -49H-9M-62 -6H62M-62 36H62" strokeWidth="12" />
        <path
          d="M-62 96Q-5 37 -31 94Q-18 77 -9 87T11 89L54 89"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M38 -144V-71H111" strokeWidth="4" />
      </>
    ),
  },
  account: {
    contour: 'M0 -148A148 148 0 1 1 0 148A148 148 0 1 1 0 -148Z',
    detail: (
      <>
        <circle cx="-22" cy="-39" r="35" strokeWidth="14" />
        <path d="M-94 68C-84 4 35 4 48 68M42 -22H100" strokeWidth="14" />
      </>
    ),
  },
}

// Each copy of the silhouette is offset in the direction of the brand slash.
export default function Emblem({ symbol }) {
  const { contour, detail } = artwork[symbol]
  return (
    <svg
      viewBox="-245 -185 490 370"
      className="policy-emblem"
      aria-hidden="true"
    >
      <defs>
        <path id="policy-shape" d={contour} />
        <linearGradient id="policy-edge" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#1e4f39" />
          <stop offset=".24" stopColor="#baffd6" />
          <stop offset=".42" stopColor="#51d094" />
          <stop offset=".67" stopColor="#216347" />
          <stop offset=".92" stopColor="#86fac6" />
        </linearGradient>
        <linearGradient id="policy-face" x1="0" y1="0" x2=".9" y2=".65">
          <stop stopColor="#39775c" />
          <stop offset=".35" stopColor="#152e22" />
          <stop offset=".65" stopColor="#0b100e" />
          <stop offset="1" stopColor="#13251b" />
        </linearGradient>
        <pattern
          id="policy-grain"
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 0H4" stroke="#afffcb" strokeWidth=".55" opacity=".36" />
        </pattern>
      </defs>
      <g
        transform="translate(54 0) skewX(-14) rotate(-7) scale(.9 1)"
        fill="none"
        strokeLinejoin="round"
      >
        {Array.from({ length: 16 }, (_, i) => (
          <use
            href="#policy-shape"
            key={i}
            className="policy-rib"
            style={{ '--step': 16 - i }}
            stroke="url(#policy-edge)"
            strokeWidth="1.35"
            opacity={0.1 + i * 0.054}
          />
        ))}
        <use
          href="#policy-shape"
          stroke="url(#policy-edge)"
          fill="url(#policy-face)"
          strokeWidth="3"
        />
        <use href="#policy-shape" fill="url(#policy-grain)" />
        <use
          href="#policy-shape"
          stroke="url(#policy-edge)"
          strokeWidth="1.25"
          transform="scale(.92)"
        />
        <g
          className="policy-sign"
          stroke="var(--mint)"
          strokeWidth="18"
          strokeLinejoin="miter"
        >
          {detail}
        </g>
      </g>
    </svg>
  )
}
