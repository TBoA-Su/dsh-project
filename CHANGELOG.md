# Changelog

本项目的主要变更记录。发布流程由 release-please 维护，Release notes 从本文件对应版本段落提取。

## [0.0.4](https://github.com/TBoA-Su/dsh-project/compare/v0.0.3...v0.0.4) (2026-12-07)


### Features

* **context:** 切换主工作区时迁移项目上下文 ([cf3e494](https://github.com/TBoA-Su/dsh-project/commit/cf3e4943c0aa26d3667f6bc4ba837c387560d160))
* **context:** 可选用成员工作区可写根 ([6003c0a](https://github.com/TBoA-Su/dsh-project/commit/6003c0a0f32cbab02922b6e4a583de877174b0bd))
* **context:** 生成主工作区项目上下文 ([d24a1ac](https://github.com/TBoA-Su/dsh-project/commit/d24a1ace2dd418bb732571cde099b58d8be35835))
* **context:** 运行时注入项目上下文 ([e8f7505](https://github.com/TBoA-Su/dsh-project/commit/e8f750561ae1be4c91b060f7aa1ef49686eaddd0))
* **project:** 支持从已有项目创建新项目 ([960cc17](https://github.com/TBoA-Su/dsh-project/commit/960cc17a2c4da08838e0f00cdb1da12b741eaac2))
* **transfer:** 添加项目导入与导出 ([bb89850](https://github.com/TBoA-Su/dsh-project/commit/bb898509a89b278fe802af7e1ab4c2fd99fb709e))


### Bug Fixes

* **transfer:** 修复删除后重新导入与文件选择 ([a1e8168](https://github.com/TBoA-Su/dsh-project/commit/a1e81689968fcd9b8121d70152886a9881c97b16))
* **ui:** 修正导入导出等操作的图标语义 ([4e0c0b7](https://github.com/TBoA-Su/dsh-project/commit/4e0c0b7f1cfb344e15437d10139fbe2e29b7b9fa))

## [0.0.3](https://github.com/TBoA-Su/dsh-project/compare/v0.0.2...v0.0.3) (2026-12-06)


### Features

* **sync:** 同步多窗口项目变更 ([a9f1165](https://github.com/TBoA-Su/dsh-project/commit/a9f11655701e90fcb6fc470b45f6b98c9a0f7ec8))
* **sync:** 检测项目文件外部变更 ([d62e6ca](https://github.com/TBoA-Su/dsh-project/commit/d62e6cadbb25e96a48fbd96917ca0b87d9e44477))

## [0.0.2](https://github.com/TBoA-Su/dsh-project/compare/v0.0.1...v0.0.2) (2026-12-06)


### Features

* **project:** 添加项目搜索与状态提示 ([c815c0c](https://github.com/TBoA-Su/dsh-project/commit/c815c0c701334010e06a54bbcb8934639ddbe8d2))
* **project:** 添加项目置顶与最近打开 ([bdefc44](https://github.com/TBoA-Su/dsh-project/commit/bdefc4472a440043181be3ea9f8a16d17f9dd47e))
* **session:** 添加会话重命名 ([02b71bd](https://github.com/TBoA-Su/dsh-project/commit/02b71bd16579517a41bf3ab3713d1429b13d8b4f))
* **session:** 添加归档会话列表与恢复 ([3c8f7bf](https://github.com/TBoA-Su/dsh-project/commit/3c8f7bf1f94fb44738e27af630fb6299aa547eb0))


### Bug Fixes

* **settings:** 对齐原生下拉框的未展开样式 ([6c4fda3](https://github.com/TBoA-Su/dsh-project/commit/6c4fda3baa287cb6f741fcd7c27a7940906428fc))
* **ui:** 修复弹窗输入时焦点跳到关闭按钮 ([9f25c6f](https://github.com/TBoA-Su/dsh-project/commit/9f25c6fb7e29e99b1ae337c310a0438c437d1681))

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
