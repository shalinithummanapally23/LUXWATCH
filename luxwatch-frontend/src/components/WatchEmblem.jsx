import { useEffect, useState } from 'react';

export default function WatchEmblem({ variant = 'gold', brandLabel = 'ROLEX / OMEGA', size = 210 }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = now.getSeconds();
  const minutes = now.getMinutes() + seconds / 60;
  const hours = (now.getHours() % 12) + minutes / 60;

  const isRose = variant === 'rose';
  const strokeMain = isRose ? '#E8A5AD' : '#D4AF37';
  const strokeSoft = isRose ? 'rgba(232,165,173,0.3)' : 'rgba(212,175,55,0.3)';
  const faceFill = isRose ? '#1e1014' : '#0b0b0f';
  const handHighlight = isRose ? '#FFF0F2' : '#FBF5B7';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      aria-label="Animated luxury mechanical timepiece"
    >
      <defs>
        <radialGradient id={`dialGrad-${variant}`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={isRose ? '#331a21' : '#1b1a22'} />
          <stop offset="100%" stopColor={faceFill} />
        </radialGradient>
      </defs>

      {/* Outer Bezel */}
      <circle cx="110" cy="110" r="102" fill="none" stroke={strokeMain} strokeWidth="2.5" />
      <circle cx="110" cy="110" r="94" fill={`url(#dialGrad-${variant})`} stroke={strokeSoft} strokeWidth="1.2" />

      {/* 12 Hour Baton Markers */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30;
        const isCardinal = i % 3 === 0;
        return (
          <line
            key={i}
            x1="110"
            y1={isCardinal ? '22' : '25'}
            x2="110"
            y2={isCardinal ? '36' : '33'}
            stroke={isCardinal ? handHighlight : strokeMain}
            strokeWidth={isCardinal ? '3' : '1.6'}
            strokeLinecap="round"
            transform={`rotate(${angle} 110 110)`}
          />
        );
      })}

      {/* Sub-dial text */}
      <text
        x="110"
        y="74"
        textAnchor="middle"
        fill={strokeMain}
        fontSize="8.5"
        fontFamily="Cinzel, serif"
        letterSpacing="2.5"
        fontWeight="700"
      >
        LUXWATCH
      </text>
      <text
        x="110"
        y="156"
        textAnchor="middle"
        fill={handHighlight}
        opacity="0.75"
        fontSize="7"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="2"
      >
        {brandLabel}
      </text>

      {/* Hour Hand */}
      <line
        x1="110"
        y1="116"
        x2="110"
        y2="62"
        stroke={handHighlight}
        strokeWidth="4.5"
        strokeLinecap="round"
        transform={`rotate(${hours * 30} 110 110)`}
      />

      {/* Minute Hand */}
      <line
        x1="110"
        y1="118"
        x2="110"
        y2="42"
        stroke={strokeMain}
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${minutes * 6} 110 110)`}
      />

      {/* Sweeping Second Hand */}
      <line
        x1="110"
        y1="126"
        x2="110"
        y2="32"
        stroke={isRose ? '#ff8fa3' : '#f5d061'}
        strokeWidth="1.4"
        strokeLinecap="round"
        transform={`rotate(${seconds * 6} 110 110)`}
      />

      {/* Center Pin */}
      <circle cx="110" cy="110" r="6" fill={strokeMain} />
      <circle cx="110" cy="110" r="2.5" fill={faceFill} />
    </svg>
  );
}
