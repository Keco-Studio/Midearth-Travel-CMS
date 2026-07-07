# Midearth CMS — AntD UI 重构设计规范 (Spec)

> 交付对象：codex（据此实现 UI 层）
> 版本：v1 · 2026-07-06
> 语言约定：本 spec 说明性文字为中文；所有落地到 `src/` 的标识符、组件配置、UI 文案一律 **English only**（遵循 `AGENTS.md`）。

---

## 0. 本次重构的边界

**只做 UI 表现层**：布局、组件形态、视觉 token、状态呈现（空态/骨架/反馈）。
**不改**领域逻辑：`src/lib/*`、`src/types/cms.ts`、`src/data/cms-seed.ts` 的数据结构与纯函数保持不变，UI 组件继续消费它们的输出。

### 必须遵守的硬约束（来自 AGENTS.md）

1. 首页 10 个模块是**固定**的：UI **不得**出现「新增模块 / 删除模块 / 拖拽排序」入口。
2. 禁止暴露字段：`layout, columns, order, width, height, style, className, css, html, script, fontSize, gridTemplate, component, moduleType`。表单渲染只按 `FieldDefinition.type` 走既有类型。
3. 品牌色作为**点缀**，不做营销页式的大面积渲染。整体保持安静、聚焦工作。
4. 不把 CMS 后台代码混入 `Midearth-Travel` 公网站仓库。

---

## 1. 技术栈与关键兼容性

- **antd v5** + **@ant-design/pro-components**（ProLayout / ProTable / ProForm / ProDescriptions）。
- 运行环境：**React 19 + Next 16 (App Router)**。以下三点是实现前置条件，缺一会报错或样式丢失：

| 依赖 | 用途 | 说明 |
|------|------|------|
| `antd` `@ant-design/pro-components` | 组件库 | 主体 |
| `@ant-design/v5-patch-for-react-19` | React 19 兼容补丁 | 在应用入口 `import` 一次，否则 antd v5 在 React 19 下 message/notification/Modal 等静态方法会告警或失效 |
| `@ant-design/nextjs-registry` (`AntdRegistry`) | SSR 样式抽取 | 包裹 `app/layout.tsx` 的 `children`，避免首屏样式闪烁 (FOUC) |

- 所有含交互/hook 的 antd 组件放在 `"use client"` 文件中。ProLayout 必须是 client component。

### 应用入口装配（`app/layout.tsx` / provider 骨架）

```
<html>
  <body>
    <AntdRegistry>                       // SSR 样式抽取
      <ConfigProvider theme={midEarthTheme}>   // 见 §2 主题 token
        <App>                            // antd 的 App 组件，提供 message/modal/notification 上下文
          {children}
        </App>
      </ConfigProvider>
    </AntdRegistry>
  </body>
</html>
```

- `import "@ant-design/v5-patch-for-react-19";` 放在入口顶部执行一次。
- 用 antd 的 `<App>` 包裹后，业务代码通过 `App.useApp()` 拿 `message/modal/notification`，**不要**用静态 `message.xxx()`（React 19 下不带主题上下文）。

---

## 2. 主题 Token（ConfigProvider）

在 `ConfigProvider theme` 里定制，**不写全局覆盖 CSS**。保留现有大地色系。

### 2.1 全局 token

```ts
const midEarthTheme = {
  token: {
    colorPrimary: "#2f6f5e",     // brand green 墨绿，主色
    colorInfo:    "#2f6f5e",
    colorSuccess: "#2f6f5e",
    colorWarning: "#b86b13",     // draft 橙
    colorError:   "#b42318",     // danger
    colorLink:    "#2f6f5e",

    colorText:          "#12312b",  // brand ink 主文本
    colorTextSecondary: "#4a4438",
    colorTextTertiary:  "#766f64",  // muted

    colorBgLayout:    "#f4f1ea",  // 米色页面底
    colorBgContainer: "#ffffff",  // 卡片/表格底
    colorBorder:      "#e4ded1",
    colorBorderSecondary: "#efe9dd",

    borderRadius: 10,             // 卡片/输入 圆角（原 8 → 10 更柔和）
    borderRadiusSM: 6,
    borderRadiusLG: 14,

    fontFamily: `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`,
    fontSize: 14,
    wireframe: false,            // 保留阴影而非纯线框，解决当前页面"过平"问题
  },
};
```

### 2.2 组件级 token（`theme.components`）

金色 `#c8953f` 仅作点缀，不进主色：用于品牌 mark、`draft` 版本 pill、选中态左指示条。

```ts
components: {
  Layout: {
    siderBg: "#12312b",              // 深墨绿侧边栏，延续现有观感
    headerBg: "rgba(244,241,234,0.92)",
    headerHeight: 60,
    bodyBg: "#f4f1ea",
  },
  Menu: {
    darkItemBg: "#12312b",
    darkSubMenuItemBg: "#0f2a24",
    darkItemColor: "#c9d3ce",        // 提高对比度，替代旧的 64% 半透明
    darkItemSelectedBg: "rgba(200,149,63,0.16)",   // 金色淡底
    darkItemSelectedColor: "#fffaf1",
    darkItemHoverBg: "rgba(255,255,255,0.06)",
  },
  Table: {
    headerBg: "#f9f6ef",
    headerColor: "#766f64",
    rowHoverBg: "#fbf9f4",
    borderColor: "#efe9dd",
  },
  Card:   { paddingLG: 24 },
  Button: { fontWeight: 600, primaryShadow: "none" },
}
```

> **对比度**：暗底侧边栏文字统一用不透明色阶（`#c9d3ce` 及以上），不再用旧代码里的 `rgb(... / 58~64%)`，确保达到 WCAG AA 4.5:1。选中态用金色淡底 + 左侧金色指示条。

---

## 3. 整体布局 — ProLayout

用 `ProLayout` 替换手写的 `.admin-shell` grid，替换 `admin-shell.tsx`。

### 3.1 结构与尺寸

```
┌────────────┬──────────────────────────────────────────┐
│  Sider     │  Header (sticky, 60px)                    │
│  (256px)   │   ├ breadcrumb + page title (left)        │
│  dark      │   └ page-level actions (right, per page)  │
│  #12312b   ├──────────────────────────────────────────┤
│            │  PageContainer content (padding 24px)     │
│  brand     │                                            │
│  + menu    │   <workspace content>                     │
└────────────┴──────────────────────────────────────────┘
```

- `layout="mix"` 或 `"side"`（用 `side`：只有左侧栏，无顶部导航横条，符合后台聚焦）。
- `siderWidth: 256`，`collapsedWidth: 64`（折叠成图标栏，替代旧的移动端"堆顶部"）。
- `fixSiderbar: true`、`fixedHeader: true`。
- 移动端（<768px）ProLayout 自带抽屉式 Sider，无需自己实现汉堡菜单。

### 3.2 品牌区（Sider 顶部 `menuHeaderRender`）

- 金色方块 `logo`：44×44，圆角 8，底色 `#c8953f`，内含 `MT`（`menuHeaderRender` 自定义）。
- 标题 `Midearth CMS`，副标 `MidEarth Travel`（`colorTextTertiary`）。

### 3.3 菜单（`route` 配置，对齐现有导航）

菜单结构必须与 `src/lib/sidebar-navigation.ts` 的分组一致。用 ProLayout 的 `route.routes`：

| 分组 | 菜单项 | key / path | 说明 |
|------|--------|-----------|------|
| **Content** | Homepage Content | `/home` | 有子菜单，展开显示 10 个固定模块 |
| | ├ Navigation / Hero / Featured Tours / Destination Categories / Explore By Month / Travel Services / Testimonials / Final CTA / Quote Request / Footer | `/home/:moduleId` | 顺序**固定**，来自 `HOME_MODULES`，不可增删排序 |
| | Tour Library | `/tours` | |
| | Bookings | `/bookings` | UI-only mock list for customer booking requests |
| | Media Library | `/media` | |
| **System** | Global Settings | `/settings` | |

- 分组标题 `Content` / `System` 用 Menu 的 `type: "group"` 或 ProLayout `route` 的分组能力。
- Homepage 子项前缀显示序号徽标（`1`–`10`，金色 `#c8953f` 淡底小方块）+ 模块名 + 状态点（见 §4 状态色）。
- 子项选中态：金色左指示条 `inset 2px 0 0 #c8953f` + 淡金底。

---

## 4. 共享组件与状态映射

### 4.1 状态徽标 `<StatusTag status>`（封装 antd `Tag` / `Badge`）

`ContentStatus` → 视觉，全站统一（表格、菜单、编辑头部都用它）：

| status | 文案 | 颜色 | 圆点 |
|--------|------|------|------|
| `published` | Published | `success` 墨绿 `#2f6f5e` | ● 实心 |
| `draft` | Draft | `warning` 橙 `#b86b13` | ● 实心 |
| `unpublished` | Unpublished | `default` 灰 `#766f64` | ○ 空心 |

- 菜单里用 `Badge status` 小圆点；表格/头部用 `Tag`（带圆点 + 文案）。

### 4.2 未保存标识

`hasUnsavedChanges === true` 时，页头 title 右侧显示 `Tag color="warning"` 文案 `Unsaved changes`。不做浏览器离开拦截（属交互层，本次不做）。

### 4.3 三种状态呈现（当前最大缺口，必须补齐）

| 场景 | 组件 | 要求 |
|------|------|------|
| **加载中** | ProTable/ProForm 自带 `loading`；卡片列表用 antd `Skeleton` | 表格用 ProTable 内建骨架；Media 网格用 `Skeleton.Image` + `Skeleton` 占位卡 |
| **空数据** | antd `Empty` | Tours/Media/Audit 列表为空时显示 `Empty`，description 给出引导文案，附主操作按钮（如 `New Tour`）。**不留白屏** |
| **操作反馈** | `App.useApp().message` / `notification` | 保存、发布、上传、删除给 toast。本次 UI 阶段：按钮 `onClick` 可只触发一条示例 `message.success(...)`，用于验证反馈形态 |

### 4.4 页面级操作按钮（放 PageContainer 的 `extra`）

按钮层级与现有一致，语义映射到 antd Button type：

| 语义 | antd type | 示例 |
|------|-----------|------|
| 主操作 | `type="primary"` | Publish, New Tour, Upload Image |
| 次操作 | `default` | Save Draft, Copy Selected URL |
| 弱操作 | `type="text"` 或 `variant="filled"` | Preview Draft, Select Media |
| 危险 | `danger` | Delete |

> 本阶段所有交互仍以静态/示例反馈为主，重点是形态与层级正确，不接后端。

---

## 5. 各工作区页面设计

### 5.1 Homepage Content — 模块编辑器（替换 `home-module-editor.tsx`）

左侧菜单选中某个固定模块后，主区渲染该模块的**表单**。用 **ProForm**。

- **页头**（PageContainer header）：
  - title：模块名（如 `Hero`）
  - subTitle：`Fixed homepage module`（eyebrow）
  - tags：`<StatusTag>` + `Published v{publishedVersion}` 的金色版本 pill；有草稿时加 `Draft v{draftVersion}`
  - extra 按钮：`Preview Draft`(text) · `Save Draft`(default) · `Publish`(primary，`hasUnsavedChanges` 为 false 时 disabled)
- **表单体**：`ProForm` 单列，`grid` 布局，`labelLayout` 垂直（label 在上）。按 `FieldDefinition[]` 动态渲染，字段类型映射：

| `FieldType` | ProForm/antd 组件 |
|-------------|-------------------|
| `text` | `ProFormText`（`maxLength` → 显示 `x/max` 计数） |
| `textarea` | `ProFormTextArea`（rows 5，可竖向 resize，带计数） |
| `number` | `ProFormDigit` |
| `select` | `ProFormSelect`（options 来自 `definition.options`） |
| `toggle` | `ProFormSwitch`（checkedChildren `Visible` / unchecked `Hidden`） |
| `link` | `ProFormText`（前缀 icon，占位 `https://` 或 `tel:`） |
| `image` | `ProFormText` + 右侧 `Select Media`(text) 按钮的 `addonAfter`/`Space.Compact` 组合；下方可留缩略图预览位 |
| `readonly` | `ProFormText` `disabled` / `readonly` |

- `required` 字段：label 右侧红色 `Required` 标记（沿用现有，交给 ProForm `rules`）。
- 校验错误：走 ProForm `rules`，红色 inline 文案，映射自 `validateFieldDefinition` 的返回。
- **禁止**渲染任何 §0 中的禁用字段 key —— 若 `FieldDefinition` 出现禁用 key，跳过并不渲染（防御）。
- **重复项（数组）字段**：权威规范里多数首页模块含固定槽位数组——Hero 有 `broadcasts[]`（≤8，可调序）/ 4 个服务卡 / 3 个统计项；ToursSection 有 4 个 `featured_tour_slugs`；CategoryGrid 6 槽位；ExploreByMonth 12 月 × 3 目的地；AboutSection ≤6 服务项；Testimonials 评价列表；Footer 的 Tours/Services/Contact/Social 链接组。这些用 **`ProFormList`** 承载，并按权威规范锁定「最大/固定数量、可否调序」（§9 表 C 汇总）。ProFormList 需按规则禁用「增删」当槽位固定，仅允许排序的数组才开放拖拽。
- **每个模块的完整字段清单**以权威规范 §5.2–5.11 为准（见 §9 引用），当前 `cms-seed.ts` 只实现了子集；实现表单时以权威字段表为准，`HomeModuleRecord.fields` 作为通用容器可承载全部字段。

### 5.2 Tour Library（替换 `tours-workspace.tsx`）

用 **ProTable**，左右布局：左 = 表格，右 = 详情抽屉/面板。

- **顶部统计**：3 个 `Statistic` 卡（Published / Drafts / Unpublished），数据来自 `getTourStatusCounts`。放 ProTable `headerTitle` 下方或 `toolBarRender` 上方的 `Card` 区。
- **ProTable 列**（对齐 `TourRecord`）：

| 列 | dataIndex | 说明 |
|----|-----------|------|
| Title | `title` | 可点，点击选中该行 → 右侧详情 |
| Slug | `slug` | `Typography.Text` code 样式 |
| Region | `region` | |
| Duration | `duration` | |
| Type | `tourType` | `Tag`。合法枚举为 `Bus Tour` / `Group Tour` / `Sun Destinations`（权威规范 §6，见本文 §9）；当前 seed 仅出现前两种，UI 需支持全部三种取值。用中性/浅色三色区分，非品牌主色 |
| Status | `status` | `<StatusTag>` |
| Updated | `updatedAt` | 相对/格式化日期 |

- ProTable 配置：`search: false`（本阶段无后端筛选，可保留 `options` 里的列设置/密度按钮）、`rowKey="slug"`、行 hover 高亮、`onRow.onClick` 选中。
- **toolBarRender**：右上 `New Tour`(primary)。
- **右侧详情**：选中行显示 `ProDescriptions`，字段对齐权威 tour 模型（§9 表 A）：Code / Region / Duration / Tour type / Departure city / Departures / Tags / Hot sale / Updated。未选中显示 `Empty` 引导「Select a tour to see details」。**不再硬编码 `tours[0]`**——默认无选中。
- **新建/编辑行程表单**（`New Tour` / 行内编辑触发，本次给出表单骨架即可）：字段与校验完整对齐权威规范 §6，见 §9 表 A。`itinerary` / `fares` / `policies` / `gallery` 等数组字段用 `ProFormList` 承载。
- 空表格：ProTable `locale.emptyText` = `Empty` + `New Tour` 按钮。

### 5.2.1 Bookings（`bookings-workspace.tsx`）

**阶段**：UI + seed only。公网站当前预订为 `mailto:` / `tel:` 联系式，无结构化订单 API；后台先提供运营查看入口，后续对接 Admin API。

- **入口**：Content 分组，`/bookings`，与 Tour Library 并列。
- **顶部统计**：4 个 `Statistic` 卡（New / Contacted / Confirmed / Completed），数据来自 `getBookingStatusCounts`。
- **ProTable 列**（对齐 `BookingRecord`）：Reference / Customer / Tour / Source / Status / Created。
- **右侧详情**：`ProDescriptions` 展示客户、行程、出发日期、人数、备注等。
- **主操作**：`Mark contacted` 使用品牌金色 primary（对齐公网站 Final CTA「Start a booking」按钮 `#c8953f`）。
- **来源枚举**：`tour_email` | `phone` | `quote_request` | `manual`，对应公网站 tour 详情邮件、电话 CTA、Quote Request 模块。

### 5.3 Media Library（替换 `media-library.tsx`）

保持卡片网格，用 antd `Card` + `Row/Col` 或 `List grid`。

- **顶部工具条**：`Input.Search`（placeholder `Search by file name`，本阶段前端过滤或纯展示）+ `Copy Selected URL`(default) + `Upload Image`(primary)。
- **卡片**（对齐 `MediaAsset`）：
  - 封面：`aspect-ratio: 4/3` 容器（替换写死的 132px）。`type==="image"` 用 `<img src={url}>`（`object-fit: cover`），`type==="qr"` 用真实二维码图（真站有 `/contact/wechat-qr.jpg`、`/contact/whatsapp-qr.jpg` 两张，QR 卡应能正方形展示，不要用 4/3 裁切 QR）。
  - body：文件名（`Typography.Text` 省略号 `ellipsis`）、`sizeLabel`、用量文案（来自 `getMediaUsageState`）。
  - `usedBy`：`Tag` 组（`chip` 样式，墨绿浅底）。
  - 操作：`Delete`(danger, text)，`usage.canDelete === false` 时 disabled，配 `Tooltip` 说明「Used by … cannot delete」。删除前用 `App` 的 `modal.confirm` 二次确认。
- 空网格：`Empty` + `Upload Image`。
- 加载：`Skeleton.Image` 占位卡若干。

### 5.4 Global Settings（替换 `settings-panel.tsx`）

用 **ProForm**，单列窄栏（max-width ≈ 640）。字段对齐**权威全局站点信息模型**（§9 表 B / 权威规范 §5.1）——不止现有 `SiteSettings` 那 4 个：

| 字段 | 组件 | 必填 | 校验 |
|------|------|------|------|
| Site name | `ProFormText` | 是 | ≤40 字符 |
| Tagline | `ProFormText` | 否 | ≤60 字符 |
| Primary phone label | `ProFormText` | 是 | ≤30 字符 |
| Primary phone href | `ProFormText` | 是 | 以 `tel:` 开头 |
| Secondary phone label | `ProFormText` | 否 | ≤30 字符 |
| Secondary phone href | `ProFormText` | 否 | 以 `tel:` 开头 |
| Email label | `ProFormText` | 是 | ≤80 字符 |
| Email href | `ProFormText` | 是 | 以 `mailto:` 开头 |
| Office address | `ProFormTextArea` | 否 | ≤160 字符，rows 3 |

- 用受控（`initialValues` 来自数据源），底部 `Save`(primary)。不要用旧代码的非受控 `defaultValue`。
- Save 触发示例 `message.success("Settings saved")`。
- 采用「label + href」成对的结构（而非单值 phone/email），是为了对齐权威规范里前台展示文案与跳转地址可分开维护的设计。真站有**两个电话**（613-236-5226 / 613-236-2323），故含 secondary phone。见 §9 表 B。

### 5.5 Audit Log（替换 `audit-log-panel.tsx`）

用 **ProTable** 或 antd `Timeline`。推荐 ProTable（可扫读、可扩展筛选）。对齐 `AuditLogEntry`：

| 列 | dataIndex | 视觉 |
|----|-----------|------|
| Time | `createdAt` | 格式化时间 |
| Operator | `operator` | `Avatar`(首字母) + 名字 |
| Action | `action` | `Tag`：`save_draft`(default) / `publish`(success) / `rollback`(warning) / `upload`(processing) |
| Target | `target` | 文本 |

- `search: false`，按时间倒序。空态 `Empty`。

---

## 6. 响应式

依赖 ProLayout 内建断点，补充内容区规则：

| 断点 | Sider | 内容区 |
|------|-------|--------|
| ≥1200px | 展开 256px | Tours 左右分栏（表格 + 详情） |
| 768–1200px | 可折叠 64px 图标栏 | Tours 详情移到表格下方或 Drawer |
| <768px | 抽屉式（ProLayout 自带） | 单列；表格横向滚动 `scroll={{ x: 720 }}`；操作按钮收进 `Dropdown` |

- 表格一律设 `scroll={{ x }}` 防窄屏挤压。
- 卡片网格 `Row gutter` + `Col` 响应式 `xs=24 sm=12 lg=8 xxl=6`。

---

## 7. 交付与验收清单

实现完成后需满足：

- [ ] `app/layout.tsx` 装配 `AntdRegistry` + `ConfigProvider(midEarthTheme)` + `App`，并 import React 19 补丁。
- [ ] `admin-shell.tsx` 由 `ProLayout` 承载，菜单结构与 `sidebar-navigation.ts` 一致，顺序固定，无增删/排序入口。
- [ ] 5 个工作区页面全部迁移到对应 ProComponents，字段/列/校验对齐 §9 的权威数据模型。
- [ ] 三种状态呈现（loading / empty / feedback）在每个列表页可见。
- [ ] `<StatusTag>` 全站统一；未保存标识生效。
- [ ] 无任何禁用字段 key 被渲染；首页模块不可增删排序。
- [ ] 数据类型/字段/枚举/API 契约与 §9（= 权威规范）一致；如需扩展 `src/types/cms.ts`，以 §9 为准。
- [ ] `src/` 内无中文；UI 文案全英文。
- [ ] 侧边栏文字对比度达 WCAG AA。
- [ ] `npm run build` 通过；`npm run check:language` 通过（无 CJK）。

---

## 8. 文件影响面（预估）

| 文件 | 动作 |
|------|------|
| `package.json` | 增 `antd`、`@ant-design/pro-components`、`@ant-design/v5-patch-for-react-19`、`@ant-design/nextjs-registry` |
| `src/app/layout.tsx` | 装配 Registry / ConfigProvider / App |
| `src/theme/mid-earth-theme.ts` | **新增**：导出 `midEarthTheme` token |
| `src/components/admin-shell.tsx` | 改为 ProLayout |
| `src/components/*-workspace.tsx` / `*-panel.tsx` / `*-editor.tsx` | 各自迁移到 ProComponents |
| `src/components/status-tag.tsx` | **新增**：共享状态徽标 |
| `src/app/globals.css` | 大幅精简，仅保留少量 antd 无法覆盖的微调；视觉主体交给 theme token |
| `src/lib/*`、`src/types/*`、`src/data/*` | **不改** |

---

## 9. 权威数据模型（与 Midearth-Travel 真站完全对齐）

> **本节是数据的唯一真相来源（single source of truth）。** 内容层面的类型、字段、枚举、接口，一律以本节为准；与 CMS 原型 `src/types/cms.ts` 或 `cms-seed.ts` 不一致时，**以本节为准**，可据此扩展 CMS 类型。
>
> 上游权威规范文件（本节的来源，如需逐字校验请查阅）：
> - `Midearth-Travel/docs/CMS内容管理后台设计-固定布局版.md`（字段级规范，§5 各模块、§6 行程库、§10 API、§11 数据模型）
> - `Midearth-Travel/docs/CMS独立后台架构设计-固定布局版.md`（架构）
>
> **命名约定**：落地到 `src/` 的标识符一律用 **camelCase**（与现有 `tours.ts`/`cms-seed.ts` 代码一致）；上游权威文档为示意用 snake_case，本节字段名给出 camelCase，snake_case 仅作对照。首页 10 模块 ID 与顺序已 100% 吻合真站 `src/app/page.tsx`（Navbar → Hero → ToursSection → CategoryGrid → ExploreByMonth → AboutSection → Testimonials → FinalCta → Newsletter → Footer）。

### 9.0 命名对照（CMS 模块 ↔ 真站组件）

| `HomeModuleId` | CMS 模块名 | 真站组件 | 数据来源 |
|----------------|-----------|----------|----------|
| `navbar` | Navigation | `Navbar` | 组件内联 nav 数组 + `site.ts` |
| `hero` | Hero | `Hero` (+ `hero-broadcast`) | 组件内联 |
| `toursSection` | Featured Tours | `ToursSection` | `tours.ts`（featured slugs 引用） |
| `categoryGrid` | Destination Categories | `CategoryGrid` | `categories.ts`（`browseCategories` 6 项） |
| `exploreByMonth` | Explore By Month | `ExploreByMonthSection` | `destinations-by-month.ts` |
| `aboutSection` | Travel Services | `AboutSection` | `services.ts`（5 项） |
| `testimonials` | Testimonials | `TestimonialsSection` | `testimonials.ts` |
| `finalCta` | Final CTA | `FinalCta` | 组件内联 |
| `newsletter` | Quote Request | `Newsletter` | 组件内联 + 双 QR |
| `footer` | Footer | `Footer` | 组件内联（Tours/Services/Contact/Social） |

### 9.A 行程库（Tour）— 权威字段（对齐真站 `tours.ts` + 权威规范 §6）

TS 类型（真站 `src/data/tours.ts` 的 `Tour` 即权威结构，CMS 侧应对齐）：

| 字段(camelCase) | 类型 | 必填 | 校验 / 说明 |
|------|------|------|------|
| `slug` | string（只读） | 是 | 创建后不改 |
| `code` | string | 否 | ≤20 |
| `title` | string | 是 | ≤80 |
| `pageTitle` | string | 否 | ≤100，详情页标题 |
| `region` | string | 是 | ≤40 |
| `duration` | string | 是 | ≤40（如 `7 days / 6 nights`） |
| `description` | string(textarea) | 是 | ≤300 |
| `image` | string(image) | 是 | 封面 |
| `tags` | string[] | 是 | ≤8，每个 ≤30 |
| `tourType` | enum | 是 | **`Bus Tour` \| `Group Tour` \| `Sun Destinations`** |
| `departureCity` | string | 否 | ≤40 |
| `departures` | string[] | 否 | ≤20 |
| `fares` | `{label,price}[]` | 否 | ≤10 |
| `itinerary` | `{day,title,description?}[]` | 否 | ≤20 天 |
| `essentials` | `{departureTime?,meetingPlace?,hotels?,escortedCoach?}` | 否 | 固定字段对象 |
| `policies` | `{title,content,icon?,wide?}[]` | 否 | ≤6，icon∈`ticket\|shield\|info` |
| `gallery` | string[](image) | 否 | ≤12 |
| `included` / `notIncluded` | string[] | 否 | 默认值见 `defaultTourIncluded/NotIncluded` |
| `rating` / `reviewCount` | number | 否 | rating 1–5 |
| `featured` / `hotSale` | boolean | 是 | 开关 |
| `status` / `isPublished` | enum/boolean | 是 | published/draft/unpublished；删除=下架，不物理删 |

> 分类（category）与 tourType 是两个维度：`tourCategories = ["Bus Tours","Vacation Packages","Sun Destinations"]`；`categoryMeta` 通过 `filterTourType` 把分类映射到 tourType（`Bus Tours→Bus Tour`、`Vacation Packages→Group Tour`、`Sun Destinations→无 filter`）。Tour 表 Type 列展示 `tourType`。

### 9.B 全局站点信息 — 权威字段（对齐权威规范 §5.1）

真站 `site.ts` 当前是精简版 `{name, tagline, phone, phoneTel, email}`；**权威 CMS 设置模型**更完整（label/href 分离、双电话、地址），§5.4 表单即按此实现：

| 字段(camelCase) | 类型 | 必填 | 校验 |
|------|------|------|------|
| `siteName` | string | 是 | ≤40 |
| `tagline` | string | 否 | ≤60 |
| `primaryPhoneLabel` | string | 是 | ≤30（如 `613·236·5226`） |
| `primaryPhoneHref` | link | 是 | `tel:`（如 `tel:+16132365226`） |
| `secondaryPhoneLabel` | string | 否 | ≤30（真站第二号码 `613-236-2323`） |
| `secondaryPhoneHref` | link | 否 | `tel:` |
| `emailLabel` | string | 是 | ≤80 |
| `emailHref` | link | 是 | `mailto:`（`info@midearth.ca`） |
| `officeAddress` | textarea | 否 | ≤160（真站 footer：`Bronson Avenue` / `Ottawa, Ontario`） |

### 9.C 首页各模块字段与固定数组（对齐权威规范 §5.2–5.11）

每个模块除下列标量字段外，均有 `isVisible` 开关。**固定数组**用 `ProFormList`，并按"数量 / 可否调序"约束：

| 模块 | 关键标量字段 | 固定数组（数量 / 调序） |
|------|-------------|------------------------|
| `navbar` | `logoImage,logoAlt,logoLink,bookNowLabel,bookNowLink` + 4 个 nav（Home/Destinations/Services/Contact 各 label+link） | nav 固定 4 项，**不可增删/重排**，仅改文案与链接 |
| `hero` | `backgroundImage,backgroundAlt,titleMain,subtitle,primaryButtonText/Link,secondaryButtonText/Link` | `broadcasts[]`(text+isVisible，≤8，至少 1 可见，**可调序**) · 服务卡固定 4(title/descLine1/descLine2/link/isVisible，**不可增删**) · 统计项固定 3(value/label/isVisible) |
| `toursSection` | `eyebrow,sectionTitle,seeAllLabel,seeAllLink` | `featuredTourSlugs` 固定 **4 项**，来自行程库已发布行程（选择器，非自由输入） |
| `categoryGrid` | `eyebrow,sectionTitle,subtitle,deck` | 分类项固定 **6 槽位**(title/countLabel/image/imageAlt/link/isVisible，不可增删) |
| `exploreByMonth` | `eyebrowEn,titleEn,subtitleEn,eyebrowZh,titleZh,subtitleZh` | **12 月 × 每月 3 目的地**(name/region/tag/desc/image/href/isVisible)，数量固定 |
| `aboutSection` | `eyebrow,sectionTitle,subtitle,deck` | 服务项 ≤6(title/summary/image/imageAlt/link/isVisible) |
| `testimonials` | `eyebrow,sectionTitle,ratingSummary` | 评价列表(name/source/rating 1-5/text/isVisible) |
| `finalCta` | `image,imageAlt,eyebrow,title,description,primary/secondaryButtonText+Link,metaPhone/Email/Office Label+Value` | — |
| `newsletter` | `eyebrow,titlePrefix,titleEmphasis,deck,emailPlaceholder,mailtoRecipient,mailtoSubject,contactText,wechatLabel,wechatQrImage,whatsappLabel,whatsappQrImage` | — |
| `footer` | `brandTitle,brandDescription,toursTitle,servicesTitle,contactTitle,copyrightText` | Tours 链接 ≤6 · Services 链接 ≤6 · Contact 项 ≤6 · Social ≤4（各 label/link/isVisible；social 为 platform/link） |

> 链接白名单（所有 link 字段统一校验）：站内 `/…`、锚点 `#…`、`tel:`、`mailto:`、可信 `https://…`。多行文字禁止 HTML 标签。

### 9.D 媒体库（对齐权威规范 §7）

- 类型：`image`（jpg/jpeg/png/webp/svg）与 `qr`（归为图片，供 Newsletter 选择）。真站有 `/contact/wechat-qr.jpg`、`/contact/whatsapp-qr.jpg`。
- 字段：`id,fileName,type,url,sizeLabel,usedBy[],uploadedAt`（对齐现有 `MediaAsset`）。
- 上传上限：普通图 5MB / Hero 背景 10MB / QR 2MB。文件名系统生成（避免中文空格特殊字符）。
- 删除：被引用时禁止删除并提示引用模块（`usedBy`）；`getMediaUsageState` 已提供 `canDelete`。

### 9.E API 契约（对齐权威规范 §10–11，供列表/表单 UI 预留数据形态）

> 本次只做 UI，不实现后端；但表单/表格的字段名与状态机应与下列契约对齐，便于后续接入。

- **Public（前台读，Midearth-Travel 调用）**：`GET /public/pages/home`、`GET /public/pages/home/preview?preview_token=…`
- **Admin 首页模块**：`PUT /admin/pages/home/modules/{moduleId}/draft`（body `{data, version}`）、`POST …/{moduleId}/publish`（`{version}`）、`POST /admin/pages/home/publish-all`
- **Admin 行程**：`GET/POST /admin/tours`、`GET/PUT /admin/tours/{slug}/draft`、`POST /admin/tours/{slug}/publish|unpublish`
- **Admin 媒体**：`GET /admin/media`、`POST /admin/media/upload`、`GET /admin/media/{id}/usage`、`DELETE /admin/media/{id}`
- **并发保护**：所有写请求带 `version`，冲突返回 `409 Conflict` → UI 提示「该内容已在其他窗口被修改，请刷新后再编辑」。
- **页面内容数据模型**（§11）：`{page, version, modules: { [moduleId]: {status, publishedVersion, draftVersion, data, draftData, updatedAt} }}`；状态机 `published | draft | unpublished`。发布/回滚保留版本（草稿 ≤10、发布 ≤5），回滚生成新草稿而非直接上线。

> 结论：本节已把内容层的类型、字段、枚举、固定数组约束、媒体规则、API 契约全部对齐权威规范。codex 实现 UI 时，凡涉及字段与数据形态，均以本节为准；如现有 `src/types/cms.ts` 不足以承载，按本节扩展类型（保持 camelCase、English-only）。





