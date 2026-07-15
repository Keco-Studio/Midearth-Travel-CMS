# Tour Text Format Selection Design

## Goal

Make the Tour Library rich text editor apply paragraph, heading, and bold formatting only to explicitly selected text. Clicking `P`, `H2`, `H3`, or Bold with only a caret must not change the current block or enable formatting for subsequently typed text.

## Interaction

The `P`, `H2`, `H3`, and Bold toolbar controls are enabled only while the editor has a non-empty text selection and the editor is editable. Pressing one of these controls preserves the current editor selection until TipTap executes the formatting command.

Bold toggles formatting on the selected characters without changing unselected characters in the same paragraph. When the selection is already bold, pressing Bold removes bold from that selection.

`H2` and `H3` split the selected text from surrounding text and convert it into an independent heading block. `P` performs the same boundary splitting and converts the selected text into an independent paragraph. Unselected text before and after the selection retains its original block type.

For a selection spanning multiple text blocks, the first and last blocks are split at the selection boundaries. Every selected text fragment becomes a separate block of the requested type. One Undo action reverses the complete split-and-format operation.

## Implementation

Keep TipTap and ProseMirror as the sources of truth for selection, document structure, and formatting. Add a small pure predicate for non-empty text selections and use it for the four controls' disabled states and command guards. Prevent the controls' mouse-down events from moving focus away from the editor before their commands run.

Bold continues to use TipTap's mark command. Add a focused ProseMirror transaction helper for block formatting. The helper splits the selection's end boundary first and start boundary second so positions remain stable, then applies the requested paragraph or heading node type only across the isolated selection. Dispatch the transaction once so history records one undoable action.

Italic, underline, lists, links, undo, and redo retain their current behavior.

## Testing

Write regression tests before changing component behavior. Cover collapsed and non-empty selections, partial selection within one paragraph, selection inside a heading, and a selection spanning multiple blocks. Assert that only selected text receives the requested block type, surrounding text retains its original type, and the transformation is a single transaction.

Add component-level wiring coverage for the disabled state, selection-preserving mouse-down behavior, and guarded commands. Run the focused regression tests, the complete Node test suite, the language check, ESLint, the production build, and `git diff --check`.

## Scope

Do not introduce inline font-size or style markup. Do not change the stored rich text format, tour form fields, public website code, fixed homepage modules, or layout controls. All implementation and user-facing strings remain in English.
