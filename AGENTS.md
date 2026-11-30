# AGENTS.md — Agent 设计与开发工作流

本仓库由人类提需求与验收，由 AI Agent 负责组件设计、实现与构建验证，工程规范全面对齐 `sikao` L0 静态门禁。

## 1. 环境与常用命令

- 包管理器：`pnpm`
- 启动杂志书架验收画廊：`pnpm dev`（默认端口 `6006`）
- 类型检查：`pnpm typecheck`
- 构建库产物（ESM + `.d.ts` + `.css`）：`pnpm build`
- 构建静态画廊：`pnpm build-gallery`

## 2. 强类型与代码质量红线（对齐 `sikao`）

- **零注释、零 Docstring**：`src/` 与 `gallery/` 严禁保留自然语言注释（`//`、`/* */`、`/** */`）或 TODO；坚持“签名即文档”。
- **显式签名与强类型**：所有公开导出函数/组件必须显式声明具名参数与返回类型（如 `: ReactElement`）；分支/状态字段强制使用字面量联合，严禁 `any`、`Record<string, unknown>` 与 `as unknown as T`。
- **具名导出**：业务 `.ts / .tsx` 强制使用具名导出（仅构建配置文件豁免默认导出）。
- **400 软提示 / 500 硬上限纵向内聚律**：单个 `.ts / .tsx / .css` 文件推荐 ≤ 400 行、硬上限 ≤ 500 行。超限时按**独立交互子域**纵向拆分，严禁横向拆出单消费者 `*-types.ts` / `*-helpers.ts` 微碎片文件，严禁单行压缩超过 260 字符。
- **CSS 零裸色值**：组件与画廊 `.css` 必须包裹在 `@layer recipes { ... }` 中（`nc-` 前缀），严禁硬编码裸色值，所有颜色与阴影必须消费 `tokens.css` 语义变量。
- **React 19 渲染纯度**：严禁在 render 期同步调用 `setState`，派生条件优先通过纯表达式计算。

## 3. 新增一个组件的标准流程

1. **先读 [`DESIGN.md`](DESIGN.md)**，确认遵守 OKLCH 三主题变量、`@layer recipes`、44px 隐形触控热区与零 Tailwind 约束。
2. **在 `src/components/<ComponentName>/` 下创建文件**：
   - `<ComponentName>.tsx`：零注释 + 显式返回类型 + 完整 ARIA 键盘交互；若超过 400 行按子域纵向拆分。
   - `<ComponentName>.css`：包裹在 `@layer recipes { ... }` 中，类名前缀统一为 `nc-`，零裸色值。
3. **注册导出与杂志书架陈列**：
   - 在 [`src/index.ts`](src/index.ts) 具名导出组件与类型。
   - 在 [`registry.json`](registry.json) 登记编号 `issue`、中文标题 `titleZh`、`category`（`motion | primitives | charts`）、`tags`、文件路径与依赖的 CSS 变量。
   - 在 [`gallery/catalog.tsx`](gallery/catalog.tsx) 为新组件配置实时交互预览与变体，即可在杂志书架中展示和检索。
4. **交付前自检**：
   - 确认 `src/` 与 `gallery/` 下无自然语言注释、无超过 400/500 行的文件。
   - 必须运行 `pnpm typecheck`、`pnpm build` 与 `pnpm build-gallery` 均通过。
