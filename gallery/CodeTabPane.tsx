import { useState, type ReactElement } from 'react';
import { CheckIcon, CopyIcon } from './GalleryIcons';
import './CodeTabPane.css';

export type CodeTabKey = 'agent' | 'markup' | 'css';

export interface CodeTabPaneProps {
  kind: 'component' | 'study';
  name: string;
  markupCode: string;
  cssCode: string;
  cssVars: readonly string[];
  agentPrompt: string;
  editable: boolean;
  onChangeMarkup?: (value: string) => void;
  onChangeCss?: (value: string) => void;
}

export function CodeTabPane({
  kind,
  name,
  markupCode,
  cssCode,
  cssVars,
  agentPrompt,
  editable,
  onChangeMarkup,
  onChangeCss,
}: CodeTabPaneProps): ReactElement {
  const [tab, setTab] = useState<CodeTabKey>(kind === 'study' ? 'css' : 'agent');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const markupLabel = kind === 'study' ? 'HTML' : 'TSX';
  const activeCode = tab === 'markup' ? markupCode : cssCode;
  const lineCount = Math.max(1, activeCode.split('\n').length);

  const copyText = (key: string, text: string): void => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? '' : prev));
    }, 1600);
  };

  return (
    <div className="nc-code-pane">
      <div className="nc-code-tabs" role="tablist" aria-label={`${name} 代码面板`}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'agent'}
          className="nc-code-tab"
          onClick={() => setTab('agent')}
        >
          Agent
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'markup'}
          className="nc-code-tab"
          onClick={() => setTab('markup')}
        >
          {markupLabel}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'css'}
          className="nc-code-tab"
          onClick={() => setTab('css')}
        >
          CSS
        </button>

        {tab !== 'agent' && (
          <button
            type="button"
            className="nc-code-copy-btn"
            onClick={() => copyText(tab, activeCode)}
          >
            {copiedKey === tab ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
            <span>{copiedKey === tab ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>

      <div className="nc-code-body">
        {tab === 'agent' ? (
          <div className="nc-agent-card">
            <h3>Use with your AI agent</h3>
            <p>
              一键复制结构化指令与源码路径，让 Agent 直接按 `sikao` 或标准 ESM 规范引入并适配。
            </p>
            <button
              type="button"
              className="nc-agent-prompt-btn"
              onClick={() => copyText('prompt', agentPrompt)}
            >
              {copiedKey === 'prompt' ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              <span>{copiedKey === 'prompt' ? 'Prompt copied' : 'Copy prompt'}</span>
            </button>
            {cssVars.length > 0 && (
              <div className="nc-agent-tokens">
                {cssVars.slice(0, 10).map((token) => (
                  <button
                    key={token}
                    type="button"
                    className="nc-agent-token"
                    data-copied={copiedKey === token}
                    onClick={() => copyText(token, `var(${token})`)}
                  >
                    {copiedKey === token ? 'copied' : token}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="nc-code-editor-wrap">
            <div className="nc-code-gutter" aria-hidden="true">
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            {editable ? (
              <textarea
                aria-label={tab === 'markup' ? 'HTML editor' : 'CSS editor'}
                spellCheck={false}
                className="nc-code-textarea"
                value={activeCode}
                onChange={(e) => {
                  if (tab === 'markup') {
                    onChangeMarkup?.(e.target.value);
                  } else {
                    onChangeCss?.(e.target.value);
                  }
                }}
              />
            ) : (
              <pre className="nc-code-pre">
                <code>{activeCode}</code>
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
