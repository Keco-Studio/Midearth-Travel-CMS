# Inline Homepage Image Upload Design

## Goal

Remove the Media Library workspace and navigation item while preserving the underlying media asset types and mapping utilities. Let administrators select images directly inside each existing Homepage Content image field so image changes no longer require a separate upload-and-select workflow.

## Scope

Inline upload is added only to fixed image fields that already exist in the homepage module registry:

- Hero background image.
- Final CTA image.
- WeChat QR image.
- WhatsApp QR image.

No image fields are added to modules without an approved image slot. The fixed homepage module list, sequence, and content boundaries remain unchanged.

## Navigation And Media Data

Remove Media Library from the sidebar route configuration, workspace type, workspace title map, admin workspace rendering, and direct path parsing. An old `/media` path falls back to Homepage Content. Delete the unused Media Library React view so the CMS no longer exposes a central media interface.

Keep `MediaAsset`, media seed construction, asset usage helpers, and public image files. These remain internal data capabilities for future storage or API work and are not exposed as a standalone workspace.

## Inline Image Interaction

Each image field renders its current preview, editable path value, Choose Image action, and Remove Image action in the same Homepage Content form. Choosing a file validates that it is an image and no larger than 5 MB, reads it as a data URL, and sends the new string through the existing form `onChange` flow. This immediately marks the active module as changed and updates the preview without opening another page.

Pasting or editing a stable public image path remains supported. Removing an image clears the field and allows existing required-field validation to report an error where applicable. QR fields use the compact contained preview treatment; other images use the standard crop preview.

## Components And Data Flow

Add a small pure helper for file metadata validation and preview URL eligibility. `HomeModuleEditor` renders a focused custom image control as the direct child of the named form item, so Ant Design can provide `value` and `onChange` correctly. `AssetPreview` accepts stable public paths and validated image data URLs.

Selected bytes remain in the current CMS draft state as a data URL because this repository has no upload API or database. No request is sent to a server and no public website source is modified.

## Error Handling

Non-image files and files larger than 5 MB are rejected before reading. FileReader failures show a concise English error and leave the current value unchanged. Empty and unsupported preview strings render no broken preview. Existing required image validation continues to run through the module rules.

## Testing

Write tests before implementation for image MIME validation, size validation, local-path and data-URL preview eligibility, Media Library removal from navigation, and `/media` fallback routing. Then run the full Node test suite, English-language check, focused lint, TypeScript check, production build, and whitespace validation.

## Scope Boundaries

Do not add a media API, database, public-site upload code, arbitrary module image fields, layout controls, image transformations, or a replacement media browser dialog.
