"use client";

import { ProTable } from "@ant-design/pro-components";
import type { ProColumns } from "@ant-design/pro-components";
import { Avatar, Empty, Space, Tag, Typography } from "antd";
import type { AuditLogEntry } from "@/types/cms";

type AuditLogPanelProps = {
  entries: AuditLogEntry[];
};

const actionColors: Record<AuditLogEntry["action"], string> = {
  save_draft: "default",
  publish: "success",
  rollback: "warning",
  upload: "processing",
};

const actionLabels: Record<AuditLogEntry["action"], string> = {
  save_draft: "Save draft",
  publish: "Publish",
  rollback: "Rollback",
  upload: "Upload",
};

export function AuditLogPanel({ entries }: AuditLogPanelProps) {
  const sortedEntries = [...entries].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );

  const columns: ProColumns<AuditLogEntry>[] = [
    {
      title: "Time",
      dataIndex: "createdAt",
      render: (_, record) => formatDate(record.createdAt),
    },
    {
      title: "Operator",
      dataIndex: "operator",
      render: (_, record) => (
        <Space>
          <Avatar size="small">{record.operator.slice(0, 1).toUpperCase()}</Avatar>
          <Typography.Text>{record.operator}</Typography.Text>
        </Space>
      ),
    },
    {
      title: "Action",
      dataIndex: "action",
      render: (_, record) => (
        <Tag color={actionColors[record.action]}>{actionLabels[record.action]}</Tag>
      ),
    },
    {
      title: "Target",
      dataIndex: "target",
    },
  ];

  return (
    <ProTable<AuditLogEntry>
      columns={columns}
      dataSource={sortedEntries}
      rowKey="id"
      search={false}
      options={false}
      pagination={false}
      scroll={{ x: 720 }}
      locale={{
        emptyText: <Empty description="No audit entries yet" />,
      }}
    />
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
