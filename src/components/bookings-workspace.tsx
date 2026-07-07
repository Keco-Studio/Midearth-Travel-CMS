"use client";

import { ProDescriptions, ProTable } from "@ant-design/pro-components";
import type { ProColumns } from "@ant-design/pro-components";
import { App, Button, Card, Col, Empty, Row, Space, Statistic, Tag, Typography } from "antd";
import { useMemo, useState } from "react";
import { getBookingStatusCounts } from "@/lib/workspace-view-models";
import type { BookingRecord, BookingSource, BookingStatus } from "@/types/cms";

type BookingsWorkspaceProps = {
  bookings: BookingRecord[];
};

const sourceLabels: Record<BookingSource, string> = {
  tour_email: "Tour email",
  phone: "Phone",
  quote_request: "Quote request",
  manual: "Manual",
};

const statusLabels: Record<BookingStatus, string> = {
  new: "New",
  contacted: "Contacted",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
};

const statusTagClassNames: Record<BookingStatus, string> = {
  new: "cms-booking-tag cms-booking-tag--new",
  contacted: "cms-booking-tag cms-booking-tag--contacted",
  confirmed: "cms-booking-tag cms-booking-tag--confirmed",
  cancelled: "cms-booking-tag cms-booking-tag--cancelled",
  completed: "cms-booking-tag cms-booking-tag--completed",
};

export function BookingsWorkspace({ bookings }: BookingsWorkspaceProps) {
  const { message } = App.useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading] = useState(false);
  const counts = getBookingStatusCounts(bookings);

  const selectedBooking = useMemo(
    () => bookings.find((booking) => booking.id === selectedId) ?? null,
    [bookings, selectedId],
  );

  const columns: ProColumns<BookingRecord>[] = [
    {
      title: "Reference",
      dataIndex: "reference",
      render: (_, record) => (
        <Typography.Link onClick={() => setSelectedId(record.id)}>
          {record.reference}
        </Typography.Link>
      ),
    },
    {
      title: "Customer",
      dataIndex: "customerName",
    },
    {
      title: "Tour",
      dataIndex: "tourTitle",
      render: (_, record) => record.tourTitle ?? "General inquiry",
    },
    {
      title: "Source",
      dataIndex: "source",
      render: (_, record) => <Tag className="cms-booking-source-tag">{sourceLabels[record.source]}</Tag>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (_, record) => (
        <Tag bordered className={statusTagClassNames[record.status]}>
          {statusLabels[record.status]}
        </Tag>
      ),
    },
    {
      title: "Created",
      dataIndex: "createdAt",
      render: (_, record) => formatDate(record.createdAt),
    },
  ];

  return (
    <Space direction="vertical" size={24} style={{ width: "100%" }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="New" value={counts.new} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Contacted" value={counts.contacted} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Confirmed" value={counts.confirmed} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Completed" value={counts.completed} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} xl={16}>
          <ProTable<BookingRecord>
            columns={columns}
            dataSource={bookings}
            loading={loading}
            rowKey="id"
            search={false}
            options={{ density: true, setting: true, reload: false }}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            scroll={{ x: 860 }}
            toolBarRender={() => [
              <Button
                key="export"
                onClick={() => message.info("Export will be available when API is connected")}
              >
                Export
              </Button>,
              <Button
                key="mark-contacted"
                type="primary"
                className="cms-booking-primary-action"
                disabled={!selectedBooking || selectedBooking.status !== "new"}
                onClick={() => message.success("Booking marked as contacted")}
              >
                Mark contacted
              </Button>,
            ]}
            onRow={(record) => ({
              onClick: () => setSelectedId(record.id),
              style: {
                cursor: "pointer",
                background: record.id === selectedId ? "#fbf9f4" : undefined,
              },
            })}
            locale={{
              emptyText: (
                <Empty description="No booking requests yet">
                  <Typography.Text type="secondary">
                    Requests from tour emails, phone calls, and quote forms will appear here.
                  </Typography.Text>
                </Empty>
              ),
            }}
          />
        </Col>

        <Col xs={24} xl={8}>
          {selectedBooking ? (
            <Card title="Booking details">
              <ProDescriptions
                column={1}
                dataSource={selectedBooking}
                columns={[
                  { title: "Reference", dataIndex: "reference" },
                  {
                    title: "Status",
                    dataIndex: "status",
                    render: () => (
                      <Tag bordered className={statusTagClassNames[selectedBooking.status]}>
                        {statusLabels[selectedBooking.status]}
                      </Tag>
                    ),
                  },
                  {
                    title: "Source",
                    dataIndex: "source",
                    render: () => sourceLabels[selectedBooking.source],
                  },
                  { title: "Customer", dataIndex: "customerName" },
                  {
                    title: "Email",
                    dataIndex: "customerEmail",
                    render: () => selectedBooking.customerEmail ?? "—",
                  },
                  {
                    title: "Phone",
                    dataIndex: "customerPhone",
                    render: () => selectedBooking.customerPhone ?? "—",
                  },
                  {
                    title: "Tour",
                    dataIndex: "tourTitle",
                    render: () => selectedBooking.tourTitle ?? "General inquiry",
                  },
                  {
                    title: "Tour code",
                    dataIndex: "tourCode",
                    render: () => selectedBooking.tourCode ?? "—",
                  },
                  {
                    title: "Departure",
                    dataIndex: "departureDate",
                    render: () =>
                      selectedBooking.departureDate
                        ? formatDateOnly(selectedBooking.departureDate)
                        : "—",
                  },
                  {
                    title: "Party size",
                    dataIndex: "partySize",
                    render: () => selectedBooking.partySize ?? "—",
                  },
                  {
                    title: "Notes",
                    dataIndex: "notes",
                    render: () => selectedBooking.notes ?? "—",
                  },
                  {
                    title: "Created",
                    dataIndex: "createdAt",
                    render: () => formatDate(selectedBooking.createdAt),
                  },
                  {
                    title: "Updated",
                    dataIndex: "updatedAt",
                    render: () => formatDate(selectedBooking.updatedAt),
                  },
                ]}
              />
            </Card>
          ) : (
            <Card>
              <Empty description="Select a booking to see details" />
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

function formatDateOnly(value: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
  }).format(new Date(value));
}
