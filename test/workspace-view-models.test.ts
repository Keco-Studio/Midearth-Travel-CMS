import assert from "node:assert/strict";
import test from "node:test";
import {
  getAuditActionLabel,
  getMediaUsageState,
  getTourStatusCounts,
} from "../src/lib/workspace-view-models.ts";
import type { AuditLogEntry, MediaAsset, TourRecord } from "../src/types/cms.ts";

test("counts tour records by status", () => {
  const tours: TourRecord[] = [
    {
      slug: "published-tour",
      title: "Published Tour",
      region: "Canada",
      duration: "5 days",
      tourType: "Group Tour",
      status: "published",
      updatedAt: "2026-07-06T09:00:00Z",
    },
    {
      slug: "draft-tour",
      title: "Draft Tour",
      region: "Europe",
      duration: "7 days",
      tourType: "Bus Tour",
      status: "draft",
      updatedAt: "2026-07-06T09:00:00Z",
    },
  ];

  assert.deepEqual(getTourStatusCounts(tours), {
    published: 1,
    draft: 1,
    unpublished: 0,
  });
});

test("marks media with published usage as protected", () => {
  const asset: MediaAsset = {
    id: "media_001",
    fileName: "hero.jpg",
    type: "image",
    url: "/hero.jpg",
    sizeLabel: "1 MB",
    usedBy: ["Hero", "Footer"],
    uploadedAt: "2026-07-06T09:00:00Z",
  };

  assert.deepEqual(getMediaUsageState(asset), {
    label: "Used in 2 places",
    canDelete: false,
  });
});

test("formats audit action labels", () => {
  const entry: AuditLogEntry = {
    id: "log_001",
    operator: "Admin",
    action: "save_draft",
    target: "Hero",
    createdAt: "2026-07-06T09:00:00Z",
  };

  assert.equal(getAuditActionLabel(entry), "Saved draft");
});
