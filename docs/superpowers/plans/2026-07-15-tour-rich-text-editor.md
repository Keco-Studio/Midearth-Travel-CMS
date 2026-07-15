# Tour Rich Text Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace both tour-description text areas with compact, safe TipTap rich text editors while preserving the existing form and persistence contract.

**Architecture:** Add a pure rich-text content boundary that converts legacy plain text and sanitizes editor output, then build a controlled TipTap component on top of it. `TourEditor` continues to own the Ant Design form, while `validateTourEditorRecord` normalizes descriptions on every Update so legacy values migrate even when the user does not focus the editor.

**Tech Stack:** TypeScript, React 19, Next.js 16, Ant Design 5, TipTap 3, sanitize-html, Node.js test runner, CSS.

---

### Task 1: Add Rich Text Dependencies And Content Rules

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `test/rich-text-content.test.ts`
- Create: `src/lib/rich-text-content.ts`

- [ ] **Step 1: Install the editor and sanitizer dependencies**

Run:

```bash
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-link @tiptap/extension-underline sanitize-html
npm install --save-dev @types/sanitize-html
```

Expected: `package.json` and `package-lock.json` contain the five runtime packages and the sanitizer type package. No source files change.

- [ ] **Step 2: Write failing content-boundary tests**

Create `test/rich-text-content.test.ts`:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import {
  isSafeRichTextHref,
  normalizeRichText,
  richTextToPlainText,
} from "../src/lib/rich-text-content.ts";

test("converts legacy multiline text into paragraphs and line breaks", () => {
  assert.equal(
    normalizeRichText("Day 1: Ottawa\nVisit the gardens.\n\nDay 2: Gaspe"),
    "<p>Day 1: Ottawa<br />Visit the gardens.</p><p>Day 2: Gaspe</p>",
  );
});

test("preserves only supported rich text elements", () => {
  assert.equal(
    normalizeRichText(
      '<h2 style="color:red">Day 1</h2><p onclick="run()"><strong>Visit</strong> <span>Ottawa</span></p>',
    ),
    "<h2>Day 1</h2><p><strong>Visit</strong> Ottawa</p>",
  );
});

test("removes embedded content and unsafe link destinations", () => {
  const result = normalizeRichText(
    '<p>Plan<img src="x"><script>alert(1)</script><a href="javascript:alert(1)">bad</a><a href="/tours">good</a></p>',
  );

  assert.equal(result, '<p>Plan<a>bad</a><a href="/tours">good</a></p>');
});

test("accepts only supported absolute and relative link destinations", () => {
  assert.equal(isSafeRichTextHref("https://example.com/tour"), true);
  assert.equal(isSafeRichTextHref("mailto:travel@example.com"), true);
  assert.equal(isSafeRichTextHref("tel:+16135550123"), true);
  assert.equal(isSafeRichTextHref("/tours/canada"), true);
  assert.equal(isSafeRichTextHref("javascript:alert(1)"), false);
  assert.equal(isSafeRichTextHref("//example.com/tour"), false);
});

test("normalizes visually empty content and provides plain-text fallback content", () => {
  assert.equal(normalizeRichText("<p><br></p>"), "");
  assert.equal(richTextToPlainText("<h2>Day 1</h2><p>Visit<br>Ottawa</p>"), "Day 1\nVisit\nOttawa");
});
```

- [ ] **Step 3: Run the test and verify RED**

Run: `node --experimental-strip-types --test test/rich-text-content.test.ts`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/lib/rich-text-content.ts`.

- [ ] **Step 4: Implement the restricted content boundary**

Create `src/lib/rich-text-content.ts`:

```ts
import sanitizeHtml from "sanitize-html";

const sanitizeOptions: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "h2", "h3", "strong", "em", "u", "ul", "ol", "li", "a"],
  allowedAttributes: { a: ["href"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesAppliedToAttributes: ["href"],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: (_tagName, attributes) => ({
      tagName: "a",
      attribs:
        attributes.href && isSafeRichTextHref(attributes.href)
          ? { href: attributes.href }
          : {},
    }),
  },
};

export function isSafeRichTextHref(href: string): boolean {
  const value = href.trim();
  if (!value || value.startsWith("//")) return false;
  if (value.startsWith("/") || value.startsWith("#") || value.startsWith("?")) return true;

  try {
    const url = new URL(value);
    return ["http:", "https:", "mailto:", "tel:"].includes(url.protocol);
  } catch {
    return false;
  }
}

export function normalizeRichText(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const candidate = looksLikeMarkup(trimmed) ? trimmed : plainTextToMarkup(trimmed);
  const cleaned = sanitizeHtml(candidate, sanitizeOptions);
  return hasVisibleContent(cleaned) ? cleaned : "";
}

export function richTextToPlainText(value: string): string {
  const withBreaks = normalizeRichText(value)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(h2|h3|p|li)>/gi, "\n");

  return sanitizeHtml(withBreaks, { allowedTags: [], allowedAttributes: {} })
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function looksLikeMarkup(value: string): boolean {
  return /<\/?[a-z][^>]*>/i.test(value);
}

function plainTextToMarkup(value: string): string {
  return value
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeText(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function hasVisibleContent(value: string): boolean {
  return sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .trim().length > 0;
}
```

- [ ] **Step 5: Run the focused test and verify GREEN**

Run: `node --experimental-strip-types --test test/rich-text-content.test.ts`

Expected: 5 tests PASS. If `sanitize-html` canonicalizes `<br>` differently, keep the production output canonical and adjust only the expected serialization spelling, not the behavior.

- [ ] **Step 6: Commit the content boundary**

```bash
git add package.json package-lock.json test/rich-text-content.test.ts src/lib/rich-text-content.ts
git commit -m "feat: add tour rich text content rules"
```

### Task 2: Normalize Descriptions During Tour Updates

**Files:**
- Modify: `test/tour-editor-state.test.ts`
- Modify: `src/lib/tour-editor-state.ts`

- [ ] **Step 1: Write a failing update-normalization test**

Append to `test/tour-editor-state.test.ts`:

```ts
test("normalizes tour descriptions before an editor update is saved", () => {
  const record = mapTravelToursToRecords()[0];
  const validation = validateTourEditorRecord({
    ...record,
    description: "Day 1\nVisit Ottawa",
    localizedDescription: "<p><br></p>",
  });

  assert.equal(validation.ok, true);
  if (validation.ok) {
    assert.equal(validation.value.description, "<p>Day 1<br />Visit Ottawa</p>");
    assert.equal(validation.value.localizedDescription, "");
  }
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --experimental-strip-types --test test/tour-editor-state.test.ts`

Expected: FAIL because descriptions are currently only trimmed.

- [ ] **Step 3: Normalize both descriptions in the existing pure update path**

Add `import { normalizeRichText } from "./rich-text-content.ts";` to `src/lib/tour-editor-state.ts`, then replace the two description assignments in `trimTourRecord`:

```ts
description: normalizeRichText(record.description),
localizedDescription: normalizeRichText(record.localizedDescription),
```

- [ ] **Step 4: Run state and content tests and verify GREEN**

Run: `node --experimental-strip-types --test test/rich-text-content.test.ts test/tour-editor-state.test.ts`

Expected: all tests PASS.

- [ ] **Step 5: Commit update-path normalization**

```bash
git add test/tour-editor-state.test.ts src/lib/tour-editor-state.ts
git commit -m "feat: normalize saved tour descriptions"
```

### Task 3: Build The Controlled TipTap Editor

**Files:**
- Create: `src/components/rich-text-editor.tsx`

- [ ] **Step 1: Create the controlled editor component**

Create `src/components/rich-text-editor.tsx` with this public interface and imports:

```tsx
"use client";

import {
  BoldOutlined,
  ItalicOutlined,
  LinkOutlined,
  OrderedListOutlined,
  RedoOutlined,
  UnderlineOutlined,
  UndoOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Button, Input, Popover, Segmented, Space, Tooltip } from "antd";
import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from "react";
import {
  isSafeRichTextHref,
  normalizeRichText,
  richTextToPlainText,
} from "@/lib/rich-text-content";

type RichTextEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
};

export function RichTextEditor(props: RichTextEditorProps) {
  return (
    <RichTextErrorBoundary {...props}>
      <RichTextEditorInner {...props} />
    </RichTextErrorBoundary>
  );
}
```

Implement `RichTextEditorInner` with `useEditor`, `immediatelyRender: false`, and `StarterKit` limited to heading levels 2 and 3. Disable StarterKit's link and underline extensions before adding explicitly configured `Link` and `Underline`. Configure links with `openOnClick: false`, the supported protocols, and `isAllowedUri: isSafeRichTextHref`.

Use this controlled synchronization behavior:

```tsx
const normalizedValue = normalizeRichText(value ?? "");
const editor = useEditor({
  immediatelyRender: false,
  editable: !disabled,
  content: normalizedValue,
  extensions,
  onUpdate: ({ editor: currentEditor }) => {
    onChange?.(normalizeRichText(currentEditor.getHTML()));
  },
});

useEffect(() => {
  if (!editor) return;
  editor.setEditable(!disabled);
  if (normalizeRichText(editor.getHTML()) !== normalizedValue) {
    editor.commands.setContent(normalizedValue, { emitUpdate: false });
  }
}, [disabled, editor, normalizedValue]);
```

While `editor` is `null`, render a stable `.cms-rich-text-editor-loading` region with `aria-busy="true"`. Once ready, render a `.cms-rich-text-editor` wrapper containing `RichTextToolbar` and `<EditorContent editor={editor} className="cms-rich-text-content" />`.

- [ ] **Step 2: Add the compact toolbar and link popover**

Implement these block helpers in the same file:

```tsx
type BlockType = "paragraph" | "heading-2" | "heading-3";

function activeBlock(editor: Editor): BlockType {
  if (editor.isActive("heading", { level: 2 })) return "heading-2";
  if (editor.isActive("heading", { level: 3 })) return "heading-3";
  return "paragraph";
}

function setBlock(editor: Editor, value: BlockType) {
  const chain = editor.chain().focus();
  if (value === "heading-2") chain.setHeading({ level: 2 }).run();
  else if (value === "heading-3") chain.setHeading({ level: 3 }).run();
  else chain.setParagraph().run();
}
```

Render an Ant Design `Segmented` control with `P`, `H2`, and `H3`. Render icon-only buttons inside `Tooltip` for bold, italic, underline, ordered list, bullet list, link, undo, and redo. Each button calls `editor.chain().focus()`, exposes `aria-label`, sets `aria-pressed` for toggle commands, and uses `editor.can()` for disabled states.

Implement `LinkControl` as a controlled `Popover`. On open, initialize its input from `editor.getAttributes("link").href`. `Apply` validates with `isSafeRichTextHref`, shows `Enter a safe web, email, phone, or relative link`, and applies with `extendMarkRange("link").setLink({ href })`. `Remove` calls `unsetLink`. Empty input removes the link. Close and clear the error after a successful command.

- [ ] **Step 3: Add the error-boundary fallback**

Implement a small class error boundary whose fallback is:

```tsx
<Input.TextArea
  className="cms-tour-editor-description"
  rows={12}
  disabled={disabled}
  value={richTextToPlainText(value ?? "")}
  onChange={(event) => onChange?.(normalizeRichText(event.target.value))}
/>
```

Log `componentDidCatch(error, info)` with `console.error` for diagnostics and reset the error state when the controlled `value` changes.

- [ ] **Step 4: Run compile-oriented checks**

Run:

```bash
npm run lint -- src/components/rich-text-editor.tsx
npx tsc --noEmit
```

Expected: both commands exit 0. Resolve TipTap version-specific option names according to installed type definitions without widening types or disabling lint rules.

- [ ] **Step 5: Commit the editor component**

```bash
git add src/components/rich-text-editor.tsx
git commit -m "feat: add controlled tour rich text editor"
```

### Task 4: Integrate, Style, And Verify The Tour Form

**Files:**
- Modify: `src/components/tour-editor.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace both description text areas**

Add `import { RichTextEditor } from "@/components/rich-text-editor";` to `src/components/tour-editor.tsx`, then replace only the two description controls:

```tsx
<EditorSection title="Tour descriptions">
  <Form.Item name="description" label="Description (English)">
    <RichTextEditor />
  </Form.Item>
  <Form.Item name="localizedDescription" label="Description (Chinese)">
    <RichTextEditor />
  </Form.Item>
</EditorSection>
```

- [ ] **Step 2: Add stable work-focused editor styles**

Keep `.cms-tour-editor-description` for the fallback and add these scoped rules to `src/app/globals.css`:

```css
.cms-rich-text-editor,
.cms-rich-text-editor-loading {
  width: 100%;
  min-height: 320px;
  overflow: hidden;
  border: 1px solid #d8d1c3;
  border-radius: 6px;
  background: #fff;
}

.cms-rich-text-editor:focus-within {
  border-color: #2f6f5e;
  box-shadow: 0 0 0 2px rgba(47, 111, 94, 0.12);
}

.cms-rich-text-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 5px 8px;
  border-bottom: 1px solid #e4ded1;
  background: #f7f5f0;
}

.cms-rich-text-toolbar .ant-btn {
  width: 32px;
  height: 32px;
  padding: 0;
}

.cms-rich-text-toolbar .cms-rich-text-control-active {
  color: #1f5a4c;
  background: #e4f0ec;
}

.cms-rich-text-content .tiptap {
  min-height: 274px;
  max-height: 520px;
  overflow-y: auto;
  padding: 14px 16px;
  color: #25231f;
  line-height: 1.65;
  outline: none;
}

.cms-rich-text-content .tiptap h2,
.cms-rich-text-content .tiptap h3,
.cms-rich-text-content .tiptap p {
  margin-top: 0;
  margin-bottom: 12px;
}

.cms-rich-text-content .tiptap h2 { font-size: 22px; }
.cms-rich-text-content .tiptap h3 { font-size: 18px; }
.cms-rich-text-content .tiptap ul,
.cms-rich-text-content .tiptap ol { padding-left: 24px; }
.cms-rich-text-content .tiptap a { color: #1f5a4c; text-decoration: underline; }
.cms-rich-text-editor-loading { background: #f7f5f0; }
.cms-rich-text-link-form { width: min(320px, calc(100vw - 48px)); }

@media (max-width: 575px) {
  .cms-rich-text-toolbar { align-items: flex-start; }
  .cms-rich-text-content .tiptap { padding: 12px; }
}
```

Keep letter spacing at its default, keep toolbar/button dimensions stable, and do not add gradients, decorative cards, or nested cards.

- [ ] **Step 3: Run repository verification**

Run:

```bash
npm test
npm run check:language
npm run lint
npm run build
git diff --check
```

Expected: every command exits 0 with all tests passing, no non-English implementation strings, no lint or TypeScript errors, a successful production build, and no whitespace errors.

- [ ] **Step 4: Start the development server and inspect the form**

Run: `npm run dev`

Open the existing Tour Library, edit a tour, and inspect desktop and narrow viewports. Confirm both editors render, the toolbar wraps without overlap, all commands and link validation work, long content scrolls inside a stable surface, existing plain text becomes paragraphs, Update persists sanitized content, and Cancel returns without saving changes.

- [ ] **Step 5: Commit the integration**

```bash
git add src/components/tour-editor.tsx src/app/globals.css
git commit -m "feat: use rich text for tour descriptions"
```
