# Tour Library Thumbnails Design

## Goal

Add each tour's primary image as a thumbnail immediately before the Title column in Tour Library. Preserve all other workspace behavior and layout.

## Data Flow

The travel-site tour source already provides a required `image` path. Add that path to `TourRecord` and copy it in `mapTravelToursToRecords()`. `ToursWorkspace` will render the mapped value directly, keeping the table independent from the source data module and ready for a future API-backed record source.

## Table Presentation

Add an `Image` column immediately before `Title`. Each cell renders a non-previewable thumbnail with stable dimensions of approximately 88 by 50 pixels. The image uses `object-fit: cover` and a small radius consistent with the existing work-focused UI. A fixed local placeholder appears when the image is missing or cannot load.

The thumbnail does not add a separate click action. Existing row selection, title selection, columns, statistics, detail panel, toolbar, pagination, and horizontal scrolling behavior remain unchanged.

## Error Handling

Use the image component's fallback support with a local public asset. This keeps broken or unavailable image URLs from displaying the browser's broken-image indicator and avoids any network dependency for the placeholder.

## Testing

Follow test-driven development for the data contract:

1. Add a mapper test that expects each mapped tour record to carry its source tour image path and verify that it fails before implementation.
2. Add the `image` field to `TourRecord` and map the value until the focused test passes.
3. Add the thumbnail column and its scoped styling.
4. Run the full test suite, language check, lint, and production build.
5. Visually inspect Tour Library at desktop and narrow viewport sizes to confirm stable sizing, correct placement, working fallbacks, and no overlap.

## Scope Boundaries

Do not change Tour Library filtering, actions, selection behavior, title styling, detail content, or other columns. Do not change the public travel website or expose any layout-editing controls.
