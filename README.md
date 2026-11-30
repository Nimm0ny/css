# @nimm0ny/css

轻量级本地前端设计库与 Agent 组件工坊：基于原生 CSS `@layer`、OKLCH 三主题（`light / paper / dark`）、React 19 原语与 Storybook 交互式验收画廊。

## 快速开始

```bash
pnpm install
pnpm dev          # 启动 Storybook (http://localhost:6006)
pnpm typecheck    # TypeScript 类型检查
pnpm build        # 构建 ESM + .d.ts + CSS 产物
```

## 文档与契约

- [DESIGN.md](DESIGN.md)：视觉不变量、OKLCH 三主题与几何约束
- [AGENTS.md](AGENTS.md)：Agent 设计与交付工作流
- [registry.json](registry.json)：组件源码清单，支持跨项目按需引用或迁移
