# Release Notes — 0.1.33

适配 WorkBuddy 5.13+ 迁移后的共享登录凭证路径并隔离 WSL 跨系统作用域（合入 #71）。

- 优先探测 WorkBuddy 5.13+ 共享配置目录下的登录文件（国内版 `~/.workbuddy/auth/workbuddy-desktop.info`，国际版 WorkBuddy AI `~/.workbuddy-ai/auth/workbuddy-desktop-ai.info`），再回退至旧版 `CodeBuddyExtension` 路径；显式 `authFile` / `authFileAI` 配置与环境变量覆盖仍保持最高优先级。
- 当共享槽位已存在登录文件、`.migrated` 或 `.logged-out` 标记时，不再回退到磁盘上残留的旧版过期 token，避免已重新登录或已登出后持续返回 401。
- 在 WSL 下将挂载的 Windows 路径与原生 Linux 路径按独立作用域判定，避免一侧迁移或登出标记屏蔽另一侧尚未迁移的旧版凭证。
- 保留全部十三个已验证 DSH 宿主版本兼容声明（`0.2.1-rc.1`–`0.2.2-rc.5`、`0.3.0-rc.2`、`0.3.0-rc.3`、`0.3.0-rc.4`），重建 `lib/` 产物并通过离线检查、单元测试、发布校验及 DSH 真实宿主兼容性矩阵。
