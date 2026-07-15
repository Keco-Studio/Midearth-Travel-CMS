# Inline Homepage Image Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the Media Library UI and let editors select images directly in the four existing Homepage Content image fields.

**Architecture:** Preserve media data contracts and mapping helpers, but remove the media workspace from navigation and admin rendering. Add a pure image-file validation helper and a controlled inline image component that feeds data URLs through the existing module form change flow.

**Tech Stack:** TypeScript, React 19, Next.js 16, Ant Design 5, Pro Components, Node.js test runner.

---

### Task 1: Remove The Media Library Workspace

**Files:**
- Modify: `test/sidebar-navigation.test.ts`
- Modify: `test/admin-state.test.ts`
- Create: `test/layout-routes.test.ts`
- Modify: `src/lib/sidebar-navigation.ts`
- Modify: `src/lib/layout-routes.ts`
- Modify: `src/lib/admin-state.ts`
- Modify: `src/components/admin-shell.tsx`
- Delete: `src/components/media-library.tsx`

- [ ] **Step 1: Write failing navigation and route tests**

Expect Content navigation labels to equal `Homepage Content`, `Tour Library`, `Bookings`, and `Payments`. Add a route test asserting no route is named `Media Library` and `parseLayoutPath("/media")` returns `{ workspace: "home", moduleId: "navbar" }`. Change the workspace-title test to use `tours` and expect `Tour Library`.

- [ ] **Step 2: Run focused tests and verify RED**

Run: `node --experimental-strip-types --test test/sidebar-navigation.test.ts test/admin-state.test.ts test/layout-routes.test.ts`

Expected: FAIL because Media Library remains configured and `/media` still resolves to the media workspace.

- [ ] **Step 3: Remove the UI route and workspace**

Remove `media` from `Workspace`, `workspaceTitles`, sidebar items, route config, and valid direct path parsing. Remove the `MediaLibrary` and `mediaSeeds` imports and media render branch from `AdminShell`. Delete `src/components/media-library.tsx`. Keep `MediaAsset`, mapper functions, media seeds, and usage helpers unchanged.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run: `node --experimental-strip-types --test test/sidebar-navigation.test.ts test/admin-state.test.ts test/layout-routes.test.ts test/workspace-view-models.test.ts`

Expected: all tests PASS and the media asset helper test remains green.

### Task 2: Define Inline Image Rules

**Files:**
- Create: `test/inline-image-upload.test.ts`
- Create: `src/lib/inline-image-upload.ts`

- [ ] **Step 1: Write failing file validation tests**

Test `MAX_INLINE_IMAGE_BYTES`, `validateInlineImageFile`, and `isPreviewableImageUrl`:

```ts
assert.equal(MAX_INLINE_IMAGE_BYTES, 5 * 1024 * 1024);
assert.deepEqual(validateInlineImageFile({ type: "image/png", size: 1000 }), { ok: true });
assert.deepEqual(validateInlineImageFile({ type: "application/pdf", size: 1000 }), {
  ok: false,
  error: "Select an image file",
});
assert.deepEqual(validateInlineImageFile({ type: "image/jpeg", size: MAX_INLINE_IMAGE_BYTES + 1 }), {
  ok: false,
  error: "Image must be 5 MB or smaller",
});
assert.equal(isPreviewableImageUrl("/hero/hero1.jpg"), true);
assert.equal(isPreviewableImageUrl("data:image/png;base64,AAAA"), true);
assert.equal(isPreviewableImageUrl("https://example.com/image.jpg"), false);
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --experimental-strip-types --test test/inline-image-upload.test.ts`

Expected: FAIL because the helper module does not exist.

- [ ] **Step 3: Implement minimal pure rules**

Accept MIME types starting with `image/`, reject files above exactly 5 MB, and allow previews only for local public paths or `data:image/` URLs. Return concise English errors without throwing.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `node --experimental-strip-types --test test/inline-image-upload.test.ts`

Expected: all tests PASS.

### Task 3: Add Controlled Inline Uploads

**Files:**
- Modify: `src/components/home-module-editor.tsx`
- Modify: `src/components/asset-preview.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace the media picker placeholder**

Render a controlled `InlineImageUpload` directly inside the named `ProFormItem`. It receives `value` and `onChange` from the form, keeps the editable path input, validates selected files, reads valid files with `FileReader.readAsDataURL`, calls `onChange(result)`, and exposes Choose Image and Remove Image buttons. FileReader failures call the existing Ant Design message API and preserve the old value.

Use the QR preview variant when the field key contains `Qr`. Do not add new module fields or network requests.

- [ ] **Step 2: Allow data URL previews**

Change `AssetPreview` to call `isPreviewableImageUrl`. Keep local paths and image data URLs visible; keep unsupported or empty strings hidden. Add scoped styles for a stable upload action row and path input without adding cards.

- [ ] **Step 3: Run tests and static checks**

Run:

```bash
npm test
npx tsc --noEmit
npm run check:language
npx eslint src/components/home-module-editor.tsx src/components/asset-preview.tsx src/lib/inline-image-upload.ts src/lib/sidebar-navigation.ts src/lib/layout-routes.ts src/lib/admin-state.ts test/inline-image-upload.test.ts test/layout-routes.test.ts test/sidebar-navigation.test.ts test/admin-state.test.ts
npm run build
git diff --check
```

Expected: tests, type checking, language checks, focused lint, production build, and whitespace validation all exit 0. Full-repository lint continues to report the previously identified effect-state errors outside this feature scope.
