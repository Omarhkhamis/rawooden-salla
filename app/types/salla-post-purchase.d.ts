import type { DetailedHTMLProps, HTMLAttributes } from 'react';

// `<salla-post-purchase>` (twilight-components ≥ 3.0.97) is not in the engine's
// ambient JSX list yet. It takes no attributes: it reads the order from the page config.
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'salla-post-purchase': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}
