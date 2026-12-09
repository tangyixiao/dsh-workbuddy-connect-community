# WorkBuddy Connect Community 0.1.27

- 修复 WorkBuddy 5.12.3+ 在 Windows 上将根目录 `WorkBuddy.exe` 改为 launcher、真实 Electron 主程序移入 `versions/<ver>/` 后无法解析 `atRestSecretKey` 的问题（#57 / #60）。
- 更新运行时依赖：`@earendil-works/pi-ai` 升级至 `1.8.0`（同步更新 `tests/version.spec.ts` 与编译产物），`ws` 升级至 `8.23.1`。
- 保持 DSH `0.2.1` 和 `0.2.2` 各 `rc.1` 至 `rc.5` 共 10 个精确版本的兼容声明。

[发行版本与安装方式](https://github.com/tangyixiao/dsh-workbuddy-connect-community/releases/tag/v0.1.27)
