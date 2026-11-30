import { useEffect, useState, type ReactElement } from 'react';
import { PillGroup } from '@nimm0ny/css';
import type { CatalogItem } from './catalog';
import { CodeTabPane } from './CodeTabPane';
import { ArrowLeftIcon, CheckIcon, CopyIcon, StarIcon } from './GalleryIcons';
import { LiveStudyFrame, type GalleryTheme } from './LiveStudyFrame';
import './DetailPane.css';

export interface DetailPaneProps {
  item: CatalogItem;
  theme: GalleryTheme;
  starred: boolean;
  isDraftStudy?: boolean;
  onThemeChange: (theme: GalleryTheme) => void;
  onToggleStar: (name: string) => void;
  onBack: () => void;
  onCreatedStudy?: (slug: string) => void;
}

export function DetailPane({
  item,
  theme,
  starred,
  isDraftStudy = false,
  onThemeChange,
  onToggleStar,
  onBack,
  onCreatedStudy,
}: DetailPaneProps): ReactElement {
  const [variantId, setVariantId] = useState<string>(
    item.kind === 'component' ? (item.variants[0]?.id ?? 'default') : 'live',
  );
  const [slug, setSlug] = useState(item.kind === 'study' ? item.slug : '');
  const [titleZh, setTitleZh] = useState(item.titleZh);
  const [htmlCode, setHtmlCode] = useState(item.kind === 'study' ? item.html : '');
  const [cssCode, setCssCode] = useState(item.kind === 'study' ? item.css : '');
  const [tsxCode, setTsxCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedImport, setCopiedImport] = useState(false);

  useEffect(() => {
    setVariantId(item.kind === 'component' ? (item.variants[0]?.id ?? 'default') : 'live');
    setTitleZh(item.titleZh);
    setStatusMsg('');
    setCopiedImport(false);

    if (item.kind === 'study') {
      setSlug(item.slug);
      setHtmlCode(item.html);
      setCssCode(item.css);
      setTsxCode('');
    } else {
      setTsxCode('');
      setCssCode('');
      let active = true;
      void item.loadSources().then((sources) => {
        if (!active) return;
        setTsxCode(sources.tsx);
        setCssCode(sources.css);
      });
      return () => {
        active = false;
      };
    }
  }, [item]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const activeVariant =
    item.kind === 'component'
      ? (item.variants.find((v) => v.id === variantId) ?? item.variants[0])
      : null;

  const agentPrompt =
    item.kind === 'component'
      ? `请参考 D:/py_pj/css/registry.json 中的 ${item.name}（文件：${item.files.join(', ')}），按 sikao 的 DESIGN.md 与 @sikao/ui 规范适配迁入。`
      : `请将这段 HTML/CSS 动效碎片按 sikao 的 DESIGN.md 与 AGENTS.md 规范升级为标准 React 组件并加入 @nimm0ny/css：\n\nHTML:\n${htmlCode}\n\nCSS:\n${cssCode}`;

  const handleSaveStudy = async (): Promise<void> => {
    if (item.kind !== 'study') return;
    setSaving(true);
    setStatusMsg('');
    try {
      const response = await fetch('/__api/studies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: slug.trim(),
          name: slug.trim(),
          titleZh: titleZh.trim() || slug.trim(),
          html: htmlCode,
          css: cssCode,
        }),
      });
      if (!response.ok) {
        setStatusMsg('请检查 slug 格式（小写字母/数字/短横线）');
        return;
      }
      setStatusMsg('已保存至 src/studies/');
      onCreatedStudy?.(slug.trim());
    } catch {
      setStatusMsg('仅在 pnpm dev 下支持落盘保存');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyImport = (): void => {
    const code = `import { ${item.name} } from '@nimm0ny/css';\nimport '@nimm0ny/css/styles.css';`;
    void navigator.clipboard.writeText(code);
    setCopiedImport(true);
    window.setTimeout(() => setCopiedImport(false), 1600);
  };

  return (
    <section className="nc-detail-wrap" aria-label={`${item.name} 详情`}>
      <header className="nc-detail-subhead">
        <button type="button" className="nc-detail-back" onClick={onBack}>
          <ArrowLeftIcon size={15} />
          <span>Go back</span>
        </button>

        <div className="nc-detail-meta">
          <strong>{item.titleZh}</strong>
          <span>·</span>
          <code>{item.name}</code>
        </div>
      </header>

      <div className="nc-detail-split">
        <div className="nc-detail-canvas-pane">
          <div className="nc-detail-canvas-tools">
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
              ariaLabel="画布主题"
              value={theme}
              onChange={onThemeChange}
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'paper', label: 'Paper' },
                { value: 'light', label: 'Light' },
              ]}
            />
          </div>

          <div className="nc-detail-canvas">
            {item.kind === 'study' ? (
              <LiveStudyFrame html={htmlCode} css={cssCode} theme={theme} />
            ) : (
              activeVariant?.render()
            )}
          </div>
        </div>

        <CodeTabPane
          kind={item.kind}
          name={item.name}
          markupCode={item.kind === 'study' ? htmlCode : tsxCode}
          cssCode={cssCode}
          cssVars={item.cssVars}
          agentPrompt={agentPrompt}
          editable={item.kind === 'study'}
          onChangeMarkup={setHtmlCode}
          onChangeCss={setCssCode}
        />
      </div>

      <footer className="nc-detail-action-bar">
        {!isDraftStudy && (
          <>
            <button
              type="button"
              className="nc-detail-action-btn"
              data-starred={starred}
              onClick={() => onToggleStar(item.name)}
            >
              <StarIcon size={14} filled={starred} />
              <span>{starred ? 'Saved to favorites' : 'Save to favorites'}</span>
            </button>
            <span className="nc-detail-divider" aria-hidden="true" />
          </>
        )}

        {item.kind === 'component' ? (
          <button
            type="button"
            className="nc-detail-action-btn"
            onClick={handleCopyImport}
          >
            {copiedImport ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
            <span>{copiedImport ? 'Copied Import' : 'Export React Import'}</span>
          </button>
        ) : (
          import.meta.env.DEV && (
            <div className="nc-detail-save-group">
              {isDraftStudy && (
                <>
                  <input
                    type="text"
                    aria-label="Slug"
                    placeholder="slug (如 hover-pill)"
                    className="nc-detail-input"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                  />
                  <input
                    type="text"
                    aria-label="标题"
                    placeholder="中文名称"
                    className="nc-detail-input"
                    value={titleZh}
                    onChange={(e) => setTitleZh(e.target.value)}
                  />
                </>
              )}
              {statusMsg && <span className="nc-detail-status">{statusMsg}</span>}
              <button
                type="button"
                className="nc-detail-primary-btn"
                disabled={saving || !slug.trim()}
                onClick={() => void handleSaveStudy()}
              >
                {saving ? 'Saving…' : isDraftStudy ? 'Save to src/studies/' : 'Save changes'}
              </button>
            </div>
          )
        )}
      </footer>
    </section>
  );
}
