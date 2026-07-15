# Tour Rich Text Editor Design

## Goal

Replace the two plain tour-description text areas with compact rich text editors modeled on the supplied legacy CMS screenshot. The editors must support the formatting needed for itinerary content while preserving the current tour form, storage flow, and fixed-layout CMS boundaries.

## Interaction

The English and localized description fields use the same reusable editor. Each editor has a compact toolbar containing paragraph, heading level 2, heading level 3, bold, italic, underline, ordered list, bullet list, link, undo, and redo controls. Controls use icons, tooltips, active states, and disabled states where applicable. The toolbar wraps at narrow widths without changing the editing surface width.

The editing surface keeps a stable minimum height suitable for long itineraries and scrolls internally when content exceeds the visible area. Adding or editing a link uses a focused Ant Design interaction rather than exposing source markup. The editor does not provide font, color, alignment, image, table, source-code, or layout controls.

## Components

A reusable client component named `RichTextEditor` implements the controlled `value` and `onChange` interface expected by Ant Design `Form.Item`. It uses TipTap with a restricted extension set for paragraphs, headings, inline emphasis, lists, links, and history. TipTap is initialized in its supported client-rendering mode so it does not create a Next.js hydration mismatch.

`TourEditor` replaces only the two description `Input.TextArea` controls with `RichTextEditor`. The existing labels, form field names, Update and Cancel behavior, validation, record replacement, and browser-local persistence remain unchanged.

## Content Format And Migration

The existing `description` and `localizedDescription` string fields remain the storage contract. Rich content is stored as restricted HTML in those strings; no field named `html`, layout field, script field, or public-site component is introduced.

Existing plain multiline descriptions are normalized when loaded into the editor. Paragraph breaks and line breaks are preserved, and text is escaped before it becomes editor content. Existing supported rich text is sanitized and retained. Content emitted by the editor is sanitized before it is passed back to the form.

Allowed elements are `p`, `br`, `h2`, `h3`, `strong`, `em`, `u`, `ul`, `ol`, `li`, and `a`. Links may retain only the `href` attribute and only safe web, email, telephone, or relative destinations. Unsupported tags, inline styles, classes, embedded media, tables, and event attributes are removed. Pasted rich content passes through the same restricted editor schema and sanitization rules.

## Failure Handling

Invalid or unsupported stored markup is reduced to supported content rather than rendered directly. Unsafe links lose their destinations. Empty editor output is normalized to an empty string so the existing optional-field behavior is preserved.

If the rich editor cannot initialize in the browser, the field renders an Ant Design multiline text input using the same controlled value. This keeps the description editable and does not block the rest of the tour form.

## Testing

Tests are written before business logic for plain-text-to-rich-text normalization, supported markup preservation, unsupported tag and attribute removal, unsafe link removal, and empty-content normalization. Component integration is kept thin: the controlled editor emits sanitized strings and `TourEditor` continues to submit the existing `TourRecord` shape.

After implementation, run the focused rich text tests, the full Node test suite, the English-language check, ESLint, the production build, and `git diff --check`. Inspect the editor in the existing tour form at desktop and narrow viewport sizes, confirming toolbar wrapping, stable dimensions, link editing, formatting, Update, and Cancel behavior.

## Scope Boundaries

This work does not edit the public travel website, generate public layout or components, add backend persistence, upload embedded files, expose source HTML, add configurable layout controls, or change fixed homepage modules. Localized content remains user-entered; no non-English implementation or seed strings are added.
