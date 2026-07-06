# MidEarth Travel 页面内容管理后台设计（固定布局版）

> 版本日期：2026-07-02
> 迁移修订：2026-07-06
> 适用项目：`Midearth-CMS` 独立后台仓库；配套前台为 `Midearth-Travel`
> 核心前提：当前前端页面布局已经定稿，后台作为独立 repo 管理内容数据，不管理页面结构。

---

## 0. 当前实现状态

本文件已从 `Midearth-Travel/docs/` 迁移到 `Midearth-CMS/docs/design/`，并按当前后台 MVP 实现状态修订。

截至 2026-07-06，`Midearth-CMS` 已完成：

- 独立 Next.js / TypeScript 项目骨架。
- 后台主布局、左侧 sidebar、顶部操作栏、右侧工作区。
- `Content > Homepage Content` 的 10 个固定首页模块树形导航，支持点击展开、再次点击闭合。
- 首页模块字段表单渲染，支持 text、textarea、image、link、toggle、select、readonly 等基础字段类型。
- 必填、最大长度、禁止布局字段等基础规则的纯函数校验与测试。
- Tour Library、Media Library、Global Settings、Audit Log 的本地 mock UI。
- `src/lib/content-rules.ts` 中的固定模块注册表和禁止字段黑名单。
- `scripts/check-no-cjk.mjs` 语言检查，防止实现文件和 UI 文案出现中文。

当前 MVP 尚未完成：

- 登录、权限、数据库、Admin API、Public API。
- 草稿、预览、发布、回滚的服务端持久化。
- 真实媒体上传、媒体选择、对象存储和引用检查。
- 行程内容库完整编辑表单。
- 与 `Midearth-Travel` 前台的 Public API 接入。

---

## 1. 设计定位

这是一个给客户自助维护网站内容的后台系统，不是页面搭建器，也不是企业级 CMS。

后台解决的问题：

- 客户可以自己修改首页和公共内容中的文字、图片、链接、二维码、联系方式。
- 客户可以保存草稿、预览草稿、发布到前台。
- 发布后前台自动读取最新发布数据，前端布局代码不需要调整。
- 出错时可以回滚到最近的发布版本。

后台不解决的问题：

- 不支持拖拽页面模块。
- 不支持新增、删除、重排首页模块。
- 不支持修改布局、排版、尺寸、栅格、断点、CSS class。
- 不支持在后台写 HTML、CSS、JS。
- 第一版不开放全站主题色编辑，避免客户误改品牌视觉。

---

## 2. 固定页面结构

当前首页模块顺序固定，对应 `src/app/page.tsx`：

1. `Navbar`：导航栏
2. `Hero`：首屏 Banner、公告轮播、服务入口、按钮、统计项
3. `ToursSection`：首页推荐行程
4. `CategoryGrid`：目的地分类
5. `ExploreByMonthSection`：按月份浏览目的地
6. `AboutSection`：旅行服务卡片
7. `TestimonialsSection`：客户评价
8. `FinalCta`：最终联系 CTA
9. `Newsletter`：报价咨询、邮箱输入、二维码
10. `Footer`：页脚

后台侧边栏也按这个顺序展示模块。客户只能进入模块编辑内容，不能调整模块顺序。

---

## 3. 强约束

| 约束项 | 规则 |
| --- | --- |
| 模块顺序 | 固定，后台不可拖拽排序 |
| 模块数量 | 固定，后台不可新增模块 |
| 页面布局 | 固定，后台不可修改布局方式 |
| 模块尺寸 | 固定，后台不可修改宽高、间距、列数 |
| 样式代码 | 固定，后台不可写 CSS 或 className |
| 组件交互 | 固定，后台不可修改动画、轮播逻辑、响应式断点 |
| 图标 | 第一版固定，后台不可替换图标，避免视觉失控 |
| 颜色 | 第一版固定，后台不可逐字段改颜色 |
| 富文本 | 第一版不开放富文本，只开放纯文本和多行文本 |
| 链接 | 只允许站内路径 `/...`、锚点 `#...`、电话 `tel:`、邮箱 `mailto:`、可信 `https://...` |

允许的后台操作：

- 修改文字。
- 修改图片。
- 修改链接。
- 修改二维码图片。
- 控制部分内容项是否显示。
- 调整模块内部内容项排序，但只限后台明确允许的数组，例如公告轮播、评价列表。
- 发布、预览、回滚内容版本。

---

## 4. 后台信息架构

后台一级菜单按分组展示：

```text
Content
  Homepage Content
    1 Navigation
    2 Hero
    3 Featured Tours
    4 Destination Categories
    5 Explore By Month
    6 Travel Services
    7 Testimonials
    8 Final CTA
    9 Quote Request
   10 Footer
  Tour Library
  Media Library

System
  Global Settings
  Audit Log
```

一级菜单说明：

| 菜单 | 所属分组 | 说明 |
| --- | --- | --- |
| Homepage Content | Content | 管理首页固定模块 |
| Tour Library | Content | 管理 tour 数据，供首页和详情页引用 |
| Media Library | Content | 上传、选择、替换图片和二维码 |
| Global Settings | System | 联系方式、SEO、站点基础信息 |
| Audit Log | System | 最近修改、发布、回滚记录 |

首页内容二级模块：

1. 导航栏
2. 首屏 Hero
3. 推荐行程
4. 目的地分类
5. 按月份浏览
6. 旅行服务
7. 客户评价
8. 最终 CTA
9. 报价咨询
10. 页脚

当前实现说明：

- `Homepage Content` 是一级菜单，10 个首页模块是它的二级子项，不与 `Tour Library`、`Media Library` 同级。
- 点击 `Homepage Content` 展开二级模块，再次点击闭合。
- 点击 `Tour Library`、`Media Library`、`Global Settings`、`Audit Log` 时，首页模块列表收起。
- Sidebar 层级规则由 `src/lib/sidebar-navigation.ts` 和 `test/sidebar-navigation.test.ts` 约束。

---

## 5. 内容模块字段设计

### 5.1 全局站点信息

对应当前 `src/data/site.ts` 和多处联系方式展示。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| site_name | 文字 | 是 | 最多 40 字符 |
| tagline | 文字 | 否 | 最多 60 字符 |
| primary_phone_label | 文字 | 是 | 最多 30 字符 |
| primary_phone_href | 电话链接 | 是 | 必须以 `tel:` 开头 |
| secondary_phone_label | 文字 | 否 | 最多 30 字符 |
| secondary_phone_href | 电话链接 | 否 | 必须以 `tel:` 开头 |
| email_label | 文字 | 是 | 最多 80 字符 |
| email_href | 邮箱链接 | 是 | 必须以 `mailto:` 开头 |
| office_address | 多行文字 | 否 | 最多 160 字符 |

### 5.2 导航栏 Navbar

导航栏结构固定为 4 个导航入口：Home、Destinations、Services、Contact。后台可以修改显示文案和跳转地址，但不能新增、删除、重排导航项。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| logo_image | 图片 | 否 | svg/png/jpg/webp，2MB 以内 |
| logo_alt | 文字 | 是 | 最多 60 字符 |
| logo_link | 链接 | 是 | `/` 或 `https://...` |
| nav_home_label | 文字 | 是 | 最多 20 字符 |
| nav_home_link | 链接 | 是 | 默认 `/` |
| nav_destinations_label | 文字 | 是 | 最多 20 字符 |
| nav_destinations_link | 链接 | 是 | 默认 `/#destinations` |
| nav_services_label | 文字 | 是 | 最多 20 字符 |
| nav_services_link | 链接 | 是 | 默认 `/#about` |
| nav_contact_label | 文字 | 是 | 最多 20 字符 |
| nav_contact_link | 链接 | 是 | 默认 `/#contact` |
| book_now_label | 文字 | 是 | 最多 20 字符 |
| book_now_link | 链接 | 是 | 默认 `tel:+16132365226` |

不开放：

- 导航栏高度。
- 是否吸顶。
- 透明或实色状态。
- 菜单项数量。
- 移动端抽屉布局。

### 5.3 首屏 Hero

Hero 的版式固定：背景图、标题、副标题、公告轮播、4 个服务卡片、2 个按钮、3 个统计项。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| background_image | 图片 | 是 | 建议 1920px 宽以上，10MB 以内 |
| background_alt | 文字 | 否 | 最多 100 字符 |
| title_main | 文字 | 是 | 最多 40 字符 |
| subtitle | 文字 | 是 | 最多 80 字符 |
| primary_button_text | 文字 | 是 | 最多 20 字符 |
| primary_button_link | 链接 | 是 | 站内链接或锚点 |
| secondary_button_text | 文字 | 是 | 最多 20 字符 |
| secondary_button_link | 链接 | 是 | 站内链接或锚点 |

公告轮播 `broadcasts[]`：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| text | 文字 | 是 | 最多 120 字符 |
| is_visible | 开关 | 是 | true / false |

规则：最多 8 条，至少 1 条可见。后台可以调整公告顺序。

服务卡片固定 4 个槽位：

1. Flight Booking
2. Bus Tours
3. Worldwide Travel
4. Other Services

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| title | 文字 | 是 | 最多 24 字符 |
| desc_line_1 | 文字 | 是 | 最多 30 字符 |
| desc_line_2 | 文字 | 否 | 最多 30 字符 |
| link | 链接 | 是 | 站内链接、锚点或 https |
| is_visible | 开关 | 是 | true / false |

规则：卡片数量和顺序固定，图标固定。

统计项固定 3 个槽位：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| value | 文字 | 是 | 最多 12 字符 |
| label | 文字 | 是 | 最多 30 字符 |
| is_visible | 开关 | 是 | true / false |

### 5.4 推荐行程 ToursSection

当前首页推荐行程来自固定推荐列表，不是普通卡片模块。后台应提供“选择推荐行程”的能力，卡片外观继续由前端 `TourCard` 决定。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| eyebrow | 文字 | 否 | 最多 30 字符 |
| section_title | 文字 | 是 | 最多 40 字符 |
| see_all_label | 文字 | 是 | 最多 30 字符 |
| see_all_link | 链接 | 是 | 默认 `/tours` |
| featured_tour_slugs | 行程选择 | 是 | 固定 4 项，来自行程内容库 |
| is_visible | 开关 | 是 | true / false |

规则：

- 首页展示数量固定为 4 个。
- 客户只能从行程内容库选择 4 个行程。
- 卡片字段来自行程内容库：标题、图片、地区、时长、标签、价格、slug。
- 后台不允许修改卡片网格列数、卡片尺寸、卡片内部布局。

### 5.5 目的地分类 CategoryGrid

当前模块是固定目的地分类网格。前端布局固定，后台只改 6 个分类内容。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| eyebrow | 文字 | 否 | 最多 40 字符 |
| section_title | 文字 | 是 | 最多 40 字符 |
| subtitle | 文字 | 否 | 最多 60 字符 |
| deck | 多行文字 | 否 | 最多 220 字符 |

分类项固定 6 个槽位：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| title | 文字 | 是 | 最多 40 字符 |
| count_label | 文字 | 是 | 最多 20 字符，例如 `14 trips` |
| image | 图片 | 是 | 建议 1200px 宽以上 |
| image_alt | 文字 | 否 | 最多 80 字符 |
| link | 链接 | 是 | 站内链接 |
| is_visible | 开关 | 是 | true / false |

规则：槽位数量固定为 6 个，后台不能改变重点卡片/小卡片布局。

### 5.6 按月份浏览 ExploreByMonthSection

当前模块固定为 12 个月标签，每个月展示 3 个目的地卡片。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| eyebrow_en | 文字 | 是 | 最多 40 字符 |
| title_en | 文字 | 是 | 最多 40 字符 |
| subtitle_en | 文字 | 否 | 最多 60 字符 |
| eyebrow_zh | 文字 | 否 | 最多 40 字符 |
| title_zh | 文字 | 否 | 最多 40 字符 |
| subtitle_zh | 文字 | 否 | 最多 60 字符 |
| is_visible | 开关 | 是 | true / false |

每个月固定 3 个目的地：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| name | 文字 | 是 | 最多 40 字符 |
| region | 文字 | 是 | 最多 40 字符 |
| tag | 文字 | 是 | 最多 30 字符 |
| desc | 多行文字 | 是 | 最多 120 字符 |
| image | 图片 | 是 | 建议 800px 宽以上 |
| href | 链接 | 否 | 默认 `/#contact` |
| is_visible | 开关 | 是 | true / false |

规则：月份数量固定为 12，每月卡片数量固定为 3。

### 5.7 旅行服务 AboutSection

当前 AboutSection 实际承载 Travel Service 服务卡片。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| eyebrow | 文字 | 否 | 最多 40 字符 |
| section_title | 文字 | 是 | 最多 40 字符 |
| subtitle | 文字 | 否 | 最多 80 字符 |
| deck | 多行文字 | 否 | 最多 220 字符 |
| is_visible | 开关 | 是 | true / false |

服务项固定使用当前前端网格，建议第一版最多 6 项：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| title | 文字 | 是 | 最多 40 字符 |
| summary | 多行文字 | 是 | 最多 120 字符 |
| image | 图片 | 是 | 建议 800px 宽以上 |
| image_alt | 文字 | 否 | 最多 80 字符 |
| link | 链接 | 是 | 默认 `/#contact` |
| is_visible | 开关 | 是 | true / false |

规则：第一版不开放服务卡片图标、卡片尺寸、网格列数。

### 5.8 客户评价 TestimonialsSection

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| eyebrow | 文字 | 否 | 最多 40 字符 |
| section_title | 文字 | 是 | 最多 80 字符 |
| rating_summary | 文字 | 是 | 最多 60 字符 |
| is_visible | 开关 | 是 | true / false |

评价列表：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| name | 文字 | 是 | 最多 40 字符 |
| source | 文字 | 否 | 最多 40 字符 |
| rating | 数字 | 是 | 1 到 5 的整数 |
| text | 多行文字 | 是 | 最多 240 字符 |
| is_visible | 开关 | 是 | true / false |

规则：最多 12 条评价，前端轮播交互固定。

### 5.9 最终 CTA FinalCta

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| image | 图片 | 是 | 建议 1200px 宽以上 |
| image_alt | 文字 | 否 | 最多 80 字符 |
| eyebrow | 文字 | 否 | 最多 40 字符 |
| title | 文字 | 是 | 最多 80 字符 |
| description | 多行文字 | 是 | 最多 180 字符 |
| primary_button_text | 文字 | 是 | 最多 24 字符 |
| primary_button_link | 链接 | 是 | tel、mailto、站内链接 |
| secondary_button_text | 文字 | 是 | 最多 24 字符 |
| secondary_button_link | 链接 | 是 | tel、mailto、站内链接 |
| meta_phone_label | 文字 | 是 | 最多 20 字符 |
| meta_phone_value | 文字 | 是 | 最多 40 字符 |
| meta_email_label | 文字 | 是 | 最多 20 字符 |
| meta_email_value | 文字 | 是 | 最多 80 字符 |
| meta_office_label | 文字 | 是 | 最多 20 字符 |
| meta_office_value | 文字 | 是 | 最多 80 字符 |
| is_visible | 开关 | 是 | true / false |

### 5.10 报价咨询 Newsletter

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| eyebrow | 文字 | 否 | 最多 40 字符 |
| title_prefix | 文字 | 是 | 最多 30 字符 |
| title_emphasis | 文字 | 是 | 最多 30 字符 |
| deck | 多行文字 | 是 | 最多 200 字符 |
| email_placeholder | 文字 | 是 | 最多 60 字符 |
| mailto_recipient | 邮箱 | 是 | 邮箱格式 |
| mailto_subject | 文字 | 是 | 最多 100 字符 |
| contact_text | 多行文字 | 是 | 最多 180 字符 |
| wechat_label | 文字 | 否 | 最多 40 字符 |
| wechat_qr_image | 图片 | 否 | jpg/png/webp，2MB 以内 |
| whatsapp_label | 文字 | 否 | 最多 40 字符 |
| whatsapp_qr_image | 图片 | 否 | jpg/png/webp，2MB 以内 |
| is_visible | 开关 | 是 | true / false |

规则：表单行为固定为生成邮件请求，后台不改交互逻辑。

### 5.11 页脚 Footer

当前 Footer 是 4 列结构：品牌介绍、Tours、Services、Contact Us。后台只能修改每列内容，不能修改列数。

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| brand_title | 文字 | 是 | 最多 40 字符 |
| brand_description | 多行文字 | 是 | 最多 220 字符 |
| tours_title | 文字 | 是 | 最多 30 字符 |
| services_title | 文字 | 是 | 最多 30 字符 |
| contact_title | 文字 | 是 | 最多 30 字符 |
| copyright_text | 文字 | 是 | 最多 120 字符 |
| is_visible | 开关 | 是 | true / false |

Tours 链接固定最多 6 项，Services 链接固定最多 6 项：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| label | 文字 | 是 | 最多 40 字符 |
| link | 链接 | 是 | 站内链接或 https |
| is_visible | 开关 | 是 | true / false |

联系方式列表固定最多 6 项：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| label | 文字 | 是 | 最多 80 字符 |
| link | 链接 | 否 | tel、mailto、https 或站内链接 |
| is_visible | 开关 | 是 | true / false |

社交链接固定最多 4 项：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| platform | 文字 | 是 | 最多 30 字符 |
| link | 链接 | 是 | https |
| is_visible | 开关 | 是 | true / false |

规则：页脚背景色、列宽、图标样式固定。

---

## 6. 行程内容库

行程内容库服务于：

- 首页推荐行程。
- `/tours` 列表页。
- `/tours/[slug]` 详情页。
- 分类页 `/tours/category/[slug]`。

行程字段基于当前 `src/data/tours.ts`：

| 字段 | 类型 | 必填 | 校验 |
| --- | --- | --- | --- |
| slug | 只读文本 | 是 | 创建后不建议修改 |
| code | 文字 | 否 | 最多 20 字符 |
| title | 文字 | 是 | 最多 80 字符 |
| page_title | 文字 | 否 | 最多 100 字符 |
| region | 文字 | 是 | 最多 40 字符 |
| duration | 文字 | 是 | 最多 40 字符 |
| description | 多行文字 | 是 | 最多 300 字符 |
| image | 图片 | 是 | 建议 1200px 宽以上 |
| tags | 文字数组 | 是 | 最多 8 个，每个最多 30 字符 |
| tour_type | 选项 | 是 | Bus Tour / Group Tour / Sun Destinations |
| departure_city | 文字 | 否 | 最多 40 字符 |
| departures | 文字数组 | 否 | 最多 20 个 |
| fares | 价格数组 | 否 | 最多 10 项 |
| itinerary | 行程数组 | 否 | 最多 20 天 |
| essentials | 对象 | 否 | 固定字段 |
| policies | 对象数组 | 否 | 最多 6 项 |
| gallery | 图片数组 | 否 | 最多 12 张 |
| hot_sale | 开关 | 是 | true / false |
| is_published | 开关 | 是 | true / false |

第一版建议：

- 可以编辑已有行程。
- 可以在行程内容库新增行程内容，但这不等于新增首页模块；新增行程发布后只能被既有列表页、详情页和推荐行程槽位引用。
- 首页推荐区只选择已发布行程。
- 删除行程改为“下架”，不要物理删除，避免旧链接 404。

---

## 7. 媒体库

第一版媒体库保持轻量：

| 功能 | 说明 |
| --- | --- |
| 上传图片 | 支持 jpg、jpeg、png、webp、svg |
| 上传二维码 | 归类为普通图片，可在 Newsletter 模块选择 |
| 图片列表 | 缩略图、文件名、大小、上传时间 |
| 搜索 | 按文件名搜索 |
| 复制 URL | 复制图片地址 |
| 替换图片 | 可选功能，保持 URL 不变 |
| 删除图片 | 如果正在被内容引用，禁止删除并提示引用模块 |

上传限制：

- 普通图片 5MB 以内。
- Hero 背景图 10MB 以内。
- QR 图片 2MB 以内。
- 文件名由系统生成，避免中文、空格、特殊字符导致 URL 问题。

生产环境注意：

- 如果部署在 Vercel，不应依赖本地文件系统长期保存上传文件。
- 图片建议存储在对象存储，例如 Vercel Blob、S3、Cloudflare R2、Supabase Storage。

---

## 8. 内容状态与发布工作流

采用“草稿 -> 预览 -> 发布”的模式，不采用保存即上线。

| 状态 | 含义 | 前台是否可见 |
| --- | --- | --- |
| 已发布 | 当前线上版本 | 可见 |
| 有草稿 | 已保存但未发布 | 不可见，预览可见 |
| 未发布 | 模块或内容从未发布 | 不可见 |

操作流程：

1. 客户进入模块编辑页。
2. 修改内容。
3. 点击“保存草稿”。
4. 系统做字段校验。
5. 校验通过后保存草稿版本。
6. 客户点击“预览草稿”。
7. 新标签打开前台预览 URL，例如 `/?preview=true&token=...`。
8. 确认无误后回后台点击“发布”。
9. 发布版本替换线上版本。
10. 前台下次刷新或缓存失效后展示新内容。

不建议第一版做 WebSocket 实时推送。发布后让前台刷新或短缓存失效即可。

---

## 9. 后台页面布局

后台使用管理工具型界面，不做营销页。

布局：

- 左侧固定侧边栏：分组式一级菜单 + `Homepage Content` 二级模块树。
- 右侧主编辑区：当前模块字段表单，或当前一级工作区内容。
- 顶部操作栏：首页模块编辑时显示状态标签、预览草稿、保存草稿、发布；其他工作区显示工作区状态。
- 底部或右侧显示最近操作记录，当前 MVP 中操作记录作为独立 `Audit Log` 工作区展示。

模块编辑页基础结构：

```text
+------------------------------------------------------------+
| 首页内容 / 首屏 Hero              [有草稿] [预览] [保存] [发布] |
+---------------------+--------------------------------------+
| Content             | 表单编辑区                            |
|   Homepage Content  | 背景图                                |
|     1 导航栏         | 标题                                  |
|     2 首屏 Hero      | 副标题                                |
|     3 推荐行程       | 公告轮播列表                           |
|     ...             | 服务卡片 1-4                           |
|   Tour Library      | 按钮 1-2                               |
|   Media Library     | 统计项 1-3                             |
| System              |                                      |
+---------------------+--------------------------------------+
```

交互要求：

- 有未保存修改时显示未保存标记。
- 离开页面前提示“你有未保存的修改”。
- 保存失败时滚动到第一个错误字段。
- 发布按钮在没有草稿时禁用。
- 预览按钮在草稿保存成功后可用。
- Homepage Content 可展开/闭合，二级模块列表显示状态：已发布 / 有草稿 / 未发布。

---

## 10. API 设计

第一版 API 保持少而稳定。API 由独立 `Midearth-CMS` repo 提供；当前 `Midearth-Travel` 前端 repo 只调用 Public API 读取已发布数据，不提供后台管理 API。

### 10.1 Public API：前台读取

```http
GET https://cms-api.example.com/public/pages/home
```

返回首页所有已发布模块数据。

```http
GET https://cms-api.example.com/public/pages/home/preview?preview_token=...
```

返回预览草稿数据，仅预览模式可用。普通线上页面不能调用草稿数据。

### 10.2 Admin API：后台保存与发布

```http
PUT https://cms-api.example.com/admin/pages/home/modules/{module_id}/draft
Body: {
  "data": {},
  "version": 12
}
```

保存指定模块草稿。

```http
POST https://cms-api.example.com/admin/pages/home/modules/{module_id}/publish
Body: {
  "version": 13
}
```

发布指定模块。

```http
POST https://cms-api.example.com/admin/pages/home/publish-all
Body: {
  "page": "home"
}
```

发布首页所有有草稿的模块。

### 10.3 行程内容库

```http
GET  https://cms-api.example.com/admin/tours
POST https://cms-api.example.com/admin/tours
GET  https://cms-api.example.com/admin/tours/{slug}
PUT  https://cms-api.example.com/admin/tours/{slug}/draft
POST https://cms-api.example.com/admin/tours/{slug}/publish
POST https://cms-api.example.com/admin/tours/{slug}/unpublish
```

### 10.4 媒体库

```http
GET    https://cms-api.example.com/admin/media
POST   https://cms-api.example.com/admin/media/upload
GET    https://cms-api.example.com/admin/media/{id}/usage
DELETE https://cms-api.example.com/admin/media/{id}
```

### 10.5 并发保护

所有保存和发布请求携带 `version`。如果后端发现版本不一致，返回：

```http
409 Conflict
```

后台提示：

> 该内容已在其他窗口被修改，请刷新后再编辑。

---

## 11. 数据模型

页面内容模型：

```json
{
  "page": "home",
  "version": 28,
  "modules": {
    "navbar": {
      "status": "published",
      "published_version": 11,
      "draft_version": 12,
      "data": {},
      "draft_data": {},
      "updated_at": "2026-07-02T12:00:00Z"
    },
    "hero": {
      "status": "draft",
      "published_version": 8,
      "draft_version": 9,
      "data": {},
      "draft_data": {}
    }
  }
}
```

版本记录模型：

```json
{
  "id": "version_001",
  "page": "home",
  "module_id": "hero",
  "version": 9,
  "status": "draft",
  "data": {},
  "created_by": "admin",
  "created_at": "2026-07-02T12:00:00Z"
}
```

操作日志模型：

```json
{
  "id": "log_001",
  "operator": "admin",
  "action": "publish",
  "page": "home",
  "module_id": "hero",
  "created_at": "2026-07-02T12:05:00Z"
}
```

---

## 12. 权限模型

第一版只保留一个后台角色：

| 角色 | 权限 |
| --- | --- |
| 管理员 | 编辑内容、保存草稿、预览、发布、回滚、上传图片、管理行程 |

暂不做：

- 多角色审批。
- 字段级权限。
- 内容团队协作。
- 审批流。

保留操作日志，方便追踪误操作。

---

## 13. 版本与回滚

版本保留策略：

| 类型 | 保留数量 |
| --- | --- |
| 模块草稿版本 | 最近 10 个 |
| 模块发布版本 | 最近 5 个 |
| 行程发布版本 | 最近 5 个 |

回滚规则：

- 回滚不会删除历史版本。
- 回滚到旧发布版后，系统创建一个新的草稿。
- 客户需要预览并重新发布。

这样可以避免“点错回滚后马上影响线上”。

---

## 14. 前端接入方式

前端继续保留固定组件结构。每个组件只做一件事：

1. 读取对应模块数据。
2. 如果有数据，用后台数据渲染。
3. 如果没有数据，用代码内置默认内容兜底。
4. 不根据后台数据改变布局结构。

示例逻辑：

```ts
const hero = cms.modules.hero?.data ?? defaultHeroContent;

return (
  <HeroView
    backgroundImage={hero.background_image}
    title={hero.title_main}
    subtitle={hero.subtitle}
    broadcasts={hero.broadcasts}
  />
);
```

实现前需要按项目 `AGENTS.md` 要求读取当前 `node_modules/next/dist/docs/` 中相关 Next.js 文档，避免使用过期 API。

---

## 15. 校验策略

校验分三层：

1. 前端表单实时校验：长度、必填、链接格式。
2. 后端接口强校验：所有字段按 schema 校验，防止绕过前端。
3. 前台渲染兜底：缺失字段使用默认值，不让页面崩溃。

通用规则：

| 类型 | 规则 |
| --- | --- |
| 文字 | 超长禁止保存 |
| 多行文字 | 禁止 HTML 标签 |
| 图片 | 必须来自媒体库或允许的相对路径 |
| 链接 | 只允许白名单协议 |
| 数组 | 限制数量，避免撑破布局 |
| 开关 | 只接受 true / false |

---

## 16. 一期范围建议

一期目标：

- 首页 10 个固定模块内容管理。
- 行程内容库基础编辑。
- 图片上传与选择。
- 保存草稿、预览、发布。
- 字段校验。
- 操作日志。
- 最近发布版本回滚。

当前 MVP 已完成：

- 首页 10 个固定模块的 registry、导航层级和本地表单 UI。
- 字段定义驱动的表单渲染。
- 基础必填和最大长度校验。
- 禁止布局控制字段的黑名单校验。
- 行程内容库、媒体库、全局设置、操作记录的本地 mock 页面。
- 左侧 sidebar 的 `Content / System` 分组与 `Homepage Content` 展开/闭合交互。
- 语言检查和基础测试。

当前 MVP 未完成，仍属于一期后续工作：

- Admin API、Public API、数据库表和持久化。
- 登录和管理员 session。
- 保存草稿、预览草稿、发布、回滚的真实服务端流程。
- 媒体上传、媒体选择、删除前引用检查。
- 行程内容库完整新增/编辑/发布/下架流程。
- 操作日志真实写入。
- 前台 `Midearth-Travel` 读取 Public API。

一期暂缓：

- 多角色审批。
- WebSocket 实时推送。
- 主题色编辑。
- 复杂媒体引用图谱。
- 字段级审计 diff。
- A/B 测试。
- 页面拖拽搭建。

---

## 17. 验收标准

功能验收：

- 客户可以在后台修改首页各固定模块内容。
- 保存草稿不会影响前台。
- 预览能看到草稿内容。
- 发布后前台能看到新内容。
- 发布版本可以回滚。
- 图片上传后可以被模块选择。
- 行程内容库变更后，首页推荐行程和详情页使用同一份数据。

约束验收：

- 后台没有任何布局、列数、模块顺序、尺寸、CSS 编辑入口。
- 后台不能新增首页模块。
- 后台不能删除首页模块。
- 后台不能调整首页模块顺序。
- 超长文字不能保存。
- 错误链接不能保存。
- 未发布草稿不会出现在前台线上页面。

---

## 18. 后续开发顺序

已完成：

1. 建立 `Midearth-CMS` 独立项目。
2. 定义固定首页模块 registry、基础类型、种子数据和默认 UI 数据。
3. 建立后台基础布局、sidebar 层级、模块表单和本地 mock 工作区。
4. 建立基础校验、语言检查和测试。

下一步建议：

1. 明确认证方案，先实现单管理员登录和 session。
2. 建立数据库 schema：页面模块、行程、版本、媒体、操作日志。
3. 把当前本地 seed 数据迁移为数据库初始数据。
4. 实现 Admin API：读取模块、保存草稿、发布、回滚。
5. 实现 Public API：返回发布态首页和行程数据。
6. 将当前模块表单接入 Admin API，而不是只改 client state。
7. 实现媒体上传、媒体选择和引用检查。
8. 补齐行程内容库完整编辑表单。
9. 实现预览 token 和前台预览数据读取。
10. 接入 `Midearth-Travel` 前台 Public API，并保留默认兜底。
11. 做端到端验收。

---

## 19. 最终原则

后台只负责“填内容”，前端负责“怎么展示”。

只要这个边界不被突破，客户就能安全地自助维护网站内容，同时不会破坏已经定稿的页面布局。
