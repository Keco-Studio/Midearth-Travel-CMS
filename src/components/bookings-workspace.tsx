"use client";

import { ProDescriptions, ProTable } from "@ant-design/pro-components";
import type { ProColumns } from "@ant-design/pro-components";
import { App, Button, Card, Col, Empty, Row, Space, Statistic, Tag, Tooltip, Typography } from "antd";
import { useCallback, useMemo, useState } from "react";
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

  const markContactedDisabledReason = getMarkContactedDisabledReason(selectedBooking);

  const handleSelectBooking = useCallback((bookingId: string) => {
    setSelectedId(bookingId);
  }, []);

  const columns: ProColumns<BookingRecord>[] = useMemo(
    () => [
      {
        title: "Reference",
        dataIndex: "reference",
        render: (_, record) => (
          <span className="cms-table-title-link">{record.reference}</span>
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
        render: (_, record) => (
          <Tag className="cms-booking-source-tag">{sourceLabels[record.source]}</Tag>
        ),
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
    ],
    [],
  );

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
              <Tooltip
                key="mark-contacted-tooltip"
                title={markContactedDisabledReason ?? "Mark this booking as contacted"}
              >
                <span className="cms-disabled-action-wrap">
                  <Button
                    key="mark-contacted"
                    type="primary"
                    className="cms-primary-action"
                    disabled={markContactedDisabledReason !== null}
                    onClick={() => message.success("Booking marked as contacted")}
                  >
                    Mark contacted
                  </Button>
                </span>
              </Tooltip>,
            ]}
            onRow={(record) => ({
              onClick: () => handleSelectBooking(record.id),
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
          <BookingDetailsPanel booking={selectedBooking} />
        </Col>
      </Row>
    </Space>
  );
}

function BookingDetailsPanel({ booking }: { booking: BookingRecord | null }) {
  if (!booking) {
    return (
      <Card>
        <Empty description="Select a booking to see details" />
      </Card>
    );
  }

  return (
    <Card title="Booking details">
      <ProDescriptions
        key={booking.id}
        column={1}
        dataSource={booking}
        columns={[
          { title: "Reference", dataIndex: "reference" },
          {
            title: "Status",
            dataIndex: "status",
            render: () => (
              <Tag bordered className={statusTagClassNames[booking.status]}>
                {statusLabels[booking.status]}
              </Tag>
            ),
          },
          {
            title: "Source",
            dataIndex: "source",
            render: () => sourceLabels[booking.source],
          },
          { title: "Customer", dataIndex: "customerName" },
          {
            title: "Email",
            dataIndex: "customerEmail",
            render: () => booking.customerEmail ?? "—",
          },
          {
            title: "Phone",
            dataIndex: "customerPhone",
            render: () => booking.customerPhone ?? "—",
          },
          {
            title: "Tour",
            dataIndex: "tourTitle",
            render: () => booking.tourTitle ?? "General inquiry",
          },
          {
            title: "Tour code",
            dataIndex: "tourCode",
            render: () => booking.tourCode ?? "—",
          },
          {
            title: "Departure",
            dataIndex: "departureDate",
            render: () =>
              booking.departureDate ? formatDateOnly(booking.departureDate) : "—",
          },
          {
            title: "Party size",
            dataIndex: "partySize",
            render: () => booking.partySize ?? "—",
          },
          {
            title: "Notes",
            dataIndex: "notes",
            render: () => booking.notes ?? "—",
          },
          {
            title: "Created",
            dataIndex: "createdAt",
            render: () => formatDate(booking.createdAt),
          },
          {
            title: "Updated",
            dataIndex: "updatedAt",
            render: () => formatDate(booking.updatedAt),
          },
        ]}
      />
    </Card>
  );
}

function getMarkContactedDisabledReason(booking: BookingRecord | null): string | null {
  if (!booking) {
    return "Select a booking from the list first";
  }

  if (booking.status !== "new") {
    return "Only new bookings can be marked as contacted";
  }

  return null;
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
