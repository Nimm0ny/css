import { useEffect, useRef, useState, type ReactElement } from 'react';
import type { CatalogItem } from './catalog';
import { StarIcon } from './GalleryIcons';
import { LiveStudyFrame, type GalleryTheme } from './LiveStudyFrame';

export interface ShelfCardProps {
  item: CatalogItem;
  theme: GalleryTheme;
  starred: boolean;
  onToggleStar: (name: string) => void;
  onOpen: (name: string) => void;
}

export function ShelfCard({
  item,
  theme,
  starred,
  onToggleStar,
  onOpen,
}: ShelfCardProps): ReactElement {
  const stageRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article className="nc-gal-card">
      <div
        className="nc-gal-stage"
        ref={stageRef}
        onClick={() => onOpen(item.name)}
      >
        {inView && item.kind === 'study' ? (
          <div className="nc-gal-study-wrap">
            <LiveStudyFrame html={item.html} css={item.css} theme={theme} />
          </div>
        ) : inView && item.kind === 'component' ? (
          <div
            className="nc-gal-stage-inner"
            style={
              item.previewScale === 1
                ? undefined
                : { transform: `scale(${item.previewScale})` }
            }
          >
            {item.variants[0]?.render()}
          </div>
        ) : null}
      </div>

      <footer className="nc-gal-card-foot">
        <button
          type="button"
          className="nc-gal-card-link"
          onClick={() => onOpen(item.name)}
        >
          <span className="nc-gal-card-title">{item.titleZh}</span>
          <span className="nc-gal-card-symbol">{item.name}</span>
        </button>

        <button
          type="button"
          className="nc-gal-star-btn"
          aria-label={starred ? `取消收藏 ${item.name}` : `收藏 ${item.name}`}
          aria-pressed={starred}
          data-starred={starred}
          onClick={() => onToggleStar(item.name)}
        >
          <StarIcon size={14} filled={starred} />
        </button>
      </footer>
    </article>
  );
}
