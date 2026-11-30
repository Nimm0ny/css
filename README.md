# @nimm0ny/css

轻量级本地前端设计库与杂志书架式组件画廊：去中心化自发现架构（React 组件 + 纯 HTML/CSS 实时沙盒）、OKLCH 三主题（`light / paper / dark`）与自动化静态门禁。

## 快速开始

```bash
pnpm install
pnpm dev            # 启动杂志书架与实时沙盒 (http://localhost:6006)
pnpm gate           # 静态门禁校验 + 自动生成 registry.json
pnpm typecheck      # TypeScript 类型检查
pnpm build          # 构建 ESM + .d.ts + CSS 库产物
pnpm build-gallery  # 构建静态画廊站点
```

## 目录与契约

- `src/components/`：正式 React + `@layer recipes` 组件（自包含 `.meta.json` 与 `.preview.tsx`）
- `src/studies/`：纯 HTML + CSS 微交互碎片（支持浏览器实时渲染与保存）
- [DESIGN.md](DESIGN.md)：视觉不变量、OKLCH 三主题与几何约束
- [AGENTS.md](AGENTS.md)：防膨胀架构规范与 Agent 交付流程
- [registry.json](registry.json)：由 `pnpm gate` 自动生成，供跨项目或 `sikao` 引用
