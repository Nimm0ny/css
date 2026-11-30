import { useEffect, useState, type ReactElement } from 'react';
import { PillGroup } from '@nimm0ny/css';
import { CATEGORY_LABELS, type CatalogItem } from './catalog';
import { CheckIcon, CloseIcon, CopyIcon, StarIcon } from './GalleryIcons';
import { LiveStudyEditor, type SandboxTheme } from './LiveStudySandbox';
import './DetailModal.css';

export type GalleryTheme = SandboxTheme;
type ViewportMode = 'auto' | 'mobile';
type CopyState = 'idle' | 'import' | 'sikao' | string;

export interface DetailModalProps {
  item: CatalogItem;
  theme: GalleryTheme;
  starred: boolean;
  isDraftStudy?: boolean;
  onThemeChange: (theme: GalleryTheme) => void;
  onToggleStar: (name: string) => void;
  onClose: () => void;
  onCreatedStudy?: (slug: string) => void;
}

export function DetailModal({
  item,
  theme,
  starred,
  isDraftStudy = false,
  onThemeChange,
  onToggleStar,
  onClose,
  onCreatedStudy,
}: DetailModalProps): ReactElement {
  const [variantId, setVariantId] = useState<string>(
    item.kind === 'component' ? (item.variants[0]?.id ?? 'default') : 'live',
  );
  const [viewport, setViewport] = useState<ViewportMode>('auto');
  const [copied, setCopied] = useState<CopyState>('idle');
  const [liveHtml, setLiveHtml] = useState(item.kind === 'study' ? item.html : '');
  const [liveCss, setLiveCss] = useState(item.kind === 'study' ? item.css : '');

  useEffect(() => {
    setVariantId(item.kind === 'component' ? (item.variants[0]?.id ?? 'default') : 'live');
    setViewport('auto');
    setCopied('idle');
    if (item.kind === 'study') {
      setLiveHtml(item.html);
      setLiveCss(item.css);
    }
  }, [item]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const activeVariant =
    item.kind === 'component'
      ? (item.variants.find((v) => v.id === variantId) ?? item.variants[0])
      : null;

  const copyText = (key: CopyState, text: string): void => {
    void navigator.clipboard.writeText(text);
    setCopied(key);
    window.setTimeout(() => {
      setCopied((prev) => (prev === key ? 'idle' : prev));
    }, 1800);
  };

  const importSnippet =
    item.kind === 'component'
      ? `import { ${item.name} } from '@nimm0ny/css';\nimport '@nimm0ny/css/styles.css';`
      : `<!-- HTML -->\n${liveHtml}\n\n/* CSS */\n${liveCss}`;

  const sikaoPrompt =
    item.kind === 'component'
      ? `请参考 D:/py_pj/css/registry.json 中的 ${item.name}（文件：${item.files.join(', ')}），按 sikao 的 DESIGN.md 与 @sikao/ui 规范适配迁入。`
      : `请将这段 HTML/CSS 动效碎片按 sikao 的 DESIGN.md 与 AGENTS.md 规范升级为标准 React 组件并加入 @nimm0ny/css：\n\nHTML:\n${liveHtml}\n\nCSS:\n${liveCss}`;

  return (
    <div
      className="nc-gal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name} 详情`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="nc-gal-modal">
        <div className="nc-gal-modal-stage-pane">
          <header className="nc-gal-modal-bar">
            <div className="nc-gal-modal-crumb">
              <span className="nc-gal-issue">NO. {item.issue}</span>
              <strong>{item.name}</strong>
            </div>

            <div className="nc-gal-modal-controls">
              {item.kind === 'component' && item.variants.length > 1 && (
                <PillGroup
                  size="sm"
                  ariaLabel="组件变体"
                  value={variantId}
                  onChange={setVariantId}
                  options={item.variants.map((v) => ({ value: v.id, label: v.label }))}
                />
              )}
              <PillGroup
                size="sm"
                ariaLabel="视口宽度"
                value={viewport}
                onChange={setViewport}
                options={[
                  { value: 'auto', label: '桌面' },
                  { value: 'mobile', label: '375px' },
                ]}
              />
              <PillGroup
                size="sm"
                ariaLabel="主题切换"
                value={theme}
                onChange={onThemeChange}
                options={[
                  { value: 'light', label: 'Light' },
                  { value: 'paper', label: 'Paper' },
                  { value: 'dark', label: 'Dark' },
                ]}
              />
            </div>

            <button
              type="button"
              className="nc-gal-icon-btn"
              aria-label="关闭详情"
              onClick={onClose}
            >
              <CloseIcon size={16} />
            </button>
          </header>

          <div className="nc-gal-modal-canvas">
            <div className="nc-gal-viewport-frame" data-viewport={viewport}>
              {item.kind === 'study' ? (
                <LiveStudyEditor
                  initialSlug={item.slug}
                  initialTitleZh={item.titleZh}
                  initialHtml={item.html}
                  initialCss={item.css}
                  theme={theme}
                  allowCreateSlug={isDraftStudy}
                  onChangeCode={(nextHtml, nextCss) => {
                    setLiveHtml(nextHtml);
                    setLiveCss(nextCss);
                  }}
                  onSaved={(savedSlug) => onCreatedStudy?.(savedSlug)}
                />
              ) : (
                activeVariant?.render()
              )}
            </div>
          </div>
        </div>

        <aside className="nc-gal-inspector">
          <div className="nc-gal-inspector-head">
            <span className="nc-gal-cat">{CATEGORY_LABELS[item.category]}</span>
            {!isDraftStudy && (
              <button
                type="button"
                className="nc-gal-icon-btn"
                aria-label={starred ? '取消收藏' : '收藏组件'}
                aria-pressed={starred}
                data-starred={starred}
                onClick={() => onToggleStar(item.name)}
              >
                <StarIcon size={15} filled={starred} />
              </button>
            )}
          </div>

          <h2 className="nc-gal-inspector-title">{item.titleZh}</h2>
          <p className="nc-gal-inspector-desc">{item.description}</p>

          <div className="nc-gal-inspector-actions">
            <button
              type="button"
              className="nc-gal-copy-btn"
              data-primary="true"
              onClick={() => copyText('sikao', sikaoPrompt)}
            >
              {copied === 'sikao' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>
                {copied === 'sikao'
                  ? '已复制指令'
                  : item.kind === 'study'
                    ? '复制给 Agent 升级组件'
                    : '复制给 sikao 的迁移指令'}
              </span>
            </button>
            <button
              type="button"
              className="nc-gal-copy-btn"
              onClick={() => copyText('import', importSnippet)}
            >
              {copied === 'import' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>
                {copied === 'import'
                  ? '已复制代码'
                  : item.kind === 'study'
                    ? '复制 HTML + CSS'
                    : '复制 ESM Import'}
              </span>
            </button>
          </div>

          {item.files.length > 0 && (
            <div className="nc-gal-inspector-section">
              <h3>源码文件</h3>
              <ul className="nc-gal-file-list">
                {item.files.map((file) => (
                  <li key={file}>
                    <code>{file}</code>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {item.cssVars.length > 0 && (
            <div className="nc-gal-inspector-section">
              <h3>依赖的 CSS 变量（点击复制）</h3>
              <div className="nc-gal-token-list">
                {item.cssVars.map((token) => (
                  <button
                    key={token}
                    type="button"
                    className="nc-gal-token-chip"
                    data-copied={copied === token}
                    onClick={() => copyText(token, `var(${token})`)}
                  >
                    <code>{copied === token ? '已复制' : token}</code>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
