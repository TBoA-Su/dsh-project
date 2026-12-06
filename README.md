# dsh-project

DSH 项目管理插件：把多个 DSH 工作区组织成项目。项目文件 `.dsh-project.json` 保存在主工作区，不复制会话，也不修改 DSH 的会话数据。

## 预览

右侧栏「完整项目页 / 项目树」，浅色与深色：

![右侧栏项目页与项目树](assets/preview-rightbar.png)

## 功能

- 项目：新建、改名、删除，管理成员工作区，切换主工作区；
- 项目入口：默认显示在 DSH 官方右侧栏，可选同时显示左侧「项目」入口；
- 右侧栏：可切换「完整项目页」（默认，直接在侧栏里管理）或「项目树」；
- 会话：默认跳转 DSH 原生会话；可选在项目面板内嵌官方 `conversation.content`；
- 会话归档；删除项目时可选调用 DSH 删除成员工作区；
- 设置页「项目」分区：语言、入口位置、右侧栏显示、会话打开方式、回到上次项目。

## 安装

要求 DSH 版本支持 Client Slots、`sidebarRightTabs` 和 `sidebarRight`（当前 0.2.2 线）。

可以直接从 GitHub 安装，不需要 npm：

```bash
dsh plugin --profile <profile> add github:TBoA-Su/dsh-project
```

需要固定版本时，在仓库地址后加 tag：

```bash
dsh plugin --profile <profile> add github:TBoA-Su/dsh-project#v0.0.1
```

`client.js` 已随仓库提供，Git 安装不需要构建，也没有 `prepare` 脚本。若仓库是私有的，先确保 Git/pnpm 有对应 GitHub 权限。

路径按 DSH Host 平台处理：Windows 大小写不敏感，macOS 默认大小写不敏感，Linux 区分大小写；POSIX 的反斜杠会保留为文件名字符，不会被当成目录分隔符。

本地源码安装（开发用）：

```bash
dsh plugin --profile <profile> add /path/to/dsh-project
```

修改 `src/client/` 后运行 `npm run build` 重新生成 `client.js`。

## 项目文件

```json
{
  "version": 1,
  "revision": 3,
  "name": "无人机地面站",
  "mainWorkspaceId": "workspace-id",
  "mainWorkspacePath": "D:\\Projects\\ground-station",
  "members": [
    {
      "workspaceId": "workspace-id",
      "path": "D:\\Projects\\ground-station"
    },
    {
      "workspaceId": "workspace-id-2",
      "path": "D:\\Projects\\flight-controller"
    }
  ]
}
```

主工作区必须是成员之一；成员必须是已注册的 DSH 工作区。新建/添加时可以直接选择目录，目录不存在会自动注册为 DSH 工作区。项目文件当前使用 version 1 格式。

工作区目录改名或移动后，会优先按 `workspaceId` 重新关联。项目名最长 120 字符，成员最多 100 个，项目文件上限 256 KiB；诊断日志超过 1 MiB 会自动轮转为 `.1` 文件。

## 开发

```bash
npm run build   # src/client/*.js -> client.js
npm run check   # build + 客户端装配测试
```

## 发布

发布由 release-please 管理：合并 release-please 创建的版本 PR 后，会自动更新 `CHANGELOG.md`、创建 `vX.Y.Z` tag 和 GitHub Release；同一 workflow 会构建、测试、`npm pack` 并上传 tarball 附件。Release notes 从 `CHANGELOG.md` 对应版本段落提取，找不到时才回退到 GitHub 自动 notes。

也支持手动推送 tag 作为兜底：

```bash
git tag v0.0.1
git push origin v0.0.1
```

tag 必须与 `package.json` 的 `version` 一致。`0.x` 阶段的 `feat` 会按 patch 升版。

## 目录

```text
index.js               Host 入口
host/                  Host API（项目文件、工作区、诊断）
src/client/            浏览器端源码（拼接为 client.js）
client.js              构建产物
locale/                中英文案（构建时内联）
scripts/               构建与测试脚本
```

## License

MIT
