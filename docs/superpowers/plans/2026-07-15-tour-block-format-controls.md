# Tour Block Format Controls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Tour Library `P`, `H2`, and `H3` formatting apply on the first click after text selection.

**Architecture:** Replace the native-radio-backed Ant Design `Segmented` control with three compact Ant Design buttons that use the same direct mouse-down and click path as the working Bold control. Add a small DOM-independent handler factory in the existing selection module so the first-interaction contract is covered by the current Node test runner without introducing a browser test dependency.

**Tech Stack:** TypeScript, React 19, TipTap 3, ProseMirror, Ant Design 5, Node test runner

---

### Task 1: Direct Block Control Interaction

**Files:**
- Modify: `test/rich-text-selection.test.ts`
- Modify: `src/lib/rich-text-selection.ts`

- [ ] **Step 1: Write the failing first-interaction test**

Add `createSelectionPreservingControlHandlers` to the import from `rich-text-selection.ts`, then add:

```typescript
test("preserves selection and runs a direct toolbar action on the first interaction", () => {
  let prevented = false;
  let actionCount = 0;
  const handlers = createSelectionPreservingControlHandlers(() => {
    actionCount += 1;
  });

  handlers.onMouseDown({
    preventDefault() {
      prevented = true;
    },
  });
  handlers.onClick();

  assert.equal(prevented, true);
  assert.equal(actionCount, 1);
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: FAIL because `createSelectionPreservingControlHandlers` is not exported.

- [ ] **Step 3: Implement the minimal handler factory**

Add to `src/lib/rich-text-selection.ts` after `preserveTextSelection`:

```typescript
export function createSelectionPreservingControlHandlers(action: () => void) {
  return {
    onMouseDown: preserveTextSelection,
    onClick: action,
  };
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: all tests in `test/rich-text-selection.test.ts` PASS.

### Task 2: Explicit Paragraph And Heading Buttons

**Files:**
- Modify: `src/components/rich-text-editor.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Replace the segmented import and add the tested handler import**

Change the Ant Design import to remove `Segmented` and add the handler factory to the selection imports:

```typescript
import { Button, Input, Popover, Space, Spin, Tooltip, Typography } from "antd";
```

```typescript
import {
  areSelectionFormattingControlsDisabled,
  createSelectionPreservingControlHandlers,
  getTextSelectionSnapshot,
  hasTextSelection,
  preserveTextSelection,
  setSelectedBlockType,
} from "@/lib/rich-text-selection";
```

- [ ] **Step 2: Define the fixed block controls**

Add below the `BlockType` declaration:

```typescript
const blockControls: ReadonlyArray<{ label: string; value: BlockType }> = [
  { label: "P", value: "paragraph" },
  { label: "H2", value: "heading-2" },
  { label: "H3", value: "heading-3" },
];
```

- [ ] **Step 3: Replace `Segmented` with compact direct buttons**

Inside `RichTextToolbar`, derive the active block once:

```typescript
const currentBlock = toolbarState?.block ?? activeBlock(editor);
```

Replace the `Segmented<BlockType>` element with:

```tsx
<Space.Compact className="cms-rich-text-block-controls" aria-label="Paragraph style">
  {blockControls.map(({ label, value }) => {
    const active = currentBlock === value;
    const handlers = createSelectionPreservingControlHandlers(() => setBlock(editor, value));

    return (
      <Button
        key={value}
        type="text"
        aria-label={label === "P" ? "Paragraph" : `Heading ${label.slice(1)}`}
        aria-pressed={active}
        className={active ? "cms-rich-text-control-active" : undefined}
        disabled={controlsDisabled}
        {...handlers}
      >
        {label}
      </Button>
    );
  })}
</Space.Compact>
```

This keeps commands guarded by the existing `setBlock` non-empty-selection check.

- [ ] **Step 4: Keep the controls visually grouped**

Add after the toolbar button dimensions in `src/app/globals.css`:

```css
.cms-rich-text-block-controls {
  border-radius: 6px;
  background: #ebe7de;
}

.cms-rich-text-block-controls .ant-btn {
  min-width: 36px;
}
```

- [ ] **Step 5: Run focused tests and static checks**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: PASS.

Run: `npx tsc --noEmit`

Expected: exit code 0.

Run: `npx eslint src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts test/rich-text-selection.test.ts`

Expected: exit code 0 with no warnings.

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

- [ ] **Step 4: Verify the scoped diff**

Run: `git diff --check -- src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts src/app/globals.css test/rich-text-selection.test.ts`

Expected: exit code 0 and no output.

- [ ] **Step 5: Commit the fix**

```bash
git add src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts src/app/globals.css test/rich-text-selection.test.ts docs/superpowers/plans/2026-07-15-tour-block-format-controls.md
git commit -m "fix: make tour block formatting respond immediately"
```
