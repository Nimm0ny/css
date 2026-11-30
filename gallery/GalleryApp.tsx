import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { PillGroup } from '@nimm0ny/css';
import {
  CATALOG_ITEMS,
  CATEGORY_LABELS,
  type CatalogCategory,
  type StudyCatalogItem,
} from './catalog';
import { DetailPane } from './DetailPane';
import {
  ChartIcon,
  CodeIcon,
  LayersIcon,
  SearchIcon,
  SparklesIcon,
  StarIcon,
} from './GalleryIcons';
import type { GalleryTheme } from './LiveStudyFrame';
import { ShelfCard } from './ShelfCard';
import './GalleryApp.css';

type FilterTab = 'all' | 'starred' | CatalogCategory;

const STARRED_KEY = 'nimm0ny-css-starred-v1';
const THEME_KEY = 'nimm0ny-css-theme-v1';

const DRAFT_STUDY_TEMPLATE: StudyCatalogItem = {
  kind: 'study',
  issue: 'NEW',
  slug: 'new-css-study',
  name: 'LiveSandbox',
  titleZh: '新建实时 HTML/CSS 碎片',
  category: 'studies',
  tags: ['pure-css', 'live-study'],
  description: '在右侧编辑 HTML / CSS，左侧实时渲染。开发态支持一键保存至 src/studies/。',
  files: [],
  cssVars: [],
  html: [
    '<button class="btn" type="button">',
    '  <span class="arrow">→</span>',
    '  <span>Try live CSS</span>',
    '</button>',
  ].join('\n'),
  css: [
    '.btn {',
    '  display: inline-flex;',
    '  align-items: center;',
    '  gap: 8px;',
    '  padding: 11px 20px;',
    '  border-radius: 999px;',
    '  background: var(--color-brand-primary);',
    '  color: var(--color-brand-contrast);',
    '  font: 600 14px/1 var(--font-sans);',
    '}',
    '.btn .arrow { transition: transform 240ms var(--ease-spring); }',
    '.btn:hover .arrow { transform: translateX(4px); }',
  ].join('\n'),
};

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
    return 'dark';
  }
  return 'dark';
}

function readHashItem(): string | null {
  const match = window.location.hash.match(/^#\/item\/(.+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function GalleryApp(): ReactElement {
  const [theme, setTheme] = useState<GalleryTheme>(readTheme);
  const [tab, setTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [starredList, setStarredList] = useState<string[]>(readStarred);
  const [openName, setOpenName] = useState<string | null>(readHashItem);
  const [draftOpen, setDraftOpen] = useState(false);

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
        !openName &&
        !draftOpen
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [openName, draftOpen]);

  const starredSet = useMemo(() => new Set(starredList), [starredList]);

  const toggleStar = (name: string): void => {
    setStarredList((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const openItem = (name: string): void => {
    setDraftOpen(false);
    window.location.hash = `#/item/${encodeURIComponent(name)}`;
    setOpenName(name);
  };

  const goBack = (): void => {
    setDraftOpen(false);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setOpenName(null);
  };

  const selectTab = (nextTab: FilterTab): void => {
    setTab(nextTab);
    if (openName || draftOpen) {
      goBack();
    }
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      if (tab === 'starred' && !starredSet.has(item.name)) return false;
      if (tab !== 'all' && tab !== 'starred' && item.category !== tab) return false;
      if (!q) return true;
      const haystack = [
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
  }, [tab, query, starredSet]);

  const activeItem = useMemo(
    () =>
      CATALOG_ITEMS.find(
        (item) =>
          item.name === openName || (item.kind === 'study' && item.slug === openName),
      ) ?? null,
    [openName],
  );

  const navItems: readonly { id: FilterTab; label: string; icon: ReactElement }[] = [
    { id: 'all', label: 'All', icon: <LayersIcon size={15} /> },
    { id: 'starred', label: 'Starred', icon: <StarIcon size={15} /> },
    { id: 'motion', label: CATEGORY_LABELS.motion, icon: <SparklesIcon size={15} /> },
    { id: 'primitives', label: CATEGORY_LABELS.primitives, icon: <LayersIcon size={15} /> },
    { id: 'charts', label: CATEGORY_LABELS.charts, icon: <ChartIcon size={15} /> },
    { id: 'studies', label: CATEGORY_LABELS.studies, icon: <CodeIcon size={15} /> },
  ];

  const showingDetail = Boolean(draftOpen || activeItem);

  return (
    <div className="nc-gal-root" data-theme={theme}>
      <header className="nc-gal-topbar">
        <button type="button" className="nc-gal-logo" onClick={() => selectTab('all')}>
          <span className="nc-gal-logo-mark" aria-hidden="true" />
          <span>nimm0ny</span>
          <span className="nc-gal-logo-sub">/ css</span>
        </button>

        <div className="nc-gal-top-right">
          <label className="nc-gal-search">
            <SearchIcon size={14} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder="Search components, tags, --tokens..."
              onChange={(e) => {
                setQuery(e.target.value);
                if (showingDetail) goBack();
              }}
            />
            <kbd>/</kbd>
          </label>

          <button
            type="button"
            className="nc-gal-create-btn"
            onClick={() => {
              setOpenName(null);
              setDraftOpen(true);
            }}
          >
            + Create
          </button>

          {!showingDetail && (
            <PillGroup
              size="sm"
              ariaLabel="全局主题"
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'paper', label: 'Paper' },
                { value: 'light', label: 'Light' },
              ]}
            />
          )}
        </div>
      </header>

      <div className="nc-gal-shell">
        <aside className="nc-gal-rail" aria-label="组件分类">
          <nav className="nc-gal-nav">
            {navItems.map((nav) => (
              <button
                key={nav.id}
                type="button"
                className="nc-gal-nav-item"
                aria-current={!showingDetail && tab === nav.id ? 'page' : undefined}
                onClick={() => selectTab(nav.id)}
              >
                {nav.icon}
                <span>{nav.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="nc-gal-main">
          {showingDetail ? (
            <DetailPane
              item={draftOpen ? DRAFT_STUDY_TEMPLATE : activeItem!}
              theme={theme}
              starred={activeItem ? starredSet.has(activeItem.name) : false}
              isDraftStudy={draftOpen}
              onThemeChange={setTheme}
              onToggleStar={toggleStar}
              onBack={goBack}
              onCreatedStudy={(slug) => {
                setDraftOpen(false);
                openItem(slug);
              }}
            />
          ) : filteredItems.length > 0 ? (
            <div className="nc-gal-grid">
              {filteredItems.map((item) => (
                <ShelfCard
                  key={item.name}
                  item={item}
                  theme={theme}
                  starred={starredSet.has(item.name)}
                  onToggleStar={toggleStar}
                  onOpen={openItem}
                />
              ))}
            </div>
          ) : (
            <div className="nc-gal-empty">
              <p>没有找到匹配的组件。</p>
              <button
                type="button"
                className="nc-gal-reset-btn"
                onClick={() => {
                  setTab('all');
                  setQuery('');
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
