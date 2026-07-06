import type { AuditLogEntry, ContentStatus, MediaAsset, TourRecord } from "../types/cms.ts";

export type TourStatusCounts = Record<ContentStatus, number>;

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

export function getAuditActionLabel(entry: Pick<AuditLogEntry, "action">): string {
  const labels: Record<AuditLogEntry["action"], string> = {
    save_draft: "Saved draft",
    publish: "Published",
    rollback: "Rolled back",
    upload: "Uploaded media",
  };

  return labels[entry.action];
}
