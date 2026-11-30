import { useEffect, useRef, useState, type ReactElement } from 'react';
import { CATEGORY_LABELS, type CatalogItem } from './catalog';
import { ExpandIcon, StarIcon } from './GalleryIcons';
import { LiveStudyFrame, type SandboxTheme } from './LiveStudySandbox';

export interface ShelfCardProps {
  item: CatalogItem;
  theme: SandboxTheme;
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
      <header className="nc-gal-card-top">
        <span className="nc-gal-issue">NO. {item.issue}</span>
        <span className="nc-gal-cat">{CATEGORY_LABELS[item.category]}</span>
        <button
          type="button"
          className="nc-gal-icon-btn"
          aria-label={starred ? `取消收藏 ${item.name}` : `收藏 ${item.name}`}
          aria-pressed={starred}
          data-starred={starred}
          onClick={() => onToggleStar(item.name)}
        >
          <StarIcon size={14} filled={starred} />
        </button>
        <button
          type="button"
          className="nc-gal-icon-btn"
          aria-label={`展开 ${item.name} 详情`}
          onClick={() => onOpen(item.name)}
        >
          <ExpandIcon size={14} />
        </button>
      </header>

      <div className="nc-gal-stage" ref={stageRef}>
        {inView && item.kind === 'study' ? (
          <LiveStudyFrame html={item.html} css={item.css} theme={theme} />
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
          <div className="nc-gal-card-titles">
            <h2>{item.titleZh}</h2>
            <span className="nc-gal-card-symbol">{item.name}</span>
          </div>
          <span className="nc-gal-open-hint">
            {item.kind === 'study' ? '实时编辑 ↗' : '查看细节 ↗'}
          </span>
        </button>
        <div className="nc-gal-tags">
          {item.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="nc-gal-tag">
              #{tag}
            </span>
          ))}
        </div>
      </footer>
    </article>
  );
}
