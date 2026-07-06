# MidEarth Travel CMS 独立后台架构设计（固定布局版）

> 版本日期：2026-07-03
> 迁移修订：2026-07-06
> 基础文档：`docs/design/CMS内容管理后台设计-固定布局版.md`
> 核心前提：当前 `Midearth-Travel` 项目保持纯前端；`Midearth-CMS` 已作为独立 repo 建立，当前阶段完成本地后台 UI MVP，后端 API 和持久化仍待实现。

---

## 1. 架构结论

CMS 后台已经作为独立仓库 `Midearth-CMS` 建设，不放进当前前端项目。

```text
Repo A: Midearth-Travel
纯前端网站。负责固定页面布局、固定组件结构、读取 CMS 已发布数据并渲染。

Repo B: Midearth-CMS
独立后台系统。负责后台 UI、管理 API、数据库、媒体库、草稿、预览、发布、回滚。
```

当前实现状态：

- `Midearth-CMS` 已建立独立 Next.js / TypeScript 项目。
- 已完成后台 UI MVP：sidebar、首页模块表单、Tour Library、Media Library、Global Settings、Audit Log。
- 当前数据仍来自 `src/data/cms-seed.ts`，状态保存在 client state 中。
- 当前尚未实现 Admin API、Public API、数据库、媒体存储、登录、持久化草稿和发布流程。

最终数据流：

```text
管理员登录 Midearth-CMS
        ↓
编辑文字 / 图片 / 链接 / 行程引用
        ↓
保存草稿到 CMS 数据库
        ↓
预览草稿
        ↓
发布
        ↓
Midearth-Travel 前端通过 Public API 读取 published 数据
        ↓
固定前端组件用数据填充页面
```

关键边界：

- CMS 不修改 `Midearth-Travel` 仓库代码。
- CMS 不写入 `src/data/*.ts`。
- CMS 不生成 React 组件。
- CMS 不控制前端布局。
- CMS 只维护前端需要消费的内容数据。

---

## 2. 两个 Repo 的职责

### 2.1 `Midearth-Travel`

当前网站仓库，继续保持纯前端。

职责：

- 保留现有 Next.js 页面、组件、CSS、响应式布局。
- 保留固定首页模块顺序。
- 通过 CMS Public API 拉取已发布内容。
- CMS 数据缺失或接口失败时使用本地默认内容兜底。
- 只渲染数据，不把数据解释成布局配置。

不负责：

- 不提供后台管理页面。
- 不提供 CMS 管理 API。
- 不保存草稿、版本、媒体元数据。
- 不处理管理员登录。
- 不直接写数据库。

前端可新增的最小接入层：

```text
src/lib/cms-client.ts              # 调 CMS Public API
src/lib/cms-defaults.ts            # 当前静态内容兜底
src/types/cms.ts                   # CMS 返回数据类型
```

### 2.2 `Midearth-CMS`

当前已经建立的独立后台仓库。

职责：

- 提供后台管理 UI。
- 提供 Admin API 和 Public API。
- 管理首页固定模块内容。
- 管理行程内容库。
- 管理媒体文件和媒体元数据。
- 管理草稿、预览、发布、回滚。
- 做字段白名单、权限、版本冲突、操作日志。

当前已完成：

- 后台管理 UI 的本地 MVP。
- 固定首页模块 registry。
- 首页模块字段定义与基础校验。
- 禁止布局字段黑名单。
- 本地 mock 行程、媒体、设置、操作日志页面。
- 测试覆盖基础状态、模块规则、sidebar 层级和表单校验。

当前未完成：

- Admin API 和 Public API。
- 数据库 repository 和 migration。
- 管理员认证。
- 媒体上传和对象存储。
- 草稿、预览、发布、回滚的持久化业务流程。

不负责：

- 不生成前端页面布局。
- 不存储前端 CSS。
- 不存储前端模块顺序。
- 不允许客户新增首页模块。
- 不允许客户删除首页模块。
- 不允许客户通过后台修改组件结构。

---

## 3. 总体系统架构

```text
+--------------------------+           +----------------------------+
| Midearth-Travel          |           | Midearth-CMS               |
| 纯前端网站                |           | 独立后台 repo               |
|                          |           |                            |
| Next.js pages/components |           | Admin UI                   |
| Fixed layout             |           | Admin API                  |
| CMS client               |  HTTPS    | Public API                 |
| Local defaults           | --------> | CMS services               |
|                          |           | Schema validation          |
+--------------------------+           | Database                   |
                                       | Media storage              |
                                       +----------------------------+
```

运行时关系：

- 用户访问 `Midearth-Travel`。
- 前端请求 `Midearth-CMS` 的 Public API。
- Public API 只返回已发布数据。
- 前端按现有固定组件渲染数据。

管理关系：

- 管理员访问 `Midearth-CMS` 后台。
- 后台通过 Admin API 修改 CMS 数据库。
- 草稿不会出现在 Public API。
- 发布后 Public API 返回新数据。

---

## 4. API 边界

CMS repo 对外暴露两类 API。

### 4.1 Public API

给 `Midearth-Travel` 前端读取，只返回发布态内容。

建议前缀：

```text
GET https://cms-api.example.com/public/pages/home
GET https://cms-api.example.com/public/tours
GET https://cms-api.example.com/public/tours/{slug}
GET https://cms-api.example.com/public/tour-categories/{slug}
```

Public API 规则：

- 不需要管理员登录。
- 只返回 `published` 数据。
- 不返回草稿。
- 不返回版本历史。
- 不返回操作日志。
- 不返回后台权限信息。
- 响应结构必须稳定，供前端长期依赖。

### 4.2 Admin API

给 CMS 后台 UI 使用，需要管理员登录。

建议前缀：

```text
GET    /admin/pages/home
GET    /admin/pages/home/modules/{moduleId}
PUT    /admin/pages/home/modules/{moduleId}/draft
POST   /admin/pages/home/modules/{moduleId}/publish
POST   /admin/pages/home/modules/{moduleId}/rollback
POST   /admin/pages/home/publish-all

GET    /admin/tours
POST   /admin/tours
GET    /admin/tours/{slug}
PUT    /admin/tours/{slug}/draft
POST   /admin/tours/{slug}/publish
POST   /admin/tours/{slug}/unpublish

GET    /admin/media
POST   /admin/media/upload
GET    /admin/media/{id}/usage
DELETE /admin/media/{id}

GET    /admin/audit-logs
```

Admin API 规则：

- 所有写操作必须鉴权。
- 所有写操作必须校验字段白名单。
- 所有写操作必须检查版本号。
- 所有写操作必须写操作日志。
- 发布前必须再次校验草稿数据。

---

## 5. 前端 Repo 接入方式

`Midearth-Travel` 只需要新增 CMS 数据读取能力，不需要引入后台系统。

### 5.1 环境变量

```text
NEXT_PUBLIC_CMS_API_BASE=https://cms-api.example.com
CMS_PUBLIC_API_TOKEN=optional-read-token
```

如果 Public API 完全公开，可以不需要 token。若需要限制来源，可使用只读 token 或 CDN/API 网关规则。

### 5.2 前端数据读取层

建议新增：

```text
src/lib/cms-client.ts
src/lib/cms-defaults.ts
src/types/cms.ts
```

职责：

- `cms-client.ts`：请求 CMS Public API。
- `cms-defaults.ts`：保留当前页面默认内容。
- `cms.ts`：定义前端消费的数据类型。

示例边界：

```ts
const cmsHome = await getPublishedHomeContent();
const home = mergeWithDefaults(cmsHome, defaultHomeContent);
```

前端组件只消费归一化后的内容数据。

### 5.3 前端组件规则

允许：

- 标题来自 CMS。
- 图片来自 CMS。
- 链接来自 CMS。
- 行程卡片数据来自 CMS。
- 固定槽位是否显示来自 CMS。

禁止：

- 根据 CMS 返回值改变首页模块顺序。
- 根据 CMS 返回值新增首页模块。
- 根据 CMS 返回值删除首页模块。
- 根据 CMS 返回值动态选择 React 组件。
- 根据 CMS 返回值拼 CSS class。
- 渲染 CMS 传来的 HTML。

---

## 6. CMS Repo 推荐目录结构

具体技术栈可以后定。为了便于 TypeScript、表单和 API 契约统一，推荐 CMS repo 也使用 TypeScript。

如果使用 Next.js 做独立后台：

```text
Midearth-CMS/
  src/
    app/
      admin/
        page.tsx
        layout.tsx
        pages/
          home/
            page.tsx
            modules/
              [moduleId]/
                page.tsx
        tours/
          page.tsx
          [slug]/
            page.tsx
        media/
          page.tsx
        audit-logs/
          page.tsx
      api/
        public/
          pages/
            home/
              route.ts
          tours/
            route.ts
            [slug]/
              route.ts
        admin/
          pages/
            home/
              route.ts
              publish-all/
                route.ts
              modules/
                [moduleId]/
                  route.ts
                  draft/
                    route.ts
                  publish/
                    route.ts
                  rollback/
                    route.ts
          tours/
            route.ts
            [slug]/
              route.ts
              draft/
                route.ts
              publish/
                route.ts
              unpublish/
                route.ts
          media/
            route.ts
            upload/
              route.ts
            [id]/
              route.ts
              usage/
                route.ts
          audit-logs/
            route.ts
    lib/
      auth/
        require-admin.ts
        session.ts
      cms/
        constants.ts
        module-registry.ts
        preview-token.ts
        versioning.ts
        cache.ts
      schemas/
        home/
          navbar.ts
          hero.ts
          tours-section.ts
          category-grid.ts
          explore-by-month.ts
          about-section.ts
          testimonials.ts
          final-cta.ts
          newsletter.ts
          footer.ts
        tours.ts
        media.ts
      services/
        public-content-service.ts
        home-module-service.ts
        publish-service.ts
        tour-service.ts
        media-service.ts
        audit-log-service.ts
      repositories/
        cms-repository.ts
        media-repository.ts
        postgres-cms-repository.ts
        blob-media-repository.ts
      errors/
        cms-errors.ts
        api-response.ts
      defaults/
        home-defaults.ts
        tour-defaults.ts
    db/
      schema.ts
      migrations/
    scripts/
      import-current-site-data.ts
```

如果后端使用 NestJS / Express，也保持同样分层：

```text
controllers -> services -> schemas -> repositories -> database/storage
```

关键不是框架，而是边界：Admin API 写数据，Public API 读发布态数据，schema 永远禁止布局字段。

---

## 7. 固定模块注册表

CMS repo 内必须有固定模块注册表：

```ts
export const HOME_MODULES = [
  "navbar",
  "hero",
  "toursSection",
  "categoryGrid",
  "exploreByMonth",
  "aboutSection",
  "testimonials",
  "finalCta",
  "newsletter",
  "footer",
] as const;
```

注册表决定：

- `Homepage Content` 下 10 个二级模块的固定顺序。
- Admin API 可接受的 `moduleId`。
- 每个模块绑定的 schema。
- Public API 输出的模块结构。
- 前端默认数据映射。

禁止：

- 数据库里新增未知首页模块并让前端渲染。
- 后台通过接口改变模块顺序。
- 后台通过接口改变模块对应的前端组件。

---

## 8. 数据模型

### 8.1 首页内容

```ts
type HomePageContent = {
  page: "home";
  version: number;
  modules: Record<HomeModuleId, HomeModuleRecord>;
  updatedAt: string;
};
```

### 8.2 首页模块

```ts
type HomeModuleRecord = {
  moduleId: HomeModuleId;
  status: "published" | "draft" | "unpublished";
  publishedVersion: number;
  draftVersion: number | null;
  publishedData: unknown;
  draftData: unknown | null;
  updatedAt: string;
  updatedBy: string;
};
```

Public API 只返回：

```ts
type PublicHomePageResponse = {
  page: "home";
  version: number;
  modules: Record<HomeModuleId, unknown>;
  tours: PublicTourSummary[];
  updatedAt: string;
};
```

不返回：

- `draftData`
- `draftVersion`
- 操作人
- 操作日志
- 版本历史

### 8.3 行程内容库

行程内容库属于 CMS 数据源。前端行程列表、详情页、首页推荐行程都应从它读取发布态数据。

```ts
type TourRecord = {
  slug: string;
  status: "published" | "draft" | "unpublished";
  publishedVersion: number;
  draftVersion: number | null;
  publishedData: TourData;
  draftData: TourData | null;
  updatedAt: string;
  updatedBy: string;
};
```

规则：

- 新增行程是新增内容，不是新增首页模块。
- 下架行程不物理删除，避免旧链接失效。
- 首页推荐行程只能引用已发布行程。

---

## 9. 存储架构

CMS repo 负责持久化。

推荐生产存储：

| 数据 | 存储 |
| --- | --- |
| 首页模块内容 | Postgres / Supabase / Neon |
| 行程内容 | Postgres / Supabase / Neon |
| 草稿和发布版本 | Postgres / Supabase / Neon |
| 操作日志 | Postgres / Supabase / Neon |
| 媒体文件 | Vercel Blob / S3 / Cloudflare R2 / Supabase Storage |
| 媒体元数据 | Postgres / Supabase / Neon |

本地开发可用：

```text
local-json + local media folder
```

但本地 JSON 只用于 CMS repo 开发，不作为生产方案。

当前 `Midearth-Travel` repo 不保存 CMS 生产数据。

---

## 10. 草稿、预览、发布

### 10.1 草稿

管理员编辑内容后保存为草稿：

```text
Admin UI -> Admin API -> schema 校验 -> version 检查 -> 保存 draftData
```

草稿不影响 `Midearth-Travel` 正常线上页面。

### 10.2 预览

预览可以有两种方式。

推荐方式 A：CMS 内嵌预览

```text
Midearth-CMS 后台 iframe 打开 Midearth-Travel 预览地址
```

预览地址示例：

```text
https://midearth-travel.example.com/?previewToken=xxx
```

前端拿 `previewToken` 向 CMS Public Preview API 请求草稿数据。

方式 B：CMS 自己渲染模块预览

只适合局部内容检查，不作为最终页面预览依据，因为最终布局由前端 repo 决定。

### 10.3 发布

发布流程：

1. Admin API 收到发布请求。
2. 再次执行 schema 校验。
3. `draftData` 复制为 `publishedData`。
4. 增加 `publishedVersion`。
5. 写版本记录。
6. 写操作日志。
7. 清理 Public API 缓存。
8. 通知或等待 `Midearth-Travel` 下一次请求读取新数据。

发布后不修改前端 repo。

---

## 11. 缓存与生效

第一版建议简单可靠：

- `Midearth-Travel` 请求 Public API。
- Public API 返回已发布内容。
- CDN 或前端 fetch 使用短缓存，例如 60 秒到 5 分钟。
- 发布后 CMS 清理自身 API 缓存。

如果以后要更快生效：

- CMS 发布后调用前端站点的 revalidate webhook。
- 或前端页面使用较短 revalidate 时间。
- 不需要 WebSocket。

重点：

- “改我的网站的数据”意味着改 CMS 数据库里的 published 内容。
- 前端网站下一次请求或缓存失效后显示新数据。
- 不是后台直接改前端代码文件。

---

## 12. 安全与鉴权

### 12.1 Admin API

必须登录管理员。

写接口必须：

- 验证管理员身份。
- 校验 CSRF 或使用安全同源策略。
- 校验字段白名单。
- 校验 version，避免多窗口覆盖。
- 写操作日志。

### 12.2 Public API

只返回发布态数据。

可选保护：

- CORS 只允许 `Midearth-Travel` 域名。
- 只读 API token。
- CDN 缓存。
- Rate limit。

### 12.3 Preview API

必须有预览 token。

token 规则：

- 有过期时间。
- 绑定页面。
- 只读。
- 不能用于 Admin API。

---

## 13. 字段校验与固定布局保护

CMS repo 的 schema 必须采用白名单模式。

允许字段：

- 文字。
- 多行纯文本。
- 图片 URL / 媒体 ID。
- 链接。
- 显示开关。
- 固定槽位引用，例如推荐行程 slug。

禁止字段：

- `layout`
- `columns`
- `order`
- `width`
- `height`
- `style`
- `className`
- `css`
- `html`
- `script`
- `fontSize`
- `gridTemplate`
- `component`
- `moduleType`

请求中出现未知字段时，直接返回 `400 Validation Error`。

这样即使有人绕过后台 UI 直接调 Admin API，也不能修改前端布局。

---

## 14. 前端数据契约

前端和 CMS 之间需要稳定的数据契约。

建议在 CMS repo 中维护 OpenAPI 或共享 TypeScript 类型导出包：

```text
packages/cms-contract/
  home.ts
  tours.ts
  media.ts
```

如果不做 monorepo，也至少在两个 repo 中同步一份 `docs/api-contract.md`。

首页 Public API 示例：

```json
{
  "page": "home",
  "version": 42,
  "modules": {
    "navbar": {
      "logoImage": "https://cdn.example.com/logo.png",
      "navHomeLabel": "Home",
      "navDestinationsLabel": "Destinations",
      "navServicesLabel": "Services",
      "navContactLabel": "Contact"
    },
    "hero": {
      "backgroundImage": "https://cdn.example.com/hero.jpg",
      "titleMain": "Midearth Travel",
      "subtitle": "Your One-Stop Travel Solution",
      "broadcasts": []
    }
  },
  "updatedAt": "2026-07-03T00:00:00Z"
}
```

注意：这个 JSON 没有任何布局字段。

---

## 15. 当前前端项目需要改什么

`Midearth-Travel` 未来只需要做这些改造：

1. 增加 CMS Public API client。
2. 增加本地默认内容兜底。
3. 把当前硬编码文案和 `src/data` 数据逐步迁移成默认内容。
4. 页面组件从 props 或统一数据对象读取内容。
5. 行程列表和详情页从 CMS Public API 读取已发布行程。
6. 保留现有 CSS、布局、组件结构。

不需要做：

- 不需要在当前 repo 建 `/admin`。
- 不需要在当前 repo 建 `/api/cms`。
- 不需要在当前 repo 接数据库。
- 不需要在当前 repo 处理媒体上传。
- 不需要在当前 repo 存草稿。

---

## 16. CMS 独立 repo 开发进度与后续顺序

已完成：

1. 建立 `Midearth-CMS` 独立 repo。
2. 定义首页固定模块 registry。
3. 定义基础首页模块字段结构和本地 seed 数据。
4. 建立后台 UI MVP：sidebar、Homepage Content 模块表单、Tour Library、Media Library、Global Settings、Audit Log。
5. 建立基础规则测试：模块顺序、禁止布局字段、sidebar 层级、表单校验、工作区 view model。

后续顺序：

1. 定义 Public API 和 Admin API 响应契约。
2. 建立数据库表：页面模块、行程、版本、媒体、日志、管理员 session。
3. 建立管理员认证。
4. 建立 Admin API：读取模块、保存草稿、发布、回滚。
5. 建立 Public API：返回发布态首页和行程数据。
6. 将当前 UI 从本地 seed/client state 接到 Admin API。
7. 建立媒体上传和对象存储。
8. 建立预览 token。
9. 建立真实操作日志。
10. 接入 `Midearth-Travel` 前端读取 Public API。

---

## 17. 验收标准

### 17.1 当前 UI MVP 验收

- `Midearth-CMS` 是独立项目目录，不在 `Midearth-Travel` 中实现 `/admin`。
- 后台 UI 能展示固定 sidebar、Homepage Content 模块表单、Tour Library、Media Library、Global Settings、Audit Log。
- Homepage Content 下 10 个模块为二级子项，可展开和闭合，不与 Tour Library / Media Library 同级。
- 后台没有新增、删除、拖拽排序首页模块的入口。
- 后台没有布局、列数、模块顺序、尺寸、CSS 编辑入口。
- 实现文件和 UI 文案遵守 English-only 规则。
- 本地测试、lint、build、语言检查通过。

### 17.2 一期完整系统验收

Repo 边界验收：

- `Midearth-Travel` 没有 CMS 后台页面。
- `Midearth-Travel` 没有 CMS 管理 API。
- `Midearth-Travel` 不写 CMS 数据库。
- `Midearth-CMS` 提供 Admin API 和 Public API。

数据能力验收：

- 管理员能在 CMS 后台修改首页文字、图片、链接、二维码、行程引用。
- 保存草稿不影响前台。
- 发布后 Public API 返回新数据。
- `Midearth-Travel` 下一次读取 Public API 后展示新内容。
- 行程内容库修改后，前端行程列表和详情页能使用发布态数据。

固定布局验收：

- CMS 无法新增首页模块。
- CMS 无法删除首页模块。
- CMS 无法调整首页模块顺序。
- CMS 无法保存布局、CSS、className、style、columns、width、height 字段。
- 前端不会根据 CMS 数据动态选择组件或改变布局。

---

## 18. 最终原则

`Midearth-CMS` 最终改的是内容数据库。当前 UI MVP 阶段只使用本地 seed 数据和 client state 模拟内容状态。

`Midearth-Travel` 改的是读取数据的方式。

前端布局永久由 `Midearth-Travel` 代码控制；CMS 只提供安全、受限、已发布的内容数据。

---

## 19. 落地前待确认清单

以下条目是当前 UI MVP 之后需要补齐的工程细节。当前两份设计文档在“边界控制”和“内容/字段建模”上已经足够，但下列落地问题尚未闭环，建议逐条确认后再进入 API、数据库和前台接入开发。

### 19.1 Public API 性能与缓存（高优先级）

问题：前端每次渲染都读 CMS Public API，一旦 CMS 抖动或变慢会直接拖垮官网首屏。

待确认：

- Public API 是否走 CDN / API 网关缓存，缓存时长和失效策略。
- 前端采用哪种读取模式：构建期拉取、Next ISR `revalidate`、还是请求期 SSR。
- 发布（publish）时是否触发前端 revalidate 或 CDN purge，触发方式（webhook / on-demand revalidation）。
- CMS 完全不可用时，前端是否始终能用 `cms-defaults.ts` 兜底且不阻塞渲染。

建议默认方案：Public API 前置 CDN 缓存；前端用 Next on-demand ISR，发布时由 CMS 调用前端 revalidate webhook 刷新对应页面。

### 19.2 媒体与图片托管链路（高优先级）

问题：schema 中大量字段是图片/二维码，但上传后的存储、CDN、以及现有 `public/` 资源迁移没有闭环。

待确认：

- 媒体文件存储介质（对象存储 / 图床 / 自建），对应 `blob-media-repository.ts` 的真实实现目标。
- 图片访问是否统一走 CDN 域名，是否做尺寸/格式优化（webp、响应式尺寸）。
- `Midearth-Travel` 现有 `public/` 下图片如何一次性导入媒体库（对应 `scripts/import-current-site-data.ts`）。
- 媒体删除前的引用检查（对应 `/admin/media/{id}/usage`）如何阻止删除“正在被发布内容引用”的图片。

### 19.3 管理员认证方案（高优先级）

问题：Admin API 只写了“必须鉴权”，`require-admin.ts` / `session.ts` 仅有文件名，缺具体方案。

待确认：

- 一期是单管理员账号还是多账号；是否需要角色区分。
- 密码存储方式（哈希算法）、session 机制（cookie / JWT）、有效期与登出。
- 忘记密码 / 重置流程，是否需要邮箱。
- Public API 是否需要只读 token，还是完全公开 + 来源限制。

建议一期最小方案：单管理员账号 + 服务端 session cookie；Public API 公开只读，用网关限制来源。写清楚即可，不必做复杂 RBAC。

### 19.4 跨 repo 类型契约（长期最大风险）

问题：双 repo 架构下，前端消费类型与 CMS 输出类型若靠“手工同步一份文档”维护，几乎必然漂移。

待确认与建议：

- **不要**只维护 `docs/api-contract.md`。建议 CMS repo 导出共享 TypeScript 类型包（如 `packages/cms-contract`），前端直接依赖，作为唯一事实来源。
- 若暂时无法做共享包，退而求其次用 OpenAPI 生成前端类型，而非人工抄写。

### 19.5 字段命名风格统一（需在契约层定死）

问题：内容设计文档字段用 `snake_case`（如 `title_main`、`background_image`），本架构文档 Public API 示例用 `camelCase`（如 `titleMain`、`backgroundImage`），两份文档已存在不一致。

待确认：

- 数据库存储、Admin API、Public API、前端消费各层分别用哪种命名。
- 命名转换（snake_case ↔ camelCase）发生在哪一层，只允许一处转换，避免两边各写一遍导致 bug。

建议：数据库与 Admin 内部用 snake_case，Public API 对外统一 camelCase，转换只在 `public-content-service.ts` 一处完成，并由 19.4 的共享类型固化对外结构。

### 19.6 AboutSection 实际渲染内容复核（实现前核对）

问题：内容设计文档称 `AboutSection` “实际承载 Travel Service 服务卡片”，但当前前端同时存在 `src/components/packages-section.tsx` 与 `src/data/services.ts`。

待确认：

- 实现 `about-section` schema 前，先确认 `AboutSection` 组件真实渲染的数据来源与内容，避免 schema 绑错组件。

---

## 20. 最终原则

`Midearth-CMS` 改的是内容数据库。

`Midearth-Travel` 改的是读取数据的方式。

前端布局永久由 `Midearth-Travel` 代码控制；CMS 只提供安全、受限、已发布的内容数据。
