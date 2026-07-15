# Tour Bold Selection Design

## Goal

Make the Tour Library rich text editor apply bold formatting only to explicitly selected text. Clicking Bold with only a caret must not enable bold for subsequently typed text.

## Interaction

The Bold toolbar button is enabled only while the editor has a non-empty text selection and the editor is editable. Pressing the button preserves the current editor selection until TipTap executes the formatting command. The selected characters toggle bold formatting without changing unselected characters in the same paragraph.

When the selection is already bold, pressing Bold removes bold from that selection. With a collapsed selection, the button is disabled and does not alter stored marks or future input.

## Implementation

Keep TipTap as the source of truth for selection and formatting. Add a small pure selection predicate that can be tested without a browser. Use it for both the Bold disabled state and the command guard. Prevent the Bold button's mouse-down event from moving focus away from the editor before the click command runs.

The change is limited to Bold. Italic, underline, lists, links, headings, undo, and redo retain their current behavior.

## Testing

Write regression tests before changing the component behavior. Cover non-empty and collapsed TipTap-style selections through the pure predicate, then verify the component wiring keeps Bold disabled for a caret and preserves the selected range before executing `toggleBold`.

Run the focused regression test, the complete Node test suite, the language check, ESLint, the production build, and `git diff --check`.

## Scope

Do not change the stored rich text format, tour form fields, public website code, fixed homepage modules, or any layout controls. All implementation and user-facing strings remain in English.
