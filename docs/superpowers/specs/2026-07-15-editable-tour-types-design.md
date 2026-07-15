# Editable Tour Types Design

## Goal

Allow administrators to change a tour's Type from the Tour Library table and create reusable custom tour types. Persist the demonstration UI state in browser local storage so it survives refreshes until a database-backed implementation replaces it.

## Interaction

Replace the Type tag in each table row with a single-value Select control. The Select lists all known types and updates the tour immediately when a value is chosen.

The dropdown footer contains a plus icon button with an `Add type` tooltip and accessible label. Selecting it opens a compact modal with one English-labeled text input. Submitting a valid name creates the type, adds it to every row's options, and assigns it to the row whose dropdown opened the modal.

Clicking or typing in the Select and modal must not trigger the table row selection action. If the edited tour is already selected, the details panel updates immediately to show the new Type.

## Type Rules

Tour type names are plain text. Trim leading and trailing whitespace before validation and storage. Reject empty names and case-insensitive duplicates. Preserve the user's capitalization for valid new names.

The existing `Bus Tour`, `Group Tour`, and `Sun Destinations` options retain their current colors in the details panel. Custom types use a neutral tag treatment. `TourRecord.tourType` becomes a string so future database values do not require source-code union updates.

## Local Persistence

Use a versioned local storage key dedicated to Tour Library preferences and edits. Store only the custom type list and a slug-to-type override map, not full tour records. On initialization, combine source records, their existing types, saved custom types, and valid saved overrides.

Ignore malformed JSON, unsupported stored shapes, blank custom names, and overrides for unknown tour slugs. If local storage is unavailable, keep the UI functional for the current session and surface a concise error message when a save attempt fails.

This browser-local persistence is temporary demonstration behavior. Keep serialization and merge rules in small pure functions so a future database adapter can replace the storage boundary without rewriting the table interaction.

## Components And Data Flow

Add a focused tour type state helper module for validation, normalization, serialization parsing, and applying saved overrides. `ToursWorkspace` owns the current tour records and known type options, initializes them from the helper, and saves the minimal persistence payload after successful edits.

The thumbnail column, statistics, title selection, other columns, toolbar, details fields, and responsive behavior remain unchanged.

## Testing

Write tests before business logic for:

1. Trimming and accepting a new unique type.
2. Rejecting empty and case-insensitive duplicate type names.
3. Parsing valid versioned stored data.
4. Ignoring malformed or unsupported stored data.
5. Applying only valid slug-to-type overrides while retaining source records.
6. Producing a deduplicated option list from defaults, record values, and custom values.

After implementation, run the full test suite, English-language check, focused lint, production build, and desktop/narrow visual inspection.

## Scope Boundaries

Do not add a database, API route, authentication behavior, Type management page, multi-select behavior, public-site changes, or layout-editing controls.
