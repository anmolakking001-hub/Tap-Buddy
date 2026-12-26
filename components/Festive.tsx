import type { CSSProperties } from 'react';

// Fixed pseudo-random positions: same on every render, no layout work while animating.
const FLAKES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 47) % 100,
  size: 2 + (i % 4),
  duration: 8 + ((i * 7) % 9),
  delay: -((i * 13) % 17),
  drift: ((i % 5) - 2) * 14,
}));

export function Snow() {
  return (
    <div className="snow" aria-hidden>
      {FLAKES.map((f, i) => (
        <i key={i} style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.duration}s`, animationDelay: `${f.delay}s`, '--drift': `${f.drift}px` } as CSSProperties} />
      ))}
    </div>
  );
}

/** Settled snow on a card: the CSS band follows the card's rounded corners, the SVG adds lumps and drips. */
export function Drift({ flip }: { flip?: boolean }) {
  return (
    <span className={`drift ${flip ? 'drift-flip' : ''}`} aria-hidden>
      <svg viewBox="0 0 200 14" preserveAspectRatio="none">
        <path d="M0 5.500C8 3 16 1 34 1.500S62 5 84 4S118 1.500 136 3S160 5 172 2.500S192 3 200 5.500C194 7 188 7 182 7.500C178 8 178 11.500 174 11.500S170 8 164 7.500L104 7C99 7 99 9.500 95 9.500S91 7 86 7L44 7.500C40 8 40 13 35 13S30 8 24 7.500C16 7 6 7 0 5.500Z" />
      </svg>
    </span>
  );
}

const BURSTS = [
  { x: 18, y: 20, color: '#f6c453', delay: 0 },
  { x: 80, y: 16, color: '#7dd3fc', delay: 0.25 },
  { x: 50, y: 34, color: '#f472b6', delay: 0.5 },
];

export function Fireworks() {
  return (
    <div className="fireworks" aria-hidden>
      {BURSTS.map((b) => (
        <span key={b.x} style={{ left: `${b.x}%`, top: `${b.y}%` }}>
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ '--a': `${(i * 360) / 14}deg`, background: b.color, color: b.color, animationDelay: `${b.delay}s` } as CSSProperties} />
          ))}
        </span>
      ))}
    </div>
  );
}
