import React, { useId } from "react";

/**
 * Custom Smart Waste Management mark: a rounded green badge combining
 * three recycling arrows with a fresh leaf at its center.
 */
export function BrandLogo({ size = 44, className = "" }) {
  const uid = useId().replace(/:/g, "");

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Smart Waste Management logo"
    >
      <defs>
        <linearGradient
          id={`${uid}-badge`}
          x1="6"
          y1="4"
          x2="58"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#35C377" />
          <stop offset="1" stopColor="#116640" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill={`url(#${uid}-badge)`} />
      <circle cx="32" cy="32" r="23" fill="#FFFFFF" fillOpacity="0.09" />

      {/* Three recycling arrows */}
      <g
        stroke="#FFFFFF"
        strokeOpacity="0.95"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 18.5c4.2-4 11-5 16.5-2.7" />
        <path d="m34.5 13.2 4.5 2.9-2.2 4.8" />
        <path d="M46 24.5c2.5 5.5 1 12.5-3.5 16.3" />
        <path d="m43 36.3-2.3-4.8-4.8 2.1" />
        <path d="M33.5 48.5c-6.5.7-12.5-3.2-14.4-9.4" />
        <path d="m23.7 40.6-4.9-1.7 1.3-5.1" />
      </g>

      {/* Central leaf */}
      <path
        d="M30.5 43.5c-.2-9.4 5.8-17.2 14.6-19.8-.4 9.3-6.2 17.1-14.6 19.8Z"
        fill="#DDFCE8"
      />
      <path
        d="M29.5 44.5c2.6-7.3 7.5-13.4 14.2-18.4"
        stroke="#116640"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Cloud({ x, y, scale = 1, opacity = 0.85 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <path
        d="M8 28a10 10 0 0 1 1.2-19.9 14 14 0 0 1 26.1-2.4A11.5 11.5 0 0 1 57 15.5 9.5 9.5 0 0 1 55 34H10A8 8 0 0 1 8 28Z"
        fill="#FFFFFF"
      />
    </g>
  );
}

function EcoTree({ x, y, scale = 1, dark = false }) {
  const canopy = dark ? "#1E8B56" : "#34AD6C";
  const canopyLight = dark ? "#2BA268" : "#5BC789";

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="20" ry="5" fill="#1A6B43" fillOpacity="0.12" />
      <rect x="-3.5" y="-30" width="7" height="30" rx="3" fill="#8C664B" />
      <circle cx="-10" cy="-37" r="14" fill={canopy} />
      <circle cx="10" cy="-36" r="13" fill={canopy} />
      <circle cx="0" cy="-48" r="16" fill={canopyLight} />
      <circle cx="-5" cy="-53" r="7" fill="#8CE0AE" fillOpacity="0.45" />
    </g>
  );
}

function CityBuilding({
  x,
  y,
  width,
  height,
  cols,
  rows,
  gradient,
  windowColor = "#D9F2E4",
  roof = "garden",
}) {
  const gapX = width / (cols + 1);
  const gapY = (height - 30) / (rows + 1);
  const windows = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      windows.push({
        key: `${row}-${col}`,
        x: x + gapX * (col + 1) - 6,
        y: y + 22 + gapY * (row + 1) - 6,
        highlight: (row + col) % 4 === 0,
      });
    }
  }

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="10"
        fill={gradient}
        stroke="#D3E9DC"
        strokeWidth="1.5"
      />
      {windows.map((w) => (
        <rect
          key={w.key}
          x={w.x}
          y={w.y}
          width="12"
          height="14"
          rx="3"
          fill={w.highlight ? "#AEE3C6" : windowColor}
        />
      ))}

      {roof === "garden" && (
        <g>
          <rect x={x + 8} y={y - 6} width={width - 16} height="8" rx="4" fill="#2AA164" />
          <circle cx={x + 20} cy={y - 11} r="7" fill="#49BE7F" />
          <circle cx={x + width - 22} cy={y - 10} r="6" fill="#63CC93" />
        </g>
      )}

      {roof === "solar" && (
        <g>
          <rect x={x + 10} y={y - 8} width={width - 20} height="6" rx="2" fill="#2C8E72" />
          <path d={`M${x + 16} ${y - 10} l14 -9 h20 l-14 9 z`} fill="#1F6B6E" />
          <path d={`M${x + 38} ${y - 10} l14 -9 h20 l-14 9 z`} fill="#268485" />
        </g>
      )}

      {roof === "leaf" && (
        <g>
          <circle cx={x + width / 2} cy={y + 10} r="11" fill="#E3F7EA" />
          <path
            d={`M${x + width / 2 - 2} ${y + 16}c0-5 3.5-9 8-10-.3 5-3.3 9-8 10Z`}
            fill="#25965B"
          />
        </g>
      )}
    </g>
  );
}

function RecycleBin({ x, y, color, shade, symbol = "recycle" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="19" cy="52" rx="20" ry="5" fill="#145A38" fillOpacity="0.14" />
      <rect x="4" y="12" width="30" height="38" rx="7" fill={color} />
      <path d="M4 22h30v22a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V22Z" fill={shade} fillOpacity="0.28" />
      <rect x="1" y="7" width="36" height="8" rx="4" fill={shade} />
      <rect x="13" y="3" width="12" height="5" rx="2.5" fill={shade} />
      {symbol === "recycle" ? (
        <g
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <path d="m15 26 4-6 4 6" />
          <path d="m14 34 4 6 4-6" />
          <path d="M23 26h5l2.5 4" />
          <path d="M25 40h-5l-2.5-4" />
        </g>
      ) : (
        <path
          d="M19 41c-.1-6.2 3.9-11.3 9.7-13-.3 6.1-4.1 11.2-9.7 13Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
      )}
    </g>
  );
}

/**
 * Flat vector illustration of a clean, green city with trees, skyline,
 * renewable energy and sorted recycling bins.
 */
export function EcoCityIllustration({ className = "" }) {
  const uid = useId().replace(/:/g, "");

  return (
    <svg
      className={className}
      viewBox="0 0 640 470"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration of a clean city with trees and waste recycling"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="320" y1="0" x2="320" y2="390" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EAF9F0" />
          <stop offset="1" stopColor="#CDEEDA" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="0" cy="0" r="1" gradientTransform="translate(520 88) rotate(90) scale(70)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE49A" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFE49A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-hill1`} x1="0" y1="230" x2="640" y2="350" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C6EAD4" />
          <stop offset="1" stopColor="#A9DEC0" />
        </linearGradient>
        <linearGradient id={`${uid}-ground`} x1="320" y1="350" x2="320" y2="470" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8FD7A9" />
          <stop offset="1" stopColor="#61BE88" />
        </linearGradient>
        <linearGradient id={`${uid}-b1`} x1="70" y1="250" x2="140" y2="372" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EEF8F1" />
        </linearGradient>
        <linearGradient id={`${uid}-b2`} x1="150" y1="198" x2="234" y2="372" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E4F5EA" />
        </linearGradient>
        <linearGradient id={`${uid}-b3`} x1="244" y1="232" x2="320" y2="372" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F7FCF9" />
          <stop offset="1" stopColor="#E6F4EC" />
        </linearGradient>
        <linearGradient id={`${uid}-b4`} x1="330" y1="172" x2="422" y2="372" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E1F3E8" />
        </linearGradient>
        <linearGradient id={`${uid}-b5`} x1="432" y1="224" x2="506" y2="372" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#EAF7F0" />
        </linearGradient>
        <linearGradient id={`${uid}-b6`} x1="516" y1="260" x2="578" y2="372" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5FCF8" />
          <stop offset="1" stopColor="#E3F4EA" />
        </linearGradient>
      </defs>

      {/* Sky and sunlight */}
      <rect x="0" y="0" width="640" height="470" rx="28" fill={`url(#${uid}-sky)`} />
      <circle cx="520" cy="88" r="70" fill={`url(#${uid}-sun)`} />
      <circle cx="520" cy="88" r="28" fill="#FFE6A3" />
      <Cloud x={54} y={40} scale={0.95} opacity={0.9} />
      <Cloud x={355} y={54} scale={0.72} opacity={0.78} />
      <Cloud x={230} y={108} scale={0.5} opacity={0.55} />

      {/* Distant hills */}
      <path
        d="M0 286c72-44 166-38 254-14 92 25 184-54 386-18v216H0V286Z"
        fill={`url(#${uid}-hill1)`}
      />
      <path
        d="M0 320c100-38 198-12 310-4 120 8 216-40 330-18v172H0V320Z"
        fill="#B5E3C8"
        fillOpacity="0.75"
      />

      {/* Wind turbine */}
      <g opacity="0.9">
        <path d="M578 238 574 372h8l-4-134Z" fill="#E9F7EF" />
        <circle cx="578" cy="236" r="6" fill="#FFFFFF" stroke="#B9DFC9" strokeWidth="2" />
        <g stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round">
          <path d="M578 232 578 196" />
          <path d="m581 238 32 18" />
          <path d="m575 238-31 19" />
        </g>
      </g>

      {/* Clean city skyline */}
      <ellipse cx="320" cy="370" rx="290" ry="16" fill="#2C8C5C" fillOpacity="0.09" />
      <CityBuilding x={72} y={250} width={68} height={122} cols={2} rows={3} gradient={`url(#${uid}-b1)`} roof="garden" />
      <CityBuilding x={150} y={198} width={84} height={174} cols={3} rows={4} gradient={`url(#${uid}-b2)`} roof="solar" />
      <CityBuilding x={244} y={234} width={76} height={138} cols={2} rows={3} gradient={`url(#${uid}-b3)`} roof="garden" />
      <CityBuilding x={330} y={172} width={92} height={200} cols={3} rows={5} gradient={`url(#${uid}-b4)`} roof="leaf" />
      <CityBuilding x={432} y={224} width={74} height={148} cols={2} rows={3} gradient={`url(#${uid}-b5)`} roof="solar" />
      <CityBuilding x={516} y={260} width={62} height={112} cols={2} rows={2} gradient={`url(#${uid}-b6)`} roof="garden" />

      {/* Foreground park ground and footpath */}
      <path d="M0 370c150-22 460-22 640 0v100H0V370Z" fill={`url(#${uid}-ground)`} />
      <path d="M255 470c22-38 48-62 68-100h46c-12 42-24 68-32 100h-82Z" fill="#E9F6EC" fillOpacity="0.85" />
      <path d="M0 392c90-14 150-10 226 2" stroke="#B5E7C7" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <path d="M430 394c76-12 140-12 210 0" stroke="#B5E7C7" strokeWidth="3" strokeLinecap="round" opacity="0.7" />

      {/* Trees */}
      <EcoTree x={48} y={402} scale={1.08} dark />
      <EcoTree x={122} y={418} scale={0.78} />
      <EcoTree x={206} y={382} scale={0.62} />
      <EcoTree x={478} y={382} scale={0.6} />
      <EcoTree x={572} y={404} scale={1.02} dark />
      <EcoTree x={618} y={430} scale={0.72} />

      {/* Bushes and small flowers */}
      <g fill="#38AC6E">
        <circle cx="168" cy="420" r="10" />
        <circle cx="181" cy="422" r="8" />
        <circle cx="528" cy="416" r="9" />
        <circle cx="540" cy="419" r="7" />
      </g>
      <g fill="#FFF4C2">
        <circle cx="152" cy="438" r="3" />
        <circle cx="215" cy="426" r="3" />
        <circle cx="504" cy="438" r="3" />
        <circle cx="555" cy="436" r="3" />
      </g>

      {/* Resident dropping a recyclable into the bin */}
      <g transform="translate(300 368)">
        <ellipse cx="22" cy="70" rx="20" ry="5" fill="#145A38" fillOpacity="0.14" />
        <circle cx="20" cy="8" r="9" fill="#F3C6A5" />
        <path d="M11 8a9 9 0 0 1 18-1c-2-6-8-9-14-7-3 1-5 4-4 8Z" fill="#27483B" />
        <path d="M12 20c0-3 3-5 8-5s8 2 8 5l3 24H9l3-24Z" fill="#178558" />
        <path d="M13 44h6l-2 24h-6l2-24Z" fill="#2F5547" />
        <path d="M23 44h6l4 24h-6l-4-24Z" fill="#2F5547" />
        <path d="M28 23 44 34" stroke="#F3C6A5" strokeWidth="6" strokeLinecap="round" />
        <path d="M13 24 5 36" stroke="#F3C6A5" strokeWidth="6" strokeLinecap="round" />
        <rect x="44" y="30" width="7" height="11" rx="2" fill="#7FD3E8" transform="rotate(18 44 30)" />
      </g>

      {/* Sorted recycling bins */}
      <RecycleBin x={362} y={386} color="#2FA36B" shade="#1A7B4C" symbol="leaf" />
      <RecycleBin x={404} y={386} color="#3E9CC7" shade="#267AA2" symbol="recycle" />
      <RecycleBin x={446} y={386} color="#E2A63A" shade="#C08422" symbol="recycle" />

      {/* Floating eco leaves */}
      <g fill="#FFFFFF" fillOpacity="0.85">
        <path d="M96 176c0-6 4-10 10-12-.2 6-4 10-10 12Z" />
        <path d="M474 148c0-5 4-9 9-10-.2 5-3.5 9-9 10Z" />
        <path d="M268 140c0-4 3-7 7-8-.2 4-3 7-7 8Z" />
      </g>
      <circle cx="118" cy="196" r="3" fill="#35B975" fillOpacity="0.45" />
      <circle cx="492" cy="168" r="3" fill="#35B975" fillOpacity="0.45" />
    </svg>
  );
}
