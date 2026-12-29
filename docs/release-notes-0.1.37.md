# Release Notes — 0.1.37

适配 DSH `0.4.0-rc.2` 宿主（沿用 Cordis 4.3.0 关联服务键与 `@earendil-works/pi-ai` `1.11.0`），并保留既有十五个已验证版本的兼容支持。

- 扩展 `engines.dsh` 与全部七项 `@deepseek-ai/dsh-*` peer 依赖至包含 `0.4.0-rc.2`（共十六个精确版本：`0.2.1-rc.1`–`0.2.2-rc.5`、`0.3.0-rc.2`–`0.3.0-rc.5`、`0.4.0-rc.1`、`0.4.0-rc.2`）。
- 将开发依赖 `@deepseek-ai/dsh-*` 对齐至 `0.4.0-rc.2`（含内联打包的 `@deepseek-ai/dsh-atomic-write`），同步更新发布校验、兼容测试与 `lib/` 产物。
