"use client";

import { Badge, Tag } from "antd";
import type { ContentStatus } from "@/types/cms";

export type StatusTagVariant = "tag" | "badge";

export type StatusTagProps = {
  status: ContentStatus;
  variant?: StatusTagVariant;
};

const statusLabels: Record<ContentStatus, string> = {
  published: "Published",
  draft: "Draft",
  unpublished: "Unpublished",
};

const statusColors: Record<ContentStatus, "success" | "warning" | "default"> = {
  published: "success",
  draft: "warning",
  unpublished: "default",
};

const badgeStatus: Record<ContentStatus, "success" | "warning" | "default"> = {
  published: "success",
  draft: "warning",
  unpublished: "default",
};

export function StatusTag({ status, variant = "tag" }: StatusTagProps) {
  if (variant === "badge") {
    return <Badge status={badgeStatus[status]} />;
  }

  return <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>;
}
