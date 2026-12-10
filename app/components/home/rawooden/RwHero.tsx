import { memo } from 'react';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { Rosette } from '../../rawooden/Decor';
import { imageUrl, linkUrl, on, text } from '../../../lib/rwBlock';

/**
 * `rw-hero` home block — the "gallery stage": a warm panel with the eyebrow,
 * headline and line of copy on one side and a single carved piece standing on a
 * slowly turning Najdi rosette on the other. Every word and the image are block
 * fields. Line breaks typed in the headline are kept.
 * Styling: `04-components/rw-home.scss` (`.rw-hero`).
 */
export interface RwHeroProps {
  data: Record<string, unknown>;
  priority?: boolean;
}

export const RwHero = memo(function RwHero({ data, priority }: RwHeroProps) {
  const eyebrow = text(data.eyebrow);
  const title = text(data.title);
  const body = text(data.text);
  const image = imageUrl(data.image);
  const buttonText = text(data.button_text);
  const buttonUrl = linkUrl(data.button_url);

  if (!title && !image) return null;

  return (
    <div className="rw-wrap rw-hero">
      <div className="rw-stage">
        <div className="rw-stage__txt">
          {eyebrow && <span className="rw-stage__eye">{eyebrow}</span>}
          {title && (
            <h2 className="rw-stage__title">
              {title.split(/\n+/).map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </h2>
          )}
          {body && <p>{body}</p>}
          {buttonText && buttonUrl && (
            <Link to={buttonUrl} className="rw-btn rw-btn--dark">
              {buttonText}
            </Link>
          )}
        </div>
        <div className="rw-stage__art" aria-hidden="true">
          <span className="rw-stage__light" />
          {on(data.show_rosette) && (
            <span className="rw-stage__ros">
              <Rosette />
            </span>
          )}
          {image && (
            <Image
              className="rw-stage__piece"
              src={image}
              alt=""
              width={300}
              height={300}
              noWrapper
              objectFit="contain"
              priority={priority}
              sizes="(min-width: 860px) 300px, 46vw"
            />
          )}
        </div>
      </div>
    </div>
  );
});
