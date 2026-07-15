# Tour Library Thumbnails Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display each tour's primary image in a fixed thumbnail column immediately before Title in Tour Library.

**Architecture:** Extend the existing `TourRecord` data contract so the travel-data mapper carries each source tour's primary image path into the CMS seed data. Render that path through Ant Design's image component in a fixed-size table column with a local fallback, while preserving the existing table and selection behavior.

**Tech Stack:** TypeScript, React 19, Next.js 16, Ant Design 5, Pro Components, Node.js test runner, CSS.

---

### Task 1: Carry Tour Images Into CMS Records

**Files:**
- Create: `test/travel-data-mapper.test.ts`
- Modify: `src/types/cms.ts:56-64`
- Modify: `src/lib/travel-data-mapper.ts:15-24`
- Modify: `test/workspace-view-models.test.ts:13-36`

- [ ] **Step 1: Write the failing mapper test**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { tours } from "../src/data/travel-site/tours.ts";
import { mapTravelToursToRecords } from "../src/lib/travel-data-mapper.ts";

test("maps each tour primary image into its CMS record", () => {
  const records = mapTravelToursToRecords();

  assert.equal(records.length, tours.length);
  assert.deepEqual(
    records.map(({ slug, image }) => ({ slug, image })),
    tours.map(({ slug, image }) => ({ slug, image })),
  );
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --experimental-strip-types --test test/travel-data-mapper.test.ts`

Expected: FAIL because mapped records do not yet contain `image`.

- [ ] **Step 3: Add the image field and mapping**

Add the required field to `TourRecord`:

```ts
export type TourRecord = {
  slug: string;
  title: string;
  image: string;
  region: string;
  duration: string;
  tourType: "Bus Tour" | "Group Tour" | "Sun Destinations";
  status: ContentStatus;
  updatedAt: string;
};
```

Map the source value in `mapTravelToursToRecords()`:

```ts
return tours.map((tour) => ({
  slug: tour.slug,
  title: tour.pageTitle ?? tour.title,
  image: tour.image,
  region: tour.region,
  duration: tour.duration,
  tourType: normalizeTourType(tour.tourType),
  status: "published" as const,
  updatedAt: uploadedAt,
}));
```

Add representative image paths to the two `TourRecord` fixtures in `test/workspace-view-models.test.ts` so they satisfy the extended contract.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `node --experimental-strip-types --test test/travel-data-mapper.test.ts test/workspace-view-models.test.ts`

Expected: all focused tests PASS.

### Task 2: Render the Thumbnail Column

**Files:**
- Modify: `src/components/tours-workspace.tsx:5-77`
- Modify: `src/app/globals.css:311-318`

- [ ] **Step 1: Add the Image column before Title**

Import Ant Design `Image` and prepend this column to `columns`:

```tsx
{
  title: "Image",
  dataIndex: "image",
  width: 104,
  render: (_, record) => (
    <Image
      className="cms-tour-thumbnail"
      src={record.image || "/file.svg"}
      fallback="/file.svg"
      alt={`${record.title} thumbnail`}
      preview={false}
      width={88}
      height={50}
    />
  ),
},
```

- [ ] **Step 2: Add scoped, stable thumbnail styling**

```css
.cms-tour-thumbnail {
  display: block;
  object-fit: cover;
  border: 1px solid #e4ded1;
  border-radius: 4px;
  background: #f4f1ea;
}
```

- [ ] **Step 3: Run static verification**

Run: `npm test && npm run check:language && npm run lint && npm run build`

Expected: all commands exit successfully with no test, language, lint, type, or build errors.

- [ ] **Step 4: Inspect the page at desktop and narrow viewports**

Run: `npm run dev`

Open Tour Library at desktop and narrow viewport widths. Confirm the Image column precedes Title, images are 88 by 50 pixels without distortion, the fallback is stable, horizontal scrolling handles narrow widths, and the existing row/title selection behavior remains unchanged.

- [ ] **Step 5: Review the final diff**

Run: `git diff --check && git diff -- src/types/cms.ts src/lib/travel-data-mapper.ts test/travel-data-mapper.test.ts test/workspace-view-models.test.ts src/components/tours-workspace.tsx src/app/globals.css`

Expected: no whitespace errors and only the approved data, thumbnail, test, and style changes appear alongside the preserved pre-existing component edits.
