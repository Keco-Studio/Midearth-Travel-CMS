# Editable Tour Types Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make each Tour Library Type editable through a single-value Select, allow creation through a plus icon, and persist changes in versioned browser local storage.

**Architecture:** Put type validation, option construction, storage parsing, and record override merging in a pure TypeScript helper. Keep `ToursWorkspace` responsible for interactive state and the browser storage boundary, so a future database adapter can replace local storage without changing the table controls.

**Tech Stack:** TypeScript, React 19, Next.js 16, Ant Design 5, Pro Components, Node.js test runner, CSS.

---

### Task 1: Define And Test Tour Type State Rules

**Files:**
- Create: `test/tour-type-state.test.ts`
- Create: `src/lib/tour-type-state.ts`
- Modify: `src/types/cms.ts:56-65`
- Modify: `src/lib/travel-data-mapper.ts:5-24`

- [ ] **Step 1: Write failing tests for validation, parsing, options, and overrides**

Create tests that import these not-yet-existing exports:

```ts
import assert from "node:assert/strict";
import test from "node:test";
import {
  TOUR_TYPE_STORAGE_KEY,
  applyTourTypeOverrides,
  buildTourTypeStorageState,
  getTourTypeOptions,
  parseTourTypeStorage,
  validateNewTourType,
} from "../src/lib/tour-type-state.ts";
import type { TourRecord } from "../src/types/cms.ts";

const sourceTours: TourRecord[] = [
  {
    slug: "alpha",
    title: "Alpha",
    image: "/alpha.jpg",
    region: "Canada",
    duration: "2 days",
    tourType: "Bus Tour",
    status: "published",
    updatedAt: "2026-07-01T00:00:00Z",
  },
  {
    slug: "beta",
    title: "Beta",
    image: "/beta.jpg",
    region: "Europe",
    duration: "5 days",
    tourType: "Group Tour",
    status: "published",
    updatedAt: "2026-07-01T00:00:00Z",
  },
];

test("uses a versioned Tour Library storage key", () => {
  assert.equal(TOUR_TYPE_STORAGE_KEY, "midearth-cms.tour-library.v1");
});

test("trims and accepts a unique tour type", () => {
  assert.deepEqual(validateNewTourType("  Expedition  ", ["Bus Tour"]), {
    ok: true,
    value: "Expedition",
  });
});

test("rejects empty and case-insensitive duplicate tour types", () => {
  assert.deepEqual(validateNewTourType("   ", ["Bus Tour"]), {
    ok: false,
    reason: "required",
  });
  assert.deepEqual(validateNewTourType("bus tour", ["Bus Tour"]), {
    ok: false,
    reason: "duplicate",
  });
});

test("parses valid versioned stored data", () => {
  assert.deepEqual(
    parseTourTypeStorage(
      JSON.stringify({
        version: 1,
        customTypes: [" Expedition ", "expedition", "Rail Tour"],
        overrides: { alpha: " Expedition ", beta: "" },
      }),
    ),
    {
      version: 1,
      customTypes: ["Expedition", "Rail Tour"],
      overrides: { alpha: "Expedition" },
    },
  );
});

test("ignores malformed and unsupported stored data", () => {
  const emptyState = { version: 1, customTypes: [], overrides: {} };

  assert.deepEqual(parseTourTypeStorage("{"), emptyState);
  assert.deepEqual(
    parseTourTypeStorage(JSON.stringify({ version: 2, customTypes: [], overrides: {} })),
    emptyState,
  );
  assert.deepEqual(
    parseTourTypeStorage(JSON.stringify({ version: 1, customTypes: {}, overrides: [] })),
    emptyState,
  );
});

test("applies only valid overrides for known tour slugs", () => {
  assert.deepEqual(
    applyTourTypeOverrides(sourceTours, {
      alpha: "Expedition",
      unknown: "Rail Tour",
      beta: "   ",
    }).map(({ slug, tourType }) => ({ slug, tourType })),
    [
      { slug: "alpha", tourType: "Expedition" },
      { slug: "beta", tourType: "Group Tour" },
    ],
  );
});

test("builds deduplicated options and minimal persisted overrides", () => {
  const currentTours = applyTourTypeOverrides(sourceTours, { alpha: "Expedition" });

  assert.deepEqual(getTourTypeOptions(currentTours, ["expedition", "Rail Tour"]), [
    "Bus Tour",
    "Group Tour",
    "Sun Destinations",
    "Expedition",
    "Rail Tour",
  ]);
  assert.deepEqual(buildTourTypeStorageState(sourceTours, currentTours, ["Expedition"]), {
    version: 1,
    customTypes: ["Expedition"],
    overrides: { alpha: "Expedition" },
  });
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --experimental-strip-types --test test/tour-type-state.test.ts`

Expected: FAIL because `src/lib/tour-type-state.ts` does not exist.

- [ ] **Step 3: Implement the pure state helper and dynamic type contract**

Create `src/lib/tour-type-state.ts` with:

```ts
import type { TourRecord } from "../types/cms.ts";

export const TOUR_TYPE_STORAGE_KEY = "midearth-cms.tour-library.v1";
export const DEFAULT_TOUR_TYPES = ["Bus Tour", "Group Tour", "Sun Destinations"] as const;

export type TourTypeStorageState = {
  version: 1;
  customTypes: string[];
  overrides: Record<string, string>;
};

export type NewTourTypeValidation =
  | { ok: true; value: string }
  | { ok: false; reason: "required" | "duplicate" };

export function validateNewTourType(value: string, existingTypes: string[]): NewTourTypeValidation;
export function parseTourTypeStorage(raw: string | null): TourTypeStorageState;
export function applyTourTypeOverrides(
  tours: TourRecord[],
  overrides: Record<string, string>,
): TourRecord[];
export function getTourTypeOptions(tours: TourRecord[], customTypes: string[]): string[];
export function buildTourTypeStorageState(
  sourceTours: TourRecord[],
  currentTours: TourRecord[],
  customTypes: string[],
): TourTypeStorageState;
```

Use one internal case-insensitive deduplication function that trims strings and preserves the first capitalization. Parsing must require `version === 1`, an array `customTypes`, and a non-array object `overrides`; otherwise return a new empty state. Applying overrides must iterate the known source records so unknown slugs are ignored. Building storage must include only records whose current type differs from the source type.

Change `TourRecord.tourType` to `string`, remove `normalizeTourType()`, and map `tour.tourType` directly in `mapTravelToursToRecords()`.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run: `node --experimental-strip-types --test test/tour-type-state.test.ts test/travel-data-mapper.test.ts test/workspace-view-models.test.ts`

Expected: all focused tests PASS.

### Task 2: Add Editable Select And Plus-Icon Creation

**Files:**
- Modify: `src/components/tours-workspace.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add local Tour type state and persistence boundary**

Import the helper exports and initialize one state object:

```ts
type TourWorkspaceState = {
  records: TourRecord[];
  customTypes: string[];
};

function createInitialTourWorkspaceState(tours: TourRecord[]): TourWorkspaceState {
  if (typeof window === "undefined") {
    return { records: tours, customTypes: [] };
  }

  try {
    const stored = parseTourTypeStorage(window.localStorage.getItem(TOUR_TYPE_STORAGE_KEY));
    return {
      records: applyTourTypeOverrides(tours, stored.overrides),
      customTypes: stored.customTypes,
    };
  } catch {
    return { records: tours, customTypes: [] };
  }
}
```

Use `tourState.records` for counts, selected-tour lookup, and the table data source. Build Select options with `getTourTypeOptions(tourState.records, tourState.customTypes)`.

Persist after successful edits with:

```ts
function persistTourTypeState(nextState: TourWorkspaceState) {
  try {
    const stored = buildTourTypeStorageState(tours, nextState.records, nextState.customTypes);
    window.localStorage.setItem(TOUR_TYPE_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    message.error("Tour type changes could not be saved");
  }
}
```

- [ ] **Step 2: Replace Type tags with Select controls**

Render a fixed-width Select in the Type column. Stop click propagation, use the deduplicated options, and update the matching record immediately. Use `popupRender` to append a footer containing only a `PlusOutlined` icon button with tooltip and `aria-label` equal to `Add type`.

```tsx
<Select
  className="cms-tour-type-select"
  value={record.tourType}
  options={tourTypeOptions.map((value) => ({ value, label: value }))}
  onClick={(event) => event.stopPropagation()}
  onChange={(value) => handleTourTypeChange(record.slug, value)}
  popupRender={(menu) => (
    <>
      {menu}
      <div className="cms-tour-type-dropdown-footer">
        <Tooltip title="Add type">
          <Button
            type="text"
            icon={<PlusOutlined />}
            aria-label="Add type"
            onClick={() => openAddTypeModal(record.slug)}
          />
        </Tooltip>
      </div>
    </>
  )}
/>
```

- [ ] **Step 3: Add the creation modal and validation messages**

Track the target slug, input value, and validation reason. The modal uses title `Add tour type`, input label/placeholder `Tour type name`, confirm text `Add`, and these errors:

```ts
const tourTypeErrorMessages = {
  required: "Enter a tour type name",
  duplicate: "This tour type already exists",
} as const;
```

On successful validation, append the custom type, assign it to the target record, persist the next state, and close/reset the modal. On cancel, close/reset without changing records.

- [ ] **Step 4: Support neutral custom type tags in the details panel**

Replace the fixed `Record<TourRecord["tourType"], string>` lookup with a function that returns the existing bus/group/sun classes or `cms-tour-type-tag cms-tour-type-tag--custom` for unknown values.

- [ ] **Step 5: Add stable control and custom-tag styling**

Add CSS for a fixed-width Select, a right-aligned dropdown footer, a 32-pixel icon button, an inline validation message, and a neutral custom tag. Keep cards at the existing radius and do not change unrelated global styles.

### Task 3: Verify The Combined Tour Library Change

**Files:**
- Verify all files from Tasks 1 and 2 plus the existing thumbnail changes.

- [ ] **Step 1: Run automated verification**

Run separately:

```bash
npm test
npm run check:language
npx eslint src/components/tours-workspace.tsx src/lib/tour-type-state.ts src/lib/travel-data-mapper.ts src/types/cms.ts test/tour-type-state.test.ts test/travel-data-mapper.test.ts test/workspace-view-models.test.ts
npm run build
```

Expected: 7 test files pass, language check passes, focused lint passes, and the production build completes. Record the known unrelated full-lint failures separately without modifying those files.

- [ ] **Step 2: Run visual and interaction verification**

Start the dev server on an available port and inspect desktop and narrow viewports. Confirm thumbnails remain before Title, Type controls fit without overlap, the plus icon opens the modal, duplicate/empty validation is visible, selection updates the details panel, row selection is not triggered by Select interaction, and refresh restores changes.

- [ ] **Step 3: Review the final diff**

Run `git diff --check` and inspect only the touched files. Confirm no public-site code, layout fields, unrelated components, or non-English implementation strings were introduced.
