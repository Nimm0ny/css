import { useEffect, useMemo, useState, type ReactElement } from 'react';
import resetCss from '../src/styles/reset.css?raw';
import tokensCss from '../src/styles/tokens.css?raw';
import './LiveStudySandbox.css';

export type SandboxTheme = 'light' | 'paper' | 'dark';

export interface LiveStudyFrameProps {
  html: string;
  css: string;
  theme: SandboxTheme;
  className?: string;
}

export function buildStudySrcDoc(
  html: string,
  css: string,
  theme: SandboxTheme,
): string {
  return `<!doctype html>
<html lang="zh-CN" data-theme="${theme}">
  <head>
    <meta charset="utf-8" />
    <style>
      ${resetCss}
      ${tokensCss}
      html, body { height: 100%; background: transparent; color: var(--color-text-primary); font-family: var(--font-sans); }
      body { display: grid; place-items: center; padding: 12px; }
      body > * { width: 100%; height: 100%; }
      ${css}
    </style>
  </head>
  <body>${html}</body>
</html>`;
}

export function LiveStudyFrame({
  html,
  css,
  theme,
  className,
}: LiveStudyFrameProps): ReactElement {
  const [srcDoc, setSrcDoc] = useState<string>(() => buildStudySrcDoc(html, css, theme));

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSrcDoc(buildStudySrcDoc(html, css, theme));
    }, 100);
    return () => window.clearTimeout(timer);
  }, [html, css, theme]);

  return (
    <iframe
      title="Live HTML and CSS preview"
      sandbox="allow-scripts"
      srcDoc={srcDoc}
      className={className ?? 'nc-sandbox-preview-only'}
    />
  );
}

export interface LiveStudyEditorProps {
  initialSlug: string;
  initialTitleZh: string;
  initialHtml: string;
  initialCss: string;
  theme: SandboxTheme;
  allowCreateSlug?: boolean;
  onChangeCode?: (html: string, css: string) => void;
  onSaved?: (slug: string) => void;
}

export function LiveStudyEditor({
  initialSlug,
  initialTitleZh,
  initialHtml,
  initialCss,
  theme,
  allowCreateSlug = false,
  onChangeCode,
  onSaved,
}: LiveStudyEditorProps): ReactElement {
  const [slug, setSlug] = useState(initialSlug);
  const [titleZh, setTitleZh] = useState(initialTitleZh);
  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    setSlug(initialSlug);
    setTitleZh(initialTitleZh);
    setHtml(initialHtml);
    setCss(initialCss);
    setStatusMsg('');
  }, [initialSlug, initialTitleZh, initialHtml, initialCss]);

  const srcDoc = useMemo(() => buildStudySrcDoc(html, css, theme), [html, css, theme]);

  const handleSave = async (): Promise<void> => {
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
          html,
          css,
        }),
      });
      if (!response.ok) {
        setStatusMsg('保存失败（请检查 slug 格式为小写字母/数字/短横线）');
        return;
      }
      setStatusMsg('已保存至 src/studies/');
      onSaved?.(slug.trim());
    } catch {
      setStatusMsg('仅在 pnpm dev 本地开发态支持写入磁盘');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="nc-sandbox">
      <div className="nc-sandbox-stage">
        <iframe
          title="Live study sandbox"
          sandbox="allow-scripts"
          srcDoc={srcDoc}
          className="nc-sandbox-iframe"
        />
      </div>

      <div className="nc-sandbox-editors">
        <div className="nc-sandbox-pane">
          <div className="nc-sandbox-pane-head">
            <span>HTML</span>
            <span>实时渲染</span>
          </div>
          <textarea
            aria-label="HTML source"
            spellCheck={false}
            className="nc-sandbox-textarea"
            value={html}
            onChange={(e) => {
              const next = e.target.value;
              setHtml(next);
              onChangeCode?.(next, css);
            }}
          />
        </div>

        <div className="nc-sandbox-pane">
          <div className="nc-sandbox-pane-head">
            <span>CSS</span>
            <span>@tokens 自动注入</span>
          </div>
          <textarea
            aria-label="CSS source"
            spellCheck={false}
            className="nc-sandbox-textarea"
            value={css}
            onChange={(e) => {
              const next = e.target.value;
              setCss(next);
              onChangeCode?.(html, next);
            }}
          />
        </div>
      </div>

      {import.meta.env.DEV && (
        <div className="nc-sandbox-bar">
          {allowCreateSlug && (
            <>
              <input
                type="text"
                aria-label="Slug"
                placeholder="slug (如 magnetic-pill)"
                className="nc-sandbox-input"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
              <input
                type="text"
                aria-label="中文名称"
                placeholder="中文标题"
                className="nc-sandbox-input"
                value={titleZh}
                onChange={(e) => setTitleZh(e.target.value)}
              />
            </>
          )}
          {statusMsg && <span className="nc-sandbox-status">{statusMsg}</span>}
          <button
            type="button"
            className="nc-sandbox-save-btn"
            disabled={saving || !slug.trim()}
            onClick={() => void handleSave()}
          >
            {saving ? '保存中…' : allowCreateSlug ? '保存为新碎片' : '保存更改到本地'}
          </button>
        </div>
      )}
    </div>
  );
}
