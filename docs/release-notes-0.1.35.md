# Release Notes — 0.1.35

修复 Windows（及 WSL 互操作）下显式配置 `WORKBUDDY_ELECTRON_BIN` 指向 WorkBuddy 5.12.3+ / 5.13.2 根目录启动器（`WorkBuddy.exe`）时，静默解密失败并报 `encrypted-credential-unreadable` 的问题。

- 在 `WorkBuddyAtRestKeyProvider` 解析显式环境变量、`HKCU\Environment` 注册表用户环境变量以及 WSL→Windows `.exe` 互操作路径时，若目标为缺少自身 `version` 与 `resources/app.asar` 的根目录启动器，自动复用 `resolveVersionedWindowsCandidate` 重定向至 `versions/<ver>/<exe>`（如 `WorkBuddy-app.exe`）。
- 保留直接指向 `WorkBuddy-app.exe`、经典单根目录 `WorkBuddy.exe` 或自定义包装程序路径的原样行为；缺失的显式路径仍返回 `electron-path-invalid` 且不回退到自动发现。
- 更新 `helperPath()` 在解析完成后返回实际执行的版本化二进制路径。
- 补充 WorkBuddy 5.13.2 载荷（含 `atRestDeveloperPublicKey`）与显式启动器重定向回归测试。
