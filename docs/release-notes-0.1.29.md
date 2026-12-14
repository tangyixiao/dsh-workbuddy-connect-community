# WorkBuddy Connect Community 0.1.29

WorkBuddy 与 WorkBuddy AI 提供方现已适配 DeepSeek Harness `0.3.0-rc.2`（Cordis 4.2、Schemastery 3.20、React 19 客户端与 `pi-ai` 1.9.0）。

- 扩展 `engines.dsh` 及全部 7 个 `@deepseek-ai/dsh-*` peer 依赖至包含 `0.3.0-rc.2`，保留 `0.2.1-rc.1`–`0.2.2-rc.5` 兼容声明。
- 将 `peerDependencies` 中的 `react` / `react-dom` 扩展至 `^18.2.0 || ^19.0.0`，修复客户端组件中的 React 19 `useRef` 类型签名并在 React 19.3 下通过完整类型检查与测试。
- 将 `@earendil-works/pi-ai` 升级至 `1.9.0` 以匹配 DSH `0.3.0-rc.2` 宿主内置版本，补充 `requestImageBudgetCount` 与 `maxImageBytes` 图片预算配置并重建 `lib/` 产物。
- 适配 DSH `0.3.0-rc.2` 移除 `connection.requestRejection` 后的路由准入接口：同时支持旧宿主 `requestRejection` 与新宿主 `isTrustedRequest` + `admit`，保持 fail-closed 策略。
- 保留 WorkBuddy 5.12.3+ Windows `versions/<ver>/WorkBuddy-app.exe` 探测、账号作用域校验与宿主路由准入保护。

[发行版本与安装方式](https://github.com/tangyixiao/dsh-workbuddy-connect-community/releases/tag/v0.1.29)
