# AGENTS.md — Agent 设计与开发工作流

本仓库由人类提需求与验收，由 AI Agent 负责组件设计、实现与构建验证。

## 1. 环境与常用命令

- 包管理器：`pnpm`
- 启动交互式验收画廊（Storybook）：`pnpm dev`（默认端口 `6006`）
- 类型检查：`pnpm typecheck`
- 构建库产物（ESM + `.d.ts` + `.css`）：`pnpm build`
- 构建静态 Storybook：`pnpm build-storybook`

## 2. 新增一个组件的标准流程

1. **先读 [`DESIGN.md`](DESIGN.md)**，确认遵守 OKLCH 三主题变量、`@layer recipes`、44px 隐形触控热区与零 Tailwind 约束。
2. **在 `src/components/<ComponentName>/` 下创建 3 个文件**：
   - `<ComponentName>.tsx`：强类型 Props + JSDoc 注释 + 完整 ARIA 键盘交互。
   - `<ComponentName>.css`：所有样式包裹在 `@layer recipes { ... }` 中，类名前缀统一为 `nc-`。
   - `<ComponentName>.stories.tsx`：包含 `autodocs`、Controls 面板与组合场景 Story，确保可在 Storybook 顶栏 `light / paper / dark` 三主题下直接验收。
3. **注册导出与清单**：
   - 在 [`src/index.ts`](src/index.ts) 导出组件与类型。
   - 在 [`registry.json`](registry.json) 登记组件名称、文件路径与依赖的 CSS 变量，方便外部项目（如 `sikao`）按需引用或迁移源码。
4. **交付前自检**：
   - 必须运行 `pnpm typecheck` 与 `pnpm build` 均通过。
   - 若改了 UI/交互，需确保 `pnpm build-storybook` 无报错，或启动 `pnpm dev` 让用户直接在 Storybook 验收。
