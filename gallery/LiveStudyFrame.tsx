import { useEffect, useState, type ReactElement } from 'react';
import resetCss from '../src/styles/reset.css?raw';
import tokensCss from '../src/styles/tokens.css?raw';

export type GalleryTheme = 'light' | 'paper' | 'dark';

export interface LiveStudyFrameProps {
  html: string;
  css: string;
  theme: GalleryTheme;
  className?: string;
}

function buildStudySrcDoc(html: string, css: string, theme: GalleryTheme): string {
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
      className={className ?? 'nc-study-iframe'}
    />
  );
}
