import assert from "node:assert/strict";
import test from "node:test";
import {
  getBookingStatusCounts,
  getMediaUsageState,
  getTourStatusCounts,
} from "../src/lib/workspace-view-models.ts";
import type { BookingRecord, MediaAsset, TourRecord } from "../src/types/cms.ts";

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

test("counts booking records by status", () => {
  const bookings: BookingRecord[] = [
    {
      id: "bk_001",
      reference: "BK-1",
      status: "new",
      source: "phone",
      customerName: "A",
      createdAt: "2026-07-07T00:00:00Z",
      updatedAt: "2026-07-07T00:00:00Z",
    },
    {
      id: "bk_002",
      reference: "BK-2",
      status: "confirmed",
      source: "tour_email",
      customerName: "B",
      createdAt: "2026-07-07T00:00:00Z",
      updatedAt: "2026-07-07T00:00:00Z",
    },
    {
      id: "bk_003",
      reference: "BK-3",
      status: "new",
      source: "quote_request",
      customerName: "C",
      createdAt: "2026-07-07T00:00:00Z",
      updatedAt: "2026-07-07T00:00:00Z",
    },
  ];

  assert.deepEqual(getBookingStatusCounts(bookings), {
    new: 2,
    contacted: 0,
    confirmed: 1,
    cancelled: 0,
    completed: 0,
  });
});
