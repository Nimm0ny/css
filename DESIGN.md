# @nimm0ny/css — 设计契约与视觉不变量

> **定位**：独立、轻量的前端设计库与 Agent 组件工坊。人类只提需求与看图验收，Agent 负责设计、编码与自检。

## 1. CSS 分层与零冗余约束

- 样式严格组织在 `@layer reset, tokens, primitives, recipes;` 四层中，入口为 [`src/styles/index.css`](src/styles/index.css)。
- **严禁引入 Tailwind CSS**，严禁引入外部 Web 字体，严禁在组件 CSS 中硬编码十六进制、RGB 或裸 OKLCH 色值。
- 所有颜色、圆角、间距、动效与阴影必须消费 `tokens.css` 中的语义化 CSS 变量，确保外部宿主（如 `sikao`）覆写变量时无缝适配。

## 2. OKLCH 三主题与表面层次

- 支持 `light`、`paper`、`dark` 三套主题，通过 `[data-theme='light' | 'paper' | 'dark']` 切换。
- 表面层次遵循 `L0`（`--layer-bg`）→ `L1`（`--layer-mid`）→ `L2`（`--layer-fg`）及凹槽 `--layer-sunken-mix` 的单调层级。
- 墨阶统一消费 `--color-text-primary` / `--color-text-secondary` / `--color-text-meta`；主交互高亮统一消费 `--color-brand-primary` 与 `--color-selection-soft(-hover)`。

## 3. 几何与交互不变量

- **触控热区下限**：所有可点击小控件（如胶囊按钮、图标按钮）视觉高度可保持紧凑（26–32px），但必须通过 `::after` 扩展至至少 `--hit-target-min`（`44px`）。
- **键盘可达性**：交互组件必须具备完整的 ARIA 语义（如 `radiogroup` / `radio`、方向键导航）和 `.nc-focus-ring` 焦点环。
- **零重型依赖**：优先使用原生 SVG、CSS 动效与轻量 React 原语，不引入重型图标库或图表库。
