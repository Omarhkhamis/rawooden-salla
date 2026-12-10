import { memo, useEffect, useId, useRef, useState, type RefObject } from 'react';

/**
 * Rawooden decorative pieces: the Najdi rosette behind category images and the
 * hero piece, and the gold line ornament that draws itself in. Pure SVG built
 * from fixed numbers, so the server and the browser render the same markup.
 * Styling: `04-components/rw-base.scss`.
 */

const C = 100;
const pt = (r: number, a: number) =>
  `${(C + r * Math.cos(a)).toFixed(1)},${(C + r * Math.sin(a)).toFixed(1)}`;

const TEETH = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2;
  const h = Math.PI / 48;
  return `${pt(90, a - h)} ${pt(99, a)} ${pt(90, a + h)}`;
});

const PETALS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return `M${pt(74, a)} Q${pt(80, a + 0.11)} ${pt(86, a)} Q${pt(80, a - 0.11)} ${pt(74, a)}Z`;
});

/** The round Najdi pattern (teeth ring, two lines, petals). */
export const Rosette = memo(function Rosette({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`rw-ros ${className}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`rwRos${id}`}>
          <stop offset="0" stopColor="#f6eee2" />
          <stop offset=".7" stopColor="#f3e9da" />
          <stop offset="1" stopColor="#f3e9da" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="99" fill={`url(#rwRos${id})`} />
      <g>
        {TEETH.map((points) => (
          <polygon key={points} className="rw-ros__tt" points={points} />
        ))}
      </g>
      <circle className="rw-ros__ln" cx="100" cy="100" r="88" />
      <g>
        {PETALS.map((d) => (
          <path key={d} className="rw-ros__pt" d={d} />
        ))}
      </g>
      <circle className="rw-ros__ln" cx="100" cy="100" r="72" />
    </svg>
  );
});

/**
 * True once the element has been on screen (and stays true). False on the
 * server and before hydration, so the drawn-in state only ever animates in.
 */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  threshold = 0.2
): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}

/** The gold line ornament with a diamond in the middle; draws in when it scrolls into view. */
export const Ornament = memo(function Ornament({ className = '' }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, 0.5);
  return (
    <svg
      ref={ref}
      className={`rw-orn${seen ? ' is-in' : ''} ${className}`}
      viewBox="0 0 200 30"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="rw-orn__ln"
        pathLength={1}
        d="M92 15C80 15 74 6 62 8 52 10 52 23 62 22 69 21 68 13 61 14M46 15H20"
      />
      <path
        className="rw-orn__ln"
        pathLength={1}
        d="M108 15C120 15 126 6 138 8 148 10 148 23 138 22 131 21 132 13 139 14M154 15H180"
      />
      <path className="rw-orn__dia" d="M100 8l6 7-6 7-6-7z" />
    </svg>
  );
});

/** The repeating gold triangle band (Najdi border) at the top of the dark sections. */
export function NajdiBand() {
  return <div className="rw-najdi-band" aria-hidden="true" />;
}

/** Five gold stars, as text so it scales with the font. */
export function Stars({ value = 5, className = '' }: { value?: number; className?: string }) {
  const n = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className={`rw-stars ${className}`} aria-hidden="true">
      {'★'.repeat(n)}
      <span className="rw-stars__off">{'★'.repeat(5 - n)}</span>
    </span>
  );
}
