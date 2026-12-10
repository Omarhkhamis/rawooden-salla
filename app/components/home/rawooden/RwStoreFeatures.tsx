import { memo } from 'react';

/**
 * Re-skin of the engine's `store-features` block (same key, same data): the
 * design's "trust" strip — icon, bold title and a muted line, two columns on
 * phones and four on desktop, above a hairline. Icons are the `sicon-*` the
 * merchant picks in the editor.
 * Styling: `04-components/rw-home.scss` (`.rw-trust`).
 */
interface Feature {
  icon?: string;
  title?: string;
  description?: string;
  text?: string;
}

export const RwStoreFeatures = memo(function RwStoreFeatures({
  data,
}: {
  data: { features?: Feature[]; [key: string]: unknown };
}) {
  const features = (data.features ?? []).filter((f) => f && (f.title || f.description || f.text));
  if (!features.length) return null;
  return (
    <div className="rw-wrap">
      <div className="rw-trust">
        {features.map((f, i) => (
          <div key={`${f.title}${i}`} className="rw-trust__item">
            {f.icon && <i className={`rw-trust__ic ${f.icon}`} aria-hidden="true" />}
            <span>
              {f.title && <strong>{f.title}</strong>}
              {f.description ?? f.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});
