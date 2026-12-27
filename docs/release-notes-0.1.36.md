# Release Notes — 0.1.36

适配 DSH `0.4.0-rc.1` 宿主（含 Cordis 4.3.0 关联服务键与 `@earendil-works/pi-ai` `1.11.0`），并保留既有十四个已验证版本的兼容支持。

- 扩展 `engines.dsh` 与全部七项 `@deepseek-ai/dsh-*` peer 依赖至包含 `0.4.0-rc.1`（共十五个精确版本：`0.2.1-rc.1`–`0.2.2-rc.5`、`0.3.0-rc.2`–`0.3.0-rc.5`、`0.4.0-rc.1`）。
- 兼容 Cordis 4.3.0 的 `connection:authentication` 冒号键：Host 路由鉴权在 `connection.admit(req)` 抛出未注入错误时同时识别 `connection:authentication` 与 `connection.authentication`，优先通过 `ctx.get('connection:authentication')` 查找并回退至旧点号键。
- 将 `@earendil-works/pi-ai` 运行时与开发依赖由 `1.10.0` 升级至 `1.11.0`，并将开发依赖 `@deepseek-ai/dsh-*` 对齐至 `0.4.0-rc.1`、`@deepseek-ai/cordis` 至 `^4.3.0`、`@deepseek-ai/cordis-plugin-group`/`include` 至 `~1.3.0`、`@deepseek-ai/schemastery` 至 `^3.21.0`。
- 同步更新发布校验、兼容测试、Cordis 4.3 鉴权回归测试并重建 `lib/` 产物。
