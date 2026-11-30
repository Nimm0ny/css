import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { PillGroup } from '@nimm0ny/css';
import {
  ALL_TAGS,
  CATALOG_ITEMS,
  CATEGORY_LABELS,
  type CatalogCategory,
} from './catalog';
import { DetailModal, type GalleryTheme } from './DetailModal';
import { SearchIcon } from './GalleryIcons';
import { ShelfCard } from './ShelfCard';
import './GalleryApp.css';

type FilterTab = 'all' | 'starred' | CatalogCategory;

const STARRED_KEY = 'nimm0ny-css-starred-v1';
const THEME_KEY = 'nimm0ny-css-theme-v1';

function readStarred(): string[] {
  try {
    const raw = window.localStorage.getItem(STARRED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === 'string')
      : [];
  } catch {
    return [];
  }
}

function readTheme(): GalleryTheme {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'paper' || saved === 'dark') {
      return saved;
    }
  } catch {
    return 'paper';
  }
  return 'paper';
}

function readHashItem(): string | null {
  const match = window.location.hash.match(/^#\/item\/(.+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function GalleryApp(): ReactElement {
  const [theme, setTheme] = useState<GalleryTheme>(readTheme);
  const [tab, setTab] = useState<FilterTab>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [starredList, setStarredList] = useState<string[]>(readStarred);
  const [openName, setOpenName] = useState<string | null>(readHashItem);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      return;
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STARRED_KEY, JSON.stringify(starredList));
    } catch {
      return;
    }
  }, [starredList]);

  useEffect(() => {
    const onHashChange = (): void => setOpenName(readHashItem());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        !openName
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [openName]);

  const starredSet = useMemo(() => new Set(starredList), [starredList]);

  const toggleStar = (name: string): void => {
    setStarredList((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const openItem = (name: string): void => {
    window.location.hash = `#/item/${encodeURIComponent(name)}`;
    setOpenName(name);
  };

  const closeItem = (): void => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setOpenName(null);
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (tab === 'starred' && !starredSet.has(item.name)) return false;
      if (tab !== 'all' && tab !== 'starred' && item.category !== tab) return false;
      if (activeTag && !item.tags.includes(activeTag)) return false;
      if (!q) return true;
      const haystack = [
        item.issue,
        item.name,
        item.titleZh,
        item.description,
        ...item.tags,
        ...item.cssVars,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }).sort((a, b) => {
      if (tab === 'all') {
        const starDiff = Number(starredSet.has(b.name)) - Number(starredSet.has(a.name));
        if (starDiff !== 0) return starDiff;
      }
      return a.issue.localeCompare(b.issue);
    });
  }, [tab, activeTag, query, starredSet]);

  const activeItem = useMemo(
    () => CATALOG_ITEMS.find((item) => item.name === openName) ?? null,
    [openName],
  );

  const counts = useMemo(
    () => ({
      all: CATALOG_ITEMS.length,
      starred: starredList.length,
      motion: CATALOG_ITEMS.filter((i) => i.category === 'motion').length,
      primitives: CATALOG_ITEMS.filter((i) => i.category === 'primitives').length,
      charts: CATALOG_ITEMS.filter((i) => i.category === 'charts').length,
    }),
    [starredList.length],
  );

  return (
    <div className="nc-gal-root" data-theme={theme}>
      <div className="nc-gal-container">
        <header className="nc-gal-masthead">
          <div className="nc-gal-brand">
            <span className="nc-gal-vol">VOL. 01 · ARCHIVE</span>
            <h1>NIMM0NY / CSS</h1>
            <p>高信噪比轻量前端设计与动效杂志书架 · OKLCH 三主题</p>
          </div>

          <div className="nc-gal-top-tools">
            <label className="nc-gal-search">
              <SearchIcon size={15} />
              <input
                ref={searchRef}
                type="search"
                value={query}
                placeholder="搜组件、标签或 --css 变量…"
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>/</kbd>
            </label>

            <PillGroup
              size="sm"
              ariaLabel="全局主题"
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'paper', label: 'Paper' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
          </div>
        </header>

        <section className="nc-gal-toolbar" aria-label="分类与标签筛选">
          <PillGroup
            size="md"
            ariaLabel="组件分类"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'all', label: '全部陈列', count: counts.all },
              { value: 'starred', label: '星标收藏', count: counts.starred },
              { value: 'motion', label: CATEGORY_LABELS.motion, count: counts.motion },
              { value: 'primitives', label: CATEGORY_LABELS.primitives, count: counts.primitives },
              { value: 'charts', label: CATEGORY_LABELS.charts, count: counts.charts },
            ]}
          />

          <div className="nc-gal-tag-rail">
            {ALL_TAGS.map((tag) => {
              const selected = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  className="nc-gal-tag-btn"
                  aria-pressed={selected}
                  onClick={() => setActiveTag(selected ? null : tag)}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        </section>

        {filteredItems.length > 0 ? (
          <main className="nc-gal-grid">
            {filteredItems.map((item) => (
              <ShelfCard
                key={item.name}
                item={item}
                starred={starredSet.has(item.name)}
                onToggleStar={toggleStar}
                onOpen={openItem}
              />
            ))}
          </main>
        ) : (
          <div className="nc-gal-empty">
            <p>没有找到匹配的组件或 CSS 变量。</p>
            <button
              type="button"
              className="nc-gal-reset-btn"
              onClick={() => {
                setTab('all');
                setActiveTag(null);
                setQuery('');
              }}
            >
              重置筛选条件
            </button>
          </div>
        )}
      </div>

      {activeItem && (
        <DetailModal
          item={activeItem}
          theme={theme}
          starred={starredSet.has(activeItem.name)}
          onThemeChange={setTheme}
          onToggleStar={toggleStar}
          onClose={closeItem}
        />
      )}
    </div>
  );
}
