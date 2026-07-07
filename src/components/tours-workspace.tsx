"use client";

import { ProDescriptions, ProTable } from "@ant-design/pro-components";
import type { ProColumns } from "@ant-design/pro-components";
import { App, Button, Card, Col, Empty, Row, Space, Statistic, Tag, Typography } from "antd";
import { useMemo, useState } from "react";
import { StatusTag } from "@/components/status-tag";
import { getTourStatusCounts } from "@/lib/workspace-view-models";
import type { ContentStatus, TourRecord } from "@/types/cms";

type ToursWorkspaceProps = {
  tours: TourRecord[];
};

const tourTypeTagClassNames: Record<TourRecord["tourType"], string> = {
  "Bus Tour": "cms-tour-type-tag cms-tour-type-tag--bus",
  "Group Tour": "cms-tour-type-tag cms-tour-type-tag--group",
  "Sun Destinations": "cms-tour-type-tag cms-tour-type-tag--sun",
};

export function ToursWorkspace({ tours }: ToursWorkspaceProps) {
  const { message } = App.useApp();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [loading] = useState(false);
  const counts = getTourStatusCounts(tours);

  const selectedTour = useMemo(
    () => tours.find((tour) => tour.slug === selectedSlug) ?? null,
    [selectedSlug, tours],
  );

  const columns: ProColumns<TourRecord>[] = [
    {
      title: "Title",
      dataIndex: "title",
      render: (_, record) => (
        <Typography.Link
          className="cms-table-title-link"
          onClick={() => setSelectedSlug(record.slug)}
        >
          {record.title}
        </Typography.Link>
      ),
    },
    {
      title: "Slug",
      dataIndex: "slug",
      render: (_, record) => <Typography.Text code>{record.slug}</Typography.Text>,
    },
    {
      title: "Region",
      dataIndex: "region",
    },
    {
      title: "Duration",
      dataIndex: "duration",
    },
    {
      title: "Type",
      dataIndex: "tourType",
      render: (_, record) => (
        <Tag bordered className={tourTypeTagClassNames[record.tourType]}>
          {record.tourType}
        </Tag>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (_, record) => <StatusTag status={record.status} />,
    },
    {
      title: "Updated",
      dataIndex: "updatedAt",
      render: (_, record) => formatDate(record.updatedAt),
    },
  ];

  return (
    <Space direction="vertical" size={24} style={{ width: "100%" }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Published" value={counts.published} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Drafts" value={counts.draft} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Unpublished" value={counts.unpublished} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} xl={16}>
          <ProTable<TourRecord>
            columns={columns}
            dataSource={tours}
            loading={loading}
            rowKey="slug"
            search={false}
            options={{ density: true, setting: true, reload: false }}
            pagination={false}
            scroll={{ x: 720 }}
            toolBarRender={() => [
              <Button
                key="new-tour"
                type="primary"
                className="cms-primary-action"
                onClick={() => message.success("New tour form opened")}
              >
                New Tour
              </Button>,
            ]}
            onRow={(record) => ({
              onClick: () => setSelectedSlug(record.slug),
              style: {
                cursor: "pointer",
                background: record.slug === selectedSlug ? "#fbf9f4" : undefined,
              },
            })}
            locale={{
              emptyText: (
                <Empty description="No tours yet">
                  <Button
                    type="primary"
                    className="cms-primary-action"
                    onClick={() => message.success("New tour form opened")}
                  >
                    New Tour
                  </Button>
                </Empty>
              ),
            }}
          />
        </Col>

        <Col xs={24} xl={8}>
          {selectedTour ? (
            <Card title="Tour details">
              <ProDescriptions
                column={1}
                dataSource={selectedTour}
                columns={[
                  { title: "Code", dataIndex: "slug", render: () => selectedTour.slug },
                  { title: "Region", dataIndex: "region" },
                  { title: "Duration", dataIndex: "duration" },
                  { title: "Tour type", dataIndex: "tourType", render: () => (
                    <Tag bordered className={tourTypeTagClassNames[selectedTour.tourType]}>
                      {selectedTour.tourType}
                    </Tag>
                  ) },
                  {
                    title: "Status",
                    dataIndex: "status",
                    render: (_, record) => <StatusTag status={record.status as ContentStatus} />,
                  },
                  {
                    title: "Updated",
                    dataIndex: "updatedAt",
                    render: () => formatDate(selectedTour.updatedAt),
                  },
                ]}
              />
            </Card>
          ) : (
            <Card>
              <Empty description="Select a tour to see details" />
            </Card>
          )}
        </Col>
      </Row>
    </Space>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
