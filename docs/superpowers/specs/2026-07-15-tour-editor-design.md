# Tour Editor Design

## Goal

Remove the Tour Library details panel, add an Edit action immediately after the Updated column, and provide a full-width editable tour view that follows the current CMS visual system while covering the content groups shown in the supplied legacy screenshots.

## Interaction

The Tour Library remains the entry point. Its statistics and table stay in place, but the table spans the available content width and no row-selection details panel is rendered. Each row ends with an Edit button. Selecting Edit swaps the table view for an editor within the Tour Library workspace. Cancel returns without applying form changes. Update validates the form, updates the visible record, saves the browser-local demonstration state, and returns to the list.

The editor header identifies the active tour and provides a Back action. The form is grouped into quiet, full-width sections: tour identity, schedule and highlights, pricing, descriptions, media and document, and publishing placement. Labels and UI copy remain English. Localized content fields are available but begin empty because the repository must not include non-English seed data.

## Editable Content

The editor exposes existing source content where available:

- English title, localized title, slug, region, subregion, and tour type.
- English and localized departure text, highlights, and duration.
- Child, single, double, triple, and quad prices.
- English and localized long descriptions.
- Primary tour image selection and preview.
- English and localized PDF titles plus a PDF file selection display.
- Special offer, special deals, vacation package, travel news, and bus tour toggles.
- Publication status.

The source travel data maps into these CMS fields without changing the public travel data module. Missing source values map to empty strings or conservative boolean defaults. Itinerary days are formatted into the English description field, while tags or highlights populate the English highlights field.

## State And Persistence

`TourRecord` becomes the CMS editing contract and receives the additional content fields. A mapper converts the existing travel source records into this contract. Small pure functions validate and normalize editable records, serialize changed records, parse versioned browser storage, and apply only overrides for known tour slugs.

The existing custom tour-type storage remains intact. Full editor saves use a separate versioned local-storage key so malformed editor data cannot corrupt the type preference state. Saving a tour also keeps its edited type synchronized with the current in-memory table. Browser storage is a temporary demonstration boundary; no API route, database, public-site write, or binary upload service is introduced.

Selected image files use an object URL for immediate preview and the current session. The persisted record retains stable public paths and textual content; raw image and PDF bytes are not written into local storage. The PDF picker displays the selected file name so the form interaction is complete without implying a backend upload.

## Components

`ToursWorkspace` owns list/editor mode, current records, custom types, and persistence. A focused `TourEditor` component owns Ant Design form rendering and emits a normalized record on Update. Pure state helpers remain independent of React for direct Node test coverage.

The editor uses responsive form grids. Stable thumbnail and upload-preview dimensions prevent layout shifts. Multiline descriptions use large text areas rather than introducing a rich-text dependency that the current project does not use.

## Error Handling

Required title, slug, region, duration, and tour type values are validated before Update. Invalid or unsupported stored state is ignored. Local-storage failures leave the current session functional and show a concise error message. Missing images use the existing fallback asset.

## Testing

Tests are written before implementation for source-to-editor mapping, valid storage parsing, malformed storage rejection, applying only known overrides, normalization, and required-field validation. After implementation, run focused tests, the full test suite, the English-language check, lint, and a production build. Start the local development server and inspect the Tour Library list and editor at desktop and narrow viewports.

## Scope Boundaries

Do not add a backend, authentication changes, real binary upload persistence, a public website editor, homepage layout controls, user-created homepage modules, ordering controls, or any restricted layout/style/code fields.
