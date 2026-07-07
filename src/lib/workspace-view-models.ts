import type { BookingRecord, ContentStatus, MediaAsset, TourRecord } from "../types/cms.ts";

export type TourStatusCounts = Record<ContentStatus, number>;

export type BookingStatusCounts = Record<BookingRecord["status"], number>;

export type MediaUsageState = {
  label: string;
  canDelete: boolean;
};

export function getTourStatusCounts(tours: TourRecord[]): TourStatusCounts {
  return tours.reduce<TourStatusCounts>(
    (counts, tour) => {
      counts[tour.status] += 1;
      return counts;
    },
    {
      published: 0,
      draft: 0,
      unpublished: 0,
    },
  );
}

export function getBookingStatusCounts(bookings: BookingRecord[]): BookingStatusCounts {
  return bookings.reduce<BookingStatusCounts>(
    (counts, booking) => {
      counts[booking.status] += 1;
      return counts;
    },
    {
      new: 0,
      contacted: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
    },
  );
}

export function getMediaUsageState(asset: MediaAsset): MediaUsageState {
  if (asset.usedBy.length === 0) {
    return {
      label: "Not used",
      canDelete: true,
    };
  }

  return {
    label: `Used in ${asset.usedBy.length} ${asset.usedBy.length === 1 ? "place" : "places"}`,
    canDelete: false,
  };
}
