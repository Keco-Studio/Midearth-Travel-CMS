# Midearth CMS Admin MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone CMS admin MVP for MidEarth Travel that lets staff manage fixed homepage content, tours, media, settings, and audit logs without touching the existing public website repo.

**Architecture:** Create a standalone Next.js TypeScript app with an admin-oriented UI, local mock data, schema-like field definitions, and clear boundaries between fixed module metadata, content state, and presentation components. The first version is intentionally local-only: it models draft/published states in client state and prepares interfaces for future Admin/Public APIs, database storage, and media storage.

**Tech Stack:** Next.js App Router, React, TypeScript, CSS Modules/global CSS, local in-memory seed data.

## Global Constraints

- Build in `/home/hetu/project/Midearth-CMS`, not inside `/home/hetu/project/Midearth-Travel`.
- The CMS must not generate or edit front-end layout, React components, CSS classes, HTML, or JavaScript for the public website.
- Homepage modules are fixed: navbar, hero, toursSection, categoryGrid, exploreByMonth, aboutSection, testimonials, finalCta, newsletter, footer.
- UI copy, code, variables, interfaces, API names, and comments are in English; assistant replies remain zh-CN.
- Visual style should reference the MidEarth Travel homepage brand colors while keeping a quiet SaaS admin layout.
- Preserve unrelated user changes in all existing worktrees.

---

## File Structure

- `package.json`: npm scripts and dependencies for the standalone CMS app.
- `next.config.ts`: Next.js config.
- `tsconfig.json`: TypeScript config.
- `postcss.config.mjs`: PostCSS config for Next.
- `eslint.config.mjs`: lint config.
- `src/app/layout.tsx`: root HTML shell and metadata.
- `src/app/page.tsx`: dashboard/admin workbench page.
- `src/app/globals.css`: brand tokens, layout primitives, reset styles.
- `src/components/admin-shell.tsx`: fixed sidebar, top action bar, page switching layout.
- `src/components/home-module-editor.tsx`: fixed homepage module form renderer.
- `src/components/tours-workspace.tsx`: tour library table and detail form.
- `src/components/media-library.tsx`: media grid and upload/select affordances.
- `src/components/settings-panel.tsx`: global settings form.
- `src/components/audit-log-panel.tsx`: operation log table.
- `src/data/cms-seed.ts`: fixed module registry and seed content.
- `src/types/cms.ts`: shared CMS admin MVP types.

## Task 1: Scaffold Standalone App

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `postcss.config.mjs`
- Create: `eslint.config.mjs`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`

**Interfaces:**
- Produces: a runnable Next.js app with `npm run dev`, `npm run lint`, and `npm run build`.

- [ ] **Step 1: Create project config files**

Create `package.json` with:

```json
{
  "name": "midearth-cms",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "lint": "eslint",
    "start": "next start"
  },
  "dependencies": {
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "eslint": "latest",
    "eslint-config-next": "latest",
    "next": "latest",
    "react": "latest",
    "react-dom": "latest",
    "typescript": "latest"
  },
  "devDependencies": {}
}
```

Create `next.config.ts` with:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

Create `tsconfig.json` with the standard strict Next.js TypeScript settings.

Create `postcss.config.mjs` with:

```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

If Tailwind is not used, remove this file or change it to an empty PostCSS config after verifying the installed Next.js template expectations.

- [ ] **Step 2: Create minimal app shell**

Create `src/app/layout.tsx` with metadata for `Midearth CMS`.

Create `src/app/page.tsx` that renders `Midearth CMS`.

Create `src/app/globals.css` with a reset, body font, and base background.

- [ ] **Step 3: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 4: Verify scaffold**

Run: `npm run lint`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

## Task 2: Define CMS Types And Fixed Registry

**Files:**
- Create: `src/types/cms.ts`
- Create: `src/data/cms-seed.ts`

**Interfaces:**
- Produces: `HOME_MODULES`, `homeModuleSeeds`, `tourSeeds`, `mediaSeeds`, `settingsSeed`, `auditLogSeeds`.
- Produces: `HomeModuleId`, `HomeModuleRecord`, `FieldDefinition`, `TourRecord`, `MediaAsset`, `SiteSettings`, `AuditLogEntry`.

- [ ] **Step 1: Define shared types**

Create `src/types/cms.ts` with:

```ts
export type ContentStatus = "published" | "draft" | "unpublished";

export type FieldType =
  | "text"
  | "textarea"
  | "image"
  | "link"
  | "toggle"
  | "number"
  | "select"
  | "readonly";

export type HomeModuleId =
  | "navbar"
  | "hero"
  | "toursSection"
  | "categoryGrid"
  | "exploreByMonth"
  | "aboutSection"
  | "testimonials"
  | "finalCta"
  | "newsletter"
  | "footer";

export type FieldDefinition = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  helper?: string;
  maxLength?: number;
  options?: string[];
};

export type HomeModuleRecord = {
  id: HomeModuleId;
  index: number;
  name: string;
  description: string;
  status: ContentStatus;
  publishedVersion: number;
  draftVersion: number | null;
  updatedAt: string;
  fields: FieldDefinition[];
  data: Record<string, string | number | boolean>;
};

export type TourRecord = {
  slug: string;
  title: string;
  region: string;
  duration: string;
  tourType: "Bus Tour" | "Group Tour" | "Sun Destinations";
  status: ContentStatus;
  updatedAt: string;
};

export type MediaAsset = {
  id: string;
  fileName: string;
  type: "image" | "qr";
  url: string;
  sizeLabel: string;
  usedBy: string[];
  uploadedAt: string;
};

export type SiteSettings = {
  siteName: string;
  primaryPhone: string;
  email: string;
  officeAddress: string;
};

export type AuditLogEntry = {
  id: string;
  operator: string;
  action: "save_draft" | "publish" | "rollback" | "upload";
  target: string;
  createdAt: string;
};
```

- [ ] **Step 2: Define seed data**

Create `src/data/cms-seed.ts` with fixed `HOME_MODULES` in the required order and representative seed records for all major screens.

- [ ] **Step 3: Verify type build**

Run: `npm run build`

Expected: PASS.

## Task 3: Build Admin Shell Layout

**Files:**
- Create: `src/components/admin-shell.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `HOME_MODULES` and seed data from `src/data/cms-seed.ts`.
- Produces: a client-side workspace with sections: home, tours, media, settings, audit.

- [ ] **Step 1: Create shell component**

Create `AdminShell` as a client component with:

```ts
type Workspace = "home" | "tours" | "media" | "settings" | "audit";
```

It renders:

- Left fixed sidebar.
- Brand header.
- Primary nav buttons.
- Homepage module list when `workspace === "home"`.
- Top action bar with status badge, Preview Draft, Save Draft, Publish.
- Main content slot.

- [ ] **Step 2: Connect page**

Modify `src/app/page.tsx` to render `<AdminShell />`.

- [ ] **Step 3: Add layout styling**

Add CSS variables:

```css
:root {
  --brand-ink: #12312b;
  --brand-green: #2f6f5e;
  --brand-gold: #c8953f;
  --surface: #ffffff;
  --background: #f4f1ea;
  --line: #ddd6c8;
  --danger: #b42318;
  --success: #2f6f5e;
  --draft: #b86b13;
}
```

Use these tokens for sidebar, active nav, buttons, badges, and form focus states.

- [ ] **Step 4: Verify shell**

Run: `npm run lint`

Expected: PASS.

## Task 4: Build Fixed Homepage Module Editor

**Files:**
- Create: `src/components/home-module-editor.tsx`
- Modify: `src/components/admin-shell.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `HomeModuleRecord`.
- Produces: editable local form fields and validation messaging for required and maxLength fields.

- [ ] **Step 1: Create editor component**

Create:

```ts
type HomeModuleEditorProps = {
  module: HomeModuleRecord;
  onChange: (key: string, value: string | number | boolean) => void;
};
```

Render field controls based on `FieldDefinition.type`.

- [ ] **Step 2: Add validation display**

For required empty text-like fields, show `This field is required.`.

For fields over `maxLength`, show `Maximum length is N characters.`.

- [ ] **Step 3: Wire editor into shell**

When a module is selected in the sidebar, render `HomeModuleEditor` for that module.

- [ ] **Step 4: Verify editor**

Run: `npm run build`

Expected: PASS.

## Task 5: Build Tours, Media, Settings, And Logs Screens

**Files:**
- Create: `src/components/tours-workspace.tsx`
- Create: `src/components/media-library.tsx`
- Create: `src/components/settings-panel.tsx`
- Create: `src/components/audit-log-panel.tsx`
- Modify: `src/components/admin-shell.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: seed tours, media, settings, and audit logs.
- Produces: read/edit UI surfaces that match the CMS MVP information architecture.

- [ ] **Step 1: Create tours workspace**

Render a table with title, slug, region, duration, tour type, status, updated date, and an edit panel for the selected tour.

- [ ] **Step 2: Create media library**

Render upload affordance, search input, asset grid, file metadata, Copy URL button, and usage chips.

- [ ] **Step 3: Create settings panel**

Render editable inputs for site name, primary phone, email, and office address.

- [ ] **Step 4: Create audit log panel**

Render table with operator, action, target, and timestamp.

- [ ] **Step 5: Wire all workspaces into shell**

Switch main content based on the selected workspace.

- [ ] **Step 6: Verify all screens**

Run: `npm run lint`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

## Task 6: Final UX Review And Local Run

**Files:**
- Modify as needed based on review: `src/app/globals.css`, `src/components/*.tsx`

**Interfaces:**
- Consumes: all previous tasks.
- Produces: a running CMS admin MVP URL for manual review.

- [ ] **Step 1: Review against product constraints**

Confirm:

- No UI lets the user add, remove, or reorder homepage modules.
- No UI exposes layout, CSS, className, HTML, script, columns, width, or height fields.
- Draft/published/unpublished states are visible.
- Save Draft, Preview Draft, and Publish are prominent in the top bar.
- Brand colors reference the public website without turning the admin into a marketing page.

- [ ] **Step 2: Run verification**

Run: `npm run lint`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Start dev server**

Run: `npm run dev`

Expected: dev server starts and prints a local URL.

## Self-Review

- Spec coverage: This plan covers standalone repo creation, fixed homepage module management, tours, media, settings, logs, draft/publish visual states, and fixed-layout protections. Real database, authentication, upload storage, Public API, preview tokens, and rollback persistence are intentionally deferred because the user asked to start the backend admin first and this MVP is the first runnable UI shell.
- Placeholder scan: No task relies on unspecified files or unnamed interfaces.
- Type consistency: All component props consume types defined in `src/types/cms.ts`; all seed exports are consumed from `src/data/cms-seed.ts`.
