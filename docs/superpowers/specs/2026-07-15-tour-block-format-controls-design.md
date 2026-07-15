# Tour Block Format Controls Design

## Goal

Make the Tour Library rich-text `P`, `H2`, and `H3` controls apply the selected block format on the first click after the user selects text.

## Root Cause

The current controls use Ant Design `Segmented`, which renders native radio inputs. Selection preservation runs on the segmented container's mouse-down event, while the format command waits for the radio input's change event. This indirect event path is unreliable when focus must remain in TipTap, so the first interaction can preserve the selection without delivering the format command.

The Bold control already uses a direct button pattern: mouse-down preserves the editor selection and click executes the command. It does not exhibit the same radio change dependency.

## Interaction Design

Replace the segmented radio group with three compact Ant Design text buttons labeled `P`, `H2`, and `H3`. Each button will:

- prevent mouse-down from moving the TipTap selection;
- execute its block-format command directly on click;
- expose the active format through `aria-pressed` and the existing active-control style;
- remain disabled only when the editor itself is disabled.

The controls keep their current compact visual grouping. Formatting still requires a non-empty text selection. Clicking a control with only a caret remains a no-op.

## Alternatives Considered

Keeping `Segmented` and adding click handlers inside option labels was rejected because it creates competing radio and label event paths and weakens keyboard behavior. Caching and restoring the selection in the change handler was rejected because it cannot help when the native change event is not delivered.

## Testing

Add a regression test before implementation that models the direct block-control interaction and proves one mouse-down preserves the selection while one click invokes the requested command. Keep the existing ProseMirror tests covering paragraph and heading conversion, collapsed selections, partial selections, and multi-block selections.

After implementation, run the focused selection tests, the full test suite, TypeScript checking, ESLint, the English-language check, and the production build.

## Scope

Only the Tour Library `P`, `H2`, and `H3` control event wiring and presentation change. Rich-text storage, sanitization, Bold and other toolbar controls, tour form behavior, fixed homepage modules, and public website code remain unchanged.
