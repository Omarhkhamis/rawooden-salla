import { memo, useEffect, useRef, useState } from 'react';
import { NajdiBand, useInView } from '../../rawooden/Decor';
import { on, rows, text } from '../../../lib/rwBlock';

/**
 * `rw-story` home block — "From trunk to masterpiece": a dark band with tree
 * rings that draw themselves in when the section shows, and numbered steps
 * whose gold line fills and lights each step as the visitor scrolls past.
 * Steps are a collection (title + text) in the block.
 * Styling: `04-components/rw-home.scss` (`.rw-story`).
 */

/** Seeded so the server and the browser draw the exact same rings. */
function buildRings() {
  let seed = 11;
  const rnd = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const N = 14;
  const cx = 196;
  const cy = 196;
  const out: { d: string; gold: boolean; i: number }[] = [];
  for (let i = 1; i <= N; i++) {
    const base = 8 + i * 12.6;
    const a1 = rnd() * 6.28;
    const a2 = rnd() * 6.28;
    const ox = i * 0.9;
    const oy = i * 0.45;
    let d = '';
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2;
      const r = base * (1 + 0.045 * Math.sin(3 * a + a1) + 0.03 * Math.sin(5 * a + a2) + 0.015 * Math.sin(11 * a + i));
      d += `${k ? 'L' : 'M'}${(cx + ox + r * Math.cos(a)).toFixed(1)} ${(cy + oy + r * Math.sin(a) * 0.94).toFixed(1)}`;
    }
    out.push({ d: `${d}Z`, gold: i % 5 === 0, i });
  }
  return out;
}

const RINGS = buildRings();

function Rings() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, 0.25);
  return (
    <div ref={ref} className={`rw-story__rings${seen ? ' is-in' : ''}`} aria-hidden="true">
      <svg viewBox="-12 -12 436 424" focusable="false">
        {RINGS.map((ring) => (
          <path
            key={ring.i}
            className={`rw-ring${ring.gold ? ' rw-ring--gold' : ''}`}
            pathLength={1}
            style={{ ['--i' as string]: ring.i }}
            d={ring.d}
          />
        ))}
        <path className="rw-crack" d="M214 190L246 180L281 176L318 160L352 152L398 136" />
        <path className="rw-crack" d="M190 214L176 248L170 286L152 330" />
        <circle className="rw-pith" cx="196" cy="196" r="3.5" />
      </svg>
    </div>
  );
}

export const RwStory = memo(function RwStory({ data }: { data: Record<string, unknown> }) {
  const steps = rows(data.steps, 'steps')
    .map((get) => ({ title: text(get('title')), text: text(get('text')) }))
    .filter((s) => s.title || s.text);

  const box = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      const el = box.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.75 - r.top) / Math.max(1, r.height)));
      setProgress(p);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!steps.length) return null;

  return (
    <div className="rw-story">
      <NajdiBand />
      <div className="rw-wrap rw-story__in">
        <div className="rw-story__head">
          {text(data.eyebrow) && <p className="rw-eyebrow">{text(data.eyebrow)}</p>}
          {text(data.title) && <h2>{text(data.title)}</h2>}
        </div>
        {on(data.show_rings) && <Rings />}
        <div className="rw-story__steps" ref={box}>
          <span className="rw-story__line" aria-hidden="true">
            <i style={{ transform: `scaleY(${progress})` }} />
          </span>
          {steps.map((s, k) => (
            <article key={k} className={`rw-sstep${progress >= k / steps.length - 0.02 ? ' is-on' : ''}`}>
              <span className="rw-sstep__no">{String(k + 1).padStart(2, '0')}</span>
              {s.title && <h3>{s.title}</h3>}
              {s.text && <p>{s.text}</p>}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
});
