# Tour Toolbar Selection State Design

## Goal

Make the Tour Library rich-text `P`, `H2`, `H3`, and Bold controls remain visually available when no text is selected, do nothing when clicked without a selection, and apply formatting after the user selects text.

## Current Problem

The four controls derive their disabled state from the current selection. TipTap does not rerender the toolbar for selection transactions with the current `useEditor` configuration, so the initial empty-selection state can leave the controls disabled even after text is selected.

## Design

`RichTextToolbar` will subscribe to the editor selection through TipTap's `useEditorState` hook. The selector will expose the current selection state and active paragraph style so React rerenders the toolbar whenever the selection changes.

The `P`, `H2`, `H3`, and Bold controls will be disabled only when the entire editor is disabled. An empty selection will no longer affect their visual disabled state.

The existing command guards remain responsible for behavior:

- Bold returns without dispatching when the selection is empty.
- Paragraph and heading commands return without dispatching when the selection is empty.
- Toolbar mouse-down continues to preserve the editor selection before click handling.

This keeps display availability separate from command applicability.

## Scope

Only the Tour Library rich-text toolbar selection behavior changes. Italic, underline, lists, links, undo, redo, stored content, sanitization, and public website rendering are unchanged.

## Testing

Add a pure selection-control rule test proving that an editable editor does not disable selection-formatting controls when the selection is empty, while a disabled editor still disables them. Retain the existing tests that prove empty selections do not produce formatting transactions and toolbar mouse-down preserves the selection.

Run the focused selection tests, full test suite, TypeScript check, ESLint, and the language check. Manually verify the editor at desktop width if the local browser tooling is available.
