# Tour Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Tour Library details panel with an Edit action and a full-width, browser-persisted tour editor covering the supplied legacy content groups.

**Architecture:** Expand the CMS-only `TourRecord` and map existing travel data into it without modifying public-site source records. Keep validation and versioned local storage in a pure helper, render the form in a focused component, and let `ToursWorkspace` switch between list and editor modes.

**Tech Stack:** TypeScript, React 19, Next.js 16, Ant Design 5, Pro Components, Node.js test runner, CSS.

---

### Task 1: Expand The CMS Tour Mapping

**Files:**
- Modify: `test/travel-data-mapper.test.ts`
- Modify: `src/types/cms.ts`
- Modify: `src/lib/travel-data-mapper.ts`

- [ ] **Step 1: Write a failing mapping test**

Extend the mapper test so the first source tour must provide editor content:

```ts
test("maps source tour content into editable CMS fields", () => {
  const [record] = mapTravelToursToRecords();
  const [source] = tours;

  assert.equal(record.code, source.code);
  assert.equal(record.departures, source.departures?.join(", "));
  assert.equal(record.highlights, source.tags.join(", "));
  assert.match(record.description, /Day 1:/);
  assert.deepEqual(record.fares, {
    child: "$639",
    single: "$1,699",
    double: "$969",
    triple: "$759",
    quad: "$639",
  });
  assert.equal(record.specialOffer, true);
  assert.equal(record.busTourPackage, true);
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --experimental-strip-types --test test/travel-data-mapper.test.ts`

Expected: FAIL because the new `TourRecord` fields are absent.

- [ ] **Step 3: Expand the CMS-only contract and mapper**

Add `TourFareFields` and these `TourRecord` properties: `code`, `localizedTitle`, `subregion`, `departures`, `localizedDepartures`, `highlights`, `localizedHighlights`, `localizedDuration`, `description`, `localizedDescription`, `fares`, `pdfTitle`, `localizedPdfTitle`, `pdfFileName`, `specialOffer`, `specialDeals`, `vacationPackage`, `travelNewsPackage`, and `busTourPackage`.

Map localized and PDF fields to empty strings. Format itinerary entries as `Day N: Title` followed by the description, separated by blank lines. Map fares case-insensitively by label. Derive booleans from `hotSale`, `featured`, and `tourType`, and keep `status` published.

- [ ] **Step 4: Run the focused tests and verify GREEN**

Run: `node --experimental-strip-types --test test/travel-data-mapper.test.ts test/tour-type-state.test.ts test/workspace-view-models.test.ts`

Expected: all tests PASS.

### Task 2: Add Tour Editor Validation And Persistence

**Files:**
- Create: `test/tour-editor-state.test.ts`
- Create: `src/lib/tour-editor-state.ts`

- [ ] **Step 1: Write failing pure-state tests**

Create fixtures from `mapTravelToursToRecords()` and test this API:

```ts
import {
  TOUR_EDITOR_STORAGE_KEY,
  applyTourEditorRecords,
  buildTourEditorStorage,
  parseTourEditorStorage,
  validateTourEditorRecord,
} from "../src/lib/tour-editor-state.ts";

test("uses isolated versioned tour editor storage", () => {
  assert.equal(TOUR_EDITOR_STORAGE_KEY, "midearth-cms.tour-editor.v1");
});

test("validates and trims required editor fields", () => {
  const record = { ...mapTravelToursToRecords()[0], title: "  Updated title  " };
  assert.deepEqual(validateTourEditorRecord(record), {
    ok: true,
    value: { ...record, title: "Updated title" },
  });
});

test("rejects missing required editor fields", () => {
  const record = { ...mapTravelToursToRecords()[0], title: " " };
  assert.deepEqual(validateTourEditorRecord(record), {
    ok: false,
    errors: { title: "Enter an English title" },
  });
});

test("parses saved records and ignores malformed storage", () => {
  const record = mapTravelToursToRecords()[0];
  assert.deepEqual(parseTourEditorStorage(JSON.stringify({ version: 1, records: [record] })), {
    version: 1,
    records: [record],
  });
  assert.deepEqual(parseTourEditorStorage("{"), { version: 1, records: [] });
});

test("applies saved records only to known tour slugs", () => {
  const source = mapTravelToursToRecords();
  const edited = { ...source[0], title: "Edited" };
  const unknown = { ...source[0], slug: "unknown", title: "Unknown" };
  assert.equal(applyTourEditorRecords(source, [edited, unknown])[0].title, "Edited");
  assert.equal(applyTourEditorRecords(source, [edited, unknown]).length, source.length);
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --experimental-strip-types --test test/tour-editor-state.test.ts`

Expected: FAIL because `src/lib/tour-editor-state.ts` does not exist.

- [ ] **Step 3: Implement the pure helper**

Implement the declared constants and functions. Accept storage only when `version === 1` and every item passes a complete runtime `TourRecord` shape check. Apply saved records by iterating source records and matching slugs, so unknown records cannot be introduced. `buildTourEditorStorage` returns `{ version: 1, records }` and replaces `blob:` image paths with the matching stable source image before serialization.

Validation trims all text fields, requires `title`, `slug`, `region`, `duration`, and `tourType`, and returns field-specific English errors. It preserves booleans and nested fare values.

- [ ] **Step 4: Run the focused tests and verify GREEN**

Run: `node --experimental-strip-types --test test/tour-editor-state.test.ts test/travel-data-mapper.test.ts`

Expected: all tests PASS.

### Task 3: Build The Editor And Replace Details

**Files:**
- Create: `src/components/tour-editor.tsx`
- Modify: `src/components/tours-workspace.tsx`

- [ ] **Step 1: Build the focused editor component**

Create a client component with this boundary:

```ts
type TourEditorProps = {
  tour: TourRecord;
  tourTypeOptions: string[];
  onCancel: () => void;
  onUpdate: (tour: TourRecord) => void;
};
```

Use `Form<TourRecord>` with `initialValues={tour}` and `onFinish={onUpdate}`. Render English-labeled sections for identity, schedule and highlights, prices, descriptions, media/PDF, category toggles, and status. Use responsive `Row`/`Col`, `Input.TextArea` for long content, `InputNumber` only for numeric-free values is unnecessary, `Switch` for toggles, `Select` for type/status, and Ant Design `Upload` controls with `beforeUpload={() => false}` so no network request occurs.

For image selection, create an object URL, set the form `image` value, and render a stable preview. Revoke replaced and unmounted object URLs. For PDF selection, store only `file.name` in `pdfFileName`. Put Back and Cancel controls near the form header and a primary Update button at the bottom.

- [ ] **Step 2: Integrate editor mode in Tour Library**

Remove `selectedSlug`, `selectedTour`, `Descriptions`, row click handlers, and the entire details column. Make the table occupy all 24 columns. Add a final column after Updated:

```tsx
{
  title: "Edit",
  key: "edit",
  width: 88,
  render: (_, record) => (
    <Button
      type="link"
      icon={<EditOutlined />}
      onClick={() => setEditingSlug(record.slug)}
    >
      Edit
    </Button>
  ),
}
```

When `editingSlug` resolves to a record, render `TourEditor` instead of statistics and the table. On Update, validate through `validateTourEditorRecord`, replace the matching in-memory record, persist `buildTourEditorStorage(sourceTours, nextRecords)`, synchronize the existing tour-type storage, show `Tour updated`, and return to the list. On initialization, apply editor storage first and tour-type overrides second.

- [ ] **Step 3: Verify compile and existing tests**

Run: `npm test`

Expected: all tests PASS.

### Task 4: Style And Verify The User Flow

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add scoped editor styles**

Add `.cms-tour-editor` styles for a restrained header, section dividers, responsive field grids, 16:9 image preview with `object-fit: cover`, stable upload rows, multiline description height, and a bottom action row. Reuse the current neutral background, green text/action accent, and gold primary action. Do not add nested cards or layout-authoring fields.

- [ ] **Step 2: Run repository verification**

Run:

```bash
npm test
npm run check:language
npm run lint
npm run build
git diff --check
```

Expected: every command exits 0 with no CJK implementation strings, lint errors, type errors, build failures, or whitespace errors.

- [ ] **Step 3: Start the app and inspect both views**

Run: `npm run dev`

Inspect `/tours` at desktop and narrow viewports. Confirm the details panel is absent, Edit follows Updated, the editor opens, all text fits, image preview is stable, Update changes the list, Cancel discards changes, and no controls overlap.
