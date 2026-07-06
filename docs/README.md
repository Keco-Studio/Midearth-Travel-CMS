# Midearth CMS 文档索引

当前仓库是 `Midearth-CMS` 独立后台项目。文档以 `docs/design/` 为主，历史设计已从 `Midearth-Travel/docs/` 迁移到本仓库并按当前实现状态修订。

## 设计文档

- [`design/CMS内容管理后台设计-固定布局版.md`](design/CMS内容管理后台设计-固定布局版.md)
  - 固定布局 CMS 的产品边界、首页模块字段、后台信息架构、发布工作流和验收标准。
- [`design/CMS独立后台架构设计-固定布局版.md`](design/CMS独立后台架构设计-固定布局版.md)
  - `Midearth-CMS` 与 `Midearth-Travel` 的 repo 边界、API 边界、数据模型、存储、安全和后续落地清单。
- [`design/2026-07-06-antd-ui-redesign-spec.md`](design/2026-07-06-antd-ui-redesign-spec.md)
  - 后续 Ant Design / Pro Components UI 重构设计规范。

## 当前实现状态

截至 2026-07-06，当前仓库已完成本地 UI MVP：

- 独立 Next.js / TypeScript 项目骨架。
- 后台固定侧边栏和工作区布局。
- `Content > Homepage Content` 下的 10 个固定首页模块，支持展开/收起。
- 首页模块表单渲染、基础必填和长度校验。
- Tour Library、Media Library、Global Settings、Audit Log 的本地 mock UI。
- 固定模块注册表、字段黑名单、语言检查和基础测试。

尚未完成：

- 登录、权限、数据库、真实 Admin API / Public API。
- 草稿、发布、预览、回滚的持久化实现。
- 真实媒体上传和对象存储。
- 与 `Midearth-Travel` 前台的 Public API 接入。
