# Tour Selection Formatting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `P`, `H2`, `H3`, and Bold operate only on selected Tour Library editor text, with block controls splitting partial selections into independent semantic blocks.

**Architecture:** Add a DOM-independent ProseMirror selection module that validates non-empty selections and performs one transaction for boundary splitting plus block conversion. Keep the React toolbar thin: it derives disabled states from the selection helper, prevents mouse-down focus transfer, guards Bold, and dispatches the block transaction.

**Tech Stack:** TypeScript, React 19, TipTap 3, ProseMirror, Ant Design 5, Node test runner

---

### Task 1: Selection-aware block transaction

**Files:**
- Create: `src/lib/rich-text-selection.ts`
- Create: `test/rich-text-selection.test.ts`

- [ ] **Step 1: Write failing selection and block transformation tests**

Create `test/rich-text-selection.test.ts` with a TipTap schema and helpers that build paragraph and heading documents. Add assertions for:

```typescript
test("recognizes only non-empty text selections", () => {
  const state = createState([paragraph("abcdef")]);
  assert.equal(hasTextSelection(TextSelection.create(state.doc, 2)), false);
  assert.equal(hasTextSelection(TextSelection.create(state.doc, 2, 5)), true);
});

test("converts only a partial paragraph selection into a heading", () => {
  const state = select(createState([paragraph("abcdef")]), 2, 5);
  const transaction = setSelectedBlockType(
    state.tr,
    state.schema.nodes.heading,
    { level: 2 },
  );

  assert.ok(transaction);
  assert.equal(
    transaction.doc.toString(),
    'doc(paragraph("a"), heading("bcd"), paragraph("ef"))',
  );
  assert.deepEqual(
    transaction.steps.map((step) => step.constructor.name),
    ["ReplaceStep", "ReplaceStep", "ReplaceAroundStep"],
  );
});

test("converts a partial heading selection into a paragraph", () => {
  const state = select(createState([heading("abcdef", 2)]), 2, 5);
  const transaction = setSelectedBlockType(state.tr, state.schema.nodes.paragraph);

  assert.ok(transaction);
  assert.equal(
    transaction.doc.toString(),
    'doc(heading("a"), paragraph("bcd"), heading("ef"))',
  );
});

test("isolates both edges of a selection spanning paragraphs", () => {
  const state = select(
    createState([paragraph("abcd"), paragraph("efgh")]),
    3,
    9,
  );
  const transaction = setSelectedBlockType(
    state.tr,
    state.schema.nodes.heading,
    { level: 3 },
  );

  assert.ok(transaction);
  assert.equal(
    transaction.doc.toString(),
    'doc(paragraph("ab"), heading("cd"), heading("ef"), paragraph("gh"))',
  );
});

test("does not create a transaction for a collapsed selection", () => {
  const state = select(createState([paragraph("abcdef")]), 3);
  assert.equal(
    setSelectedBlockType(state.tr, state.schema.nodes.heading, { level: 2 }),
    null,
  );
});
```

Use `getSchema([StarterKit])`, `EditorState.create`, and `TextSelection.create` in the test helpers so these tests exercise real ProseMirror transactions without a browser.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: FAIL because `src/lib/rich-text-selection.ts` does not exist.

- [ ] **Step 3: Implement the minimal selection module**

Create `src/lib/rich-text-selection.ts`:

```typescript
import type { Attrs, NodeType } from "@tiptap/pm/model";
import { TextSelection, type Selection, type Transaction } from "@tiptap/pm/state";
import { canSplit } from "@tiptap/pm/transform";

export function hasTextSelection(selection: Pick<Selection, "empty">): boolean {
  return !selection.empty;
}

export function setSelectedBlockType(
  transaction: Transaction,
  nodeType: NodeType,
  attributes?: Attrs,
): Transaction | null {
  const { selection } = transaction;
  if (!(selection instanceof TextSelection) || selection.empty) return null;

  const { from, to, $from, $to } = selection;
  if (!$from.parent.isTextblock || !$to.parent.isTextblock) return null;

  const splitEnd = $to.parentOffset > 0 && $to.parentOffset < $to.parent.content.size;
  const splitStart = $from.parentOffset > 0 && $from.parentOffset < $from.parent.content.size;

  if ((splitEnd && !canSplit(transaction.doc, to)) ||
      (splitStart && !canSplit(transaction.doc, from))) {
    return null;
  }

  if (splitEnd) transaction.split(to);
  if (splitStart) transaction.split(from);

  const targetFrom = from + (splitStart ? 2 : 0);
  const targetTo = to + (splitStart ? 2 : 0);
  transaction.setBlockType(targetFrom, targetTo, nodeType, attributes);
  transaction.setSelection(TextSelection.create(transaction.doc, targetFrom, targetTo));
  return transaction;
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: all selection transformation tests PASS.

- [ ] **Step 5: Run type and lint checks for the new module**

Run: `npx tsc --noEmit`

Expected: exit code 0.

Run: `npx eslint src/lib/rich-text-selection.ts test/rich-text-selection.test.ts`

Expected: exit code 0 with no warnings.

### Task 2: Toolbar selection preservation and command guards

**Files:**
- Modify: `src/components/rich-text-editor.tsx`
- Modify: `test/rich-text-selection.test.ts`

- [ ] **Step 1: Add failing tests for mouse-down preservation**

Extend `test/rich-text-selection.test.ts`:

```typescript
test("prevents toolbar mouse-down from moving the editor selection", () => {
  let prevented = false;
  preserveTextSelection({
    preventDefault() {
      prevented = true;
    },
  });

  assert.equal(prevented, true);
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: FAIL because `preserveTextSelection` is not exported.

- [ ] **Step 3: Implement the selection-preserving event helper**

Add to `src/lib/rich-text-selection.ts`:

```typescript
export function preserveTextSelection(event: { preventDefault(): void }): void {
  event.preventDefault();
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- test/rich-text-selection.test.ts`

Expected: all tests PASS.

- [ ] **Step 5: Wire selection state into the toolbar**

In `src/components/rich-text-editor.tsx`, import `hasTextSelection`, `preserveTextSelection`, and `setSelectedBlockType`. Derive one `hasSelection` boolean at the start of `RichTextToolbar`.

Set the `Segmented` control to `disabled={disabled || !hasSelection}` and add `onMouseDown={preserveTextSelection}`. Set Bold to disabled when there is no selection, pass `onMouseDown={preserveTextSelection}`, and guard its click handler before calling `toggleBold()`:

```typescript
const hasSelection = hasTextSelection(editor.state.selection);

function toggleBold() {
  if (!hasTextSelection(editor.state.selection)) return;
  editor.chain().focus().toggleBold().run();
}
```

Extend `ToolbarButton` with an optional React `MouseEventHandler<HTMLElement>` and pass it to Ant Design `Button`:

```typescript
onMouseDown?: MouseEventHandler<HTMLElement>;
```

- [ ] **Step 6: Replace whole-block formatting with the selection transaction**

Replace the current `setBlock` command chain with:

```typescript
function setBlock(editor: Editor, value: BlockType) {
  if (!hasTextSelection(editor.state.selection)) return;

  const nodeType = value === "paragraph"
    ? editor.schema.nodes.paragraph
    : editor.schema.nodes.heading;
  const attributes = value === "paragraph"
    ? undefined
    : { level: value === "heading-2" ? 2 : 3 };
  const transaction = setSelectedBlockType(editor.state.tr, nodeType, attributes);

  if (!transaction) return;
  editor.view.dispatch(transaction);
  editor.view.focus();
}
```

Keep Italic, Underline, lists, links, Undo, and Redo unchanged.

- [ ] **Step 7: Run focused checks**

Run: `npm test -- test/rich-text-selection.test.ts test/rich-text-content.test.ts`

Expected: all tests PASS.

Run: `npx eslint src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts test/rich-text-selection.test.ts`

Expected: exit code 0 with no warnings.

### Task 3: Full regression verification

**Files:**
- Verify only; do not modify unrelated files.

- [ ] **Step 1: Run the complete automated test suite**

Run: `npm test`

Expected: all tests PASS.

- [ ] **Step 2: Run project policy and static checks**

Run: `npm run check:language`

Expected: PASS with no CJK text in implementation files.

Run: `npm run lint`

Expected: exit code 0 with no errors or warnings.

Run: `npx tsc --noEmit`

Expected: exit code 0.

- [ ] **Step 3: Build the production application**

Run: `npm run build`

Expected: Next.js production build completes successfully.

- [ ] **Step 4: Check the final diff**

Run: `git diff --check`

Expected: no whitespace errors.

Review `git diff -- src/components/rich-text-editor.tsx src/lib/rich-text-selection.ts test/rich-text-selection.test.ts` and confirm the change is limited to selection formatting.
