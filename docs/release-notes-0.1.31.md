# Release Notes — 0.1.31

WorkBuddy 与 WorkBuddy AI 提供方现已支持 DeepSeek Harness `0.3.0-rc.4`（Cordis `4.2.1`、Schemastery `3.20.1`、React 19 客户端与 `pi-ai` `1.9.0`）。

- 扩展 `engines.dsh` 及全部 7 个 `@deepseek-ai/dsh-*` peer 依赖至包含 `0.3.0-rc.4`，保留 `0.2.1-rc.1`–`0.2.2-rc.5`、`0.3.0-rc.2` 与 `0.3.0-rc.3` 共十三个精确版本兼容声明。
- 对齐全部 DSH `0.3.0-rc.4` 开发依赖并重建 `lib/` 产物，保持 `@earendil-works/pi-ai` 精确锁定在 `1.9.0`（匹配 DSH `0.3.0-rc.4` 内置版本）。
- 通过完整离线类型检查、单元测试、发布校验及 DSH `0.3.0-rc.4` 真实 Web / Desktop 宿主验证。
