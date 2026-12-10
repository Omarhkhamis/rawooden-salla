import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useDragScroll } from '../../hooks/useDragScroll';
import { forwardSign } from '../../lib/scrollDirection';

/**
 * Rawooden horizontal rail: the row every product section uses (best sellers,
 * offers, gallery wall, heritage, stones) plus categories and reviews.
 *
 *  - Round arrows in the section head (or wherever `renderArrows` puts them),
 *    disabled at each end and hidden when everything fits.
 *  - A short progress bar under the row.
 *  - Mouse drag on desktop, native momentum on touch, RTL-aware.
 *  - On phones/tablets the far edge fades while there is more to scroll.
 *  - An optional "View all" card at the end.
 *
 * Styling: `04-components/rw-base.scss` (`.rw-rail*`, `.rw-arr`, `.rw-prog`).
 */

interface RailState {
  fits: boolean;
  atStart: boolean;
  atEnd: boolean;
  visible: number;
  progress: number;
}

function readRail(el: HTMLElement): RailState {
  const max = el.scrollWidth - el.clientWidth;
  const x = Math.abs(el.scrollLeft);
  return {
    fits: max <= 2,
    atStart: x <= 2,
    atEnd: x >= max - 2,
    visible: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1,
    progress: max > 0 ? Math.min(1, x / max) : 0,
  };
}

function step(el: HTMLElement): number {
  const first = el.firstElementChild as HTMLElement | null;
  const gap = parseFloat(getComputedStyle(el).columnGap) || 12;
  return (first?.offsetWidth || 240) + gap;
}

export function ChevronStart() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function ChevronEnd() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}

export interface RailArrowsProps {
  state: RailState | null;
  onPage: (dir: 1 | -1) => void;
  className?: string;
}

/** Previous / next buttons (previous points to the reading start). */
export function RailArrows({ state, onPage, className = '' }: RailArrowsProps) {
  const { t } = useTranslation();
  if (state?.fits) return null;
  return (
    <span className={`rw-rnav ${state ? '' : 'invisible'} ${className}`}>
      <button
        type="button"
        className="rw-arr"
        aria-label={t('blocks.home.reviews_prev', 'Previous')}
        disabled={state?.atStart ?? true}
        onClick={() => onPage(-1)}
      >
        <ChevronStart />
      </button>
      <button
        type="button"
        className="rw-arr"
        aria-label={t('blocks.home.reviews_next', 'Next')}
        disabled={state?.atEnd ?? false}
        onClick={() => onPage(1)}
      >
        <ChevronEnd />
      </button>
    </span>
  );
}

/** Hook form, for sections whose arrows live outside the standard head (best sellers, offers). */
export function useRail() {
  const track = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RailState | null>(null);
  const sync = useCallback(() => {
    const el = track.current;
    if (el) setState(readRail(el));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (typeof ResizeObserver === 'undefined') {
      sync();
      return;
    }
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sync]);

  const page = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const s = step(el);
    const perPage = Math.max(1, Math.floor((el.clientWidth + 4) / s));
    el.scrollBy({ left: dir * forwardSign(el) * s * perPage, behavior: 'smooth' });
  }, []);

  return { track, state, sync, page };
}

export interface RailTrackProps {
  rail: ReturnType<typeof useRail>;
  className?: string;
  children: ReactNode;
  /** Show the progress bar under the row. */
  progress?: boolean;
  label?: string;
}

/** The scrolling row itself, plus its progress bar. */
export function RailTrack({ rail, className = '', children, progress = true, label }: RailTrackProps) {
  const { dragging, ...drag } = useDragScroll(rail.track);
  const s = rail.state;
  const fade = s && !s.fits && !s.atEnd;
  const width = Math.max(12, (s?.visible ?? 1) * 100);
  return (
    <>
      <div
        ref={rail.track}
        className={['rw-rail', className, dragging && 'is-dragging', fade && 'is-fade-end']
          .filter(Boolean)
          .join(' ')}
        onScroll={rail.sync}
        role={label ? 'region' : undefined}
        aria-label={label}
        {...drag}
      >
        {children}
      </div>
      {progress && s && !s.fits && (
        <div className="rw-prog" aria-hidden="true">
          <i
            style={{
              width: `${width}%`,
              insetInlineStart: `${(s.progress * (100 - width)).toFixed(2)}%`,
            }}
          />
        </div>
      )}
    </>
  );
}

/** "View all" card closing a product row. */
export function MoreCard({ url, label }: { url: string; label: string }) {
  return (
    <Link to={url} className="rw-more-card">
      <span className="rw-more-card__ic">
        <ChevronEnd />
      </span>
      <b>{label}</b>
    </Link>
  );
}

export interface SectionHeadProps {
  title?: string;
  subtitle?: string;
  viewAllUrl?: string;
  viewAllLabel?: string;
  arrows?: ReactNode;
  as?: 'h2' | 'h3';
}

/** Section heading: title + subtitle on the start side; "View all" + arrows on the end side. */
export function SectionHead({ title, subtitle, viewAllUrl, viewAllLabel, arrows, as: H = 'h2' }: SectionHeadProps) {
  const { t } = useTranslation();
  if (!title && !subtitle && !viewAllUrl && !arrows) return null;
  return (
    <div className="rw-shead">
      <div className="rw-shead__txt">
        {title && <H className="rw-h2">{title}</H>}
        {subtitle && <p className="rw-sub">{subtitle}</p>}
      </div>
      <div className="rw-shead__end">
        {viewAllUrl && (
          <Link to={viewAllUrl} className="rw-lnk">
            {viewAllLabel || t('blocks.home.display_all', 'View all')}
          </Link>
        )}
        {arrows}
      </div>
    </div>
  );
}
