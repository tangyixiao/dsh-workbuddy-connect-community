# WorkBuddy Connect Community 0.1.28

- 完整支持 WorkBuddy 5.12.3+ 版本化目录布局（`versions/<ver>/WorkBuddy-app.exe`）：在扫描 `versions/<ver>/` 时优先读取 `.versioned-layout-complete.json` 中的 `executable` 字段，并支持 `WorkBuddy-app.exe` 回退匹配（#58）。
- 保留经典单目录布局与环境变量显式指定行为，以及 DSH `0.2.1` / `0.2.2` 各 `rc.1` 至 `rc.5` 共 10 个精确版本的兼容声明。

[发行版本与安装方式](https://github.com/tangyixiao/dsh-workbuddy-connect-community/releases/tag/v0.1.28)
