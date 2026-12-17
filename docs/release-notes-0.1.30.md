# Release Notes — 0.1.30

WorkBuddy 与 WorkBuddy AI 提供方现已支持 DeepSeek Harness `0.3.0-rc.3`（Cordis `4.2.1`、Schemastery `3.20.1`、React 19 客户端与 `pi-ai` `1.9.0`），解决 [#66](https://github.com/tangyixiao/dsh-workbuddy-connect-community/issues/66)。

- 扩展 `engines.dsh` 及全部 7 个 `@deepseek-ai/dsh-*` peer 依赖至包含 `0.3.0-rc.3`，保留 `0.2.1-rc.1`–`0.2.2-rc.5` 与 `0.3.0-rc.2` 共十二个精确版本兼容声明。
- 对齐全部 DSH `0.3.0-rc.3` 开发依赖并重建 `lib/` 产物，保持 `@earendil-works/pi-ai` 精确锁定在 `1.9.0`（匹配 DSH `0.3.0-rc.3` 内置版本）。
- 通过完整离线类型检查、单元测试、发布校验及 DSH `0.3.0-rc.3` 真实 Web / Desktop 宿主验证。
