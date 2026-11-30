# @nimm0ny/css

轻量级本地前端设计库与杂志书架式组件画廊：基于原生 CSS `@layer`、OKLCH 三主题（`light / paper / dark`）、React 19 原语与自建 `details.so` 风格交互画廊。

## 快速开始

```bash
pnpm install
pnpm dev            # 启动杂志书架画廊 (http://localhost:6006)
pnpm typecheck      # TypeScript 类型检查
pnpm build          # 构建 ESM + .d.ts + CSS 库产物
pnpm build-gallery  # 构建静态画廊站点
```

## 文档与契约

- [DESIGN.md](DESIGN.md)：视觉不变量、OKLCH 三主题与几何约束
- [AGENTS.md](AGENTS.md)：Agent 设计与交付工作流
- [registry.json](registry.json)：组件源码清单，支持跨项目按需引用或迁移
