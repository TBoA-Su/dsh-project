# Changelog

本项目的主要变更记录。发布流程由 release-please 维护，Release notes 从本文件对应版本段落提取。

## [0.0.2](https://github.com/TBoA-Su/dsh-project/compare/v0.0.1...v0.0.2) (2026-12-06)


### Features

* **icon:** 添加项目文件夹图标 ([27be2dd](https://github.com/TBoA-Su/dsh-project/commit/27be2dd3d2cd3ab520c4708e768bfa630c13fe76))
* **project:** 添加 dsh-project 插件 ([c7270dc](https://github.com/TBoA-Su/dsh-project/commit/c7270dc8447461828097ea1a2e2d68d42b134ef1))

## [0.0.1] - 2026-12-06

### Added

- 把多个 DSH 工作区组织成项目，项目文件 `.dsh-project.json` 保存在主工作区。
- 项目列表/详情、成员工作区、主工作区切换和新建主会话。
- 官方右侧栏「项目」tab，支持完整项目页和紧凑项目树两种视图。
- 会话默认在 DSH 原生会话打开；可切换为项目面板内嵌对话。
- 会话归档；删除项目时可选调用 DSH 删除成员工作区。
- DSH 设置页「项目」分区：语言、项目入口位置、右侧栏显示、会话打开方式和记住上次项目。
- 支持从 GitHub 直接安装，无需 npm。
- GitHub Actions 自动测试、打包并上传 Release tarball。

### Fixed

- 路径比较兼容 Windows、macOS 和 Linux：Windows/macOS 大小写不敏感，Linux 大小写敏感；POSIX 反斜杠保留为文件名字符。

### Changed

- 发布流程改用 release-please 管理版本、CHANGELOG 和 GitHub Release。
