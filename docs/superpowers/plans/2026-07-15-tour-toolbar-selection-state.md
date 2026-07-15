# Tour Toolbar Selection State Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep `P`, `H2`, `H3`, and Bold visually available without a selection while making them apply formatting only to selected Tour Library editor text.

**Architecture:** Extend the existing DOM-independent selection module with a small control-disabled rule and a serializable selection snapshot. Subscribe `RichTextToolbar` to that snapshot with TipTap's `useEditorState`, then use the subscription for active block and Bold rendering while retaining the existing command guards for empty selections.

**Tech Stack:** TypeScript, React 19, TipTap 3, ProseMirror, Ant Design 5, Node test runner

---

### Task 1: Selection Formatting Control Rule

**Files:**
- Modify: `test/rich-text-selection.test.ts`
- Modify: `src/lib/rich-text-selection.ts`

- [ ] **Step 1: Write the failing control availability test**

Add the new import and test to `test/rich-text-selection.test.ts`:

```typescript
import {
  areSelectionFormattingControlsDisabled,
  hasTextSelection,
  preserveTextSelection,
  setSelectedBlockType,
} from "../src/lib/rich-text-selection.ts";

test("keeps selection formatting controls available in an editable editor", () => {
  assert.equal(areSelectionFormattingControlsDisabled(false), false);
  assert.equal(areSelectionFormattingControlsDisabled(true), true);
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: FAIL because `areSelectionFormattingControlsDisabled` is not exported.

- [ ] **Step 3: Implement the minimal disabled-state rule**

Add to `src/lib/rich-text-selection.ts`:

```typescript
export function areSelectionFormattingControlsDisabled(editorDisabled: boolean): boolean {
  return editorDisabled;
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: all tests in `test/rich-text-selection.test.ts` PASS.

- [ ] **Step 5: Commit the rule and its test**

```bash
git add src/lib/rich-text-selection.ts test/rich-text-selection.test.ts
git commit -m "test: define tour formatting control availability"
```

### Task 2: Reactive Toolbar Selection State

**Files:**
- Modify: `test/rich-text-selection.test.ts`
- Modify: `src/lib/rich-text-selection.ts`
- Modify: `src/components/rich-text-editor.tsx`

- [ ] **Step 1: Write the failing selection snapshot test**

Add `getTextSelectionSnapshot` to the selection module import and add this test to `test/rich-text-selection.test.ts`:

```typescript
test("creates a stable toolbar snapshot from the current text selection", () => {
  const state = createState([paragraph("abcdef")]);

  assert.deepEqual(
    getTextSelectionSnapshot(TextSelection.create(state.doc, 2)),
    { from: 2, to: 2, hasSelection: false },
  );
  assert.deepEqual(
    getTextSelectionSnapshot(TextSelection.create(state.doc, 2, 5)),
    { from: 2, to: 5, hasSelection: true },
  );
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: FAIL because `getTextSelectionSnapshot` is not exported.

- [ ] **Step 3: Implement the selection snapshot**

Add to `src/lib/rich-text-selection.ts`:

```typescript
export type TextSelectionSnapshot = {
  from: number;
  to: number;
  hasSelection: boolean;
};

export function getTextSelectionSnapshot(
  selection: Pick<Selection, "empty" | "from" | "to">,
): TextSelectionSnapshot {
  return {
    from: selection.from,
    to: selection.to,
    hasSelection: hasTextSelection(selection),
  };
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: all tests in `test/rich-text-selection.test.ts` PASS.

- [ ] **Step 5: Subscribe the toolbar and remove empty-selection disabling**

Update the TipTap React import in `src/components/rich-text-editor.tsx`:

```typescript
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
```

Import the new selection helpers:

```typescript
import {
  areSelectionFormattingControlsDisabled,
  getTextSelectionSnapshot,
  hasTextSelection,
  preserveTextSelection,
  setSelectedBlockType,
} from "@/lib/rich-text-selection";
```

Replace the initial toolbar selection calculation with a TipTap subscription:

```typescript
const toolbarState = useEditorState({
  editor,
  selector: ({ editor: currentEditor }) => ({
    selection: getTextSelectionSnapshot(currentEditor.state.selection),
    block: activeBlock(currentEditor),
    bold: currentEditor.isActive("bold"),
  }),
});
const controlsDisabled = areSelectionFormattingControlsDisabled(disabled);
```

Keep the existing live-state guard in `toggleBold`. Update the paragraph control and Bold button to use editor availability only:

```tsx
<Segmented<BlockType>
  aria-label="Paragraph style"
  disabled={controlsDisabled}
  options={[
    { label: "P", value: "paragraph" },
    { label: "H2", value: "heading-2" },
    { label: "H3", value: "heading-3" },
  ]}
  value={toolbarState?.block ?? activeBlock(editor)}
  onChange={(nextValue) => setBlock(editor, nextValue)}
  onMouseDown={preserveTextSelection}
/>
<ToolbarButton
  active={toolbarState?.bold ?? editor.isActive("bold")}
  disabled={controlsDisabled}
  icon={<BoldOutlined />}
  label="Bold"
  onClick={toggleBold}
  onMouseDown={preserveTextSelection}
/>
```

The `selection` field deliberately participates in the selector result even though click handlers read live editor state: changes to `from` or `to` trigger toolbar rendering after selection-only transactions.

- [ ] **Step 6: Run focused tests and static checks**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: PASS.

Run: `npx tsc --noEmit`

Expected: exit code 0.

Run: `npx eslint src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts test/rich-text-selection.test.ts`

Expected: exit code 0 with no warnings.

- [ ] **Step 7: Commit the reactive toolbar behavior**

```bash
git add src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts test/rich-text-selection.test.ts
git commit -m "fix: update tour toolbar from text selection"
```

### Task 3: Full Verification

**Files:**
- Verify only

- [ ] **Step 1: Run the full automated test suite**

Run: `npm test`

Expected: all tests PASS.

- [ ] **Step 2: Run project checks**

Run: `npx tsc --noEmit`

Expected: exit code 0.

Run: `npm run lint`

Expected: exit code 0 with no warnings.

Run: `npm run check:language`

Expected: `Language check passed: no CJK characters found in implementation files.`

- [ ] **Step 3: Build the application**

Run: `npm run build`

Expected: Next.js production build completes successfully.

- [ ] **Step 4: Verify the final diff**

Run: `git diff --check HEAD~2 -- src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts test/rich-text-selection.test.ts`

Expected: exit code 0 and no output.
