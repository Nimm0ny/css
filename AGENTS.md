# AGENTS.md — Agent 设计与开发工作流

本仓库由人类提需求与验收，由 AI Agent 负责组件设计、实现与构建验证，采用**去中心化自发现架构**防止组件堆叠膨胀，工程规范全面对齐 `sikao` L0 静态门禁。

## 1. 环境与常用命令

- 包管理器：`pnpm`
- 启动杂志书架与实时沙盒：`pnpm dev`（默认端口 `6006`）
- 静态门禁与自动同步 `registry.json`：`pnpm gate`
- 类型检查：`pnpm typecheck`
- 构建库产物（ESM + `.d.ts` + `.css`）：`pnpm build`
- 构建静态画廊：`pnpm build-gallery`

## 2. 防膨胀架构与强类型红线

- **去中心化自发现（禁止中心目录膨胀）**：禁止在中心文件手动枚举所有组件。每个组件通过自身目录下的 `<Name>.meta.json` 与 `<Name>.preview.tsx` 自注册；画廊通过 `import.meta.glob` 自动发现，并用 `IntersectionObserver` 懒挂载。
- **双轨分层**：
  - `src/components/<Name>/`：正式可导出 React 组件。
  - `src/studies/<slug>/`：纯 HTML + CSS 微交互碎片（`study.html` + `study.css` + `study.meta.json`），支持画廊实时编辑与开发态一键落盘。
- **零注释、零 Docstring**：`src/components/`、`src/styles/` 与 `gallery/` 严禁自然语言注释或 TODO（`src/studies/` 教学碎片 CSS 豁免）。
- **显式签名与强类型**：公开导出函数/组件必须显式声明具名参数与返回类型（如 `: ReactElement`）；分支/状态使用字面量联合，严禁 `any`、`Record<string, unknown>` 与 `as unknown as T`。
- **具名导出**：业务 `.ts / .tsx` 强制具名导出（仅构建配置豁免默认导出）。
- **400 软提示 / 500 硬上限纵向内聚律**：单个 `.ts / .tsx / .css` 文件推荐 ≤ 400 行、硬上限 ≤ 500 行，单行 ≤ 260 字符；超限时按**独立交互子域**纵向拆分。
- **CSS 命名空间隔离与零裸色值**：组件 CSS 必须包裹在 `@layer recipes { ... }` 中、类名前缀（`classPrefix`）全仓唯一、零裸色值，所有颜色与阴影必须消费 `tokens.css`。
- **React 19 渲染纯度**：严禁在 render 期同步调用 `setState`。

## 3. 新增组件或 CSS 碎片的标准流程

### A. 新增正式 React 组件（`src/components/<Name>/`）
1. 先读 [`DESIGN.md`](DESIGN.md)。
2. 创建 `<Name>.tsx`、`<Name>.css`（`@layer recipes` + 唯一 `nc-` 前缀）、`<Name>.meta.json`（不重复 `issue` 与 `classPrefix`）、`<Name>.preview.tsx`（导出 `previewConfig`）。
3. 在 [`src/index.ts`](src/index.ts) 具名导出组件与类型。
4. 运行 `pnpm gate`（自动校验并同步 [`registry.json`](registry.json)）、`pnpm typecheck`、`pnpm build` 与 `pnpm build-gallery`。

### B. 新增纯 HTML/CSS 碎片（`src/studies/<slug>/`）
- 可直接在画廊右上角点击 **「+ 实时沙盒」** 粘贴 HTML/CSS 调试并一键保存至 `src/studies/<slug>/`，或由 Agent 创建 `study.meta.json`、`study.html`、`study.css` 后跑 `pnpm gate`。
