"use client";

import { App, Button, Card, Col, Empty, Input, Row, Skeleton, Space, Tag, Tooltip, Typography } from "antd";
import { useEffect, useMemo, useState } from "react";
import { getMediaUsageState } from "@/lib/workspace-view-models";
import { brandGold } from "@/theme/mid-earth-theme";
import type { MediaAsset } from "@/types/cms";

type MediaLibraryProps = {
  assets: MediaAsset[];
};

export function MediaLibrary({ assets }: MediaLibraryProps) {
  const { message, modal } = App.useApp();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 400);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredAssets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return assets;
    }

    return assets.filter((asset) => asset.fileName.toLowerCase().includes(normalizedQuery));
  }, [assets, query]);

  function handleCopyUrl() {
    const selected = assets.find((asset) => asset.id === selectedId);
    if (!selected) {
      message.warning("Select a media item first");
      return;
    }

    message.success("URL copied to clipboard");
  }

  function handleUpload() {
    message.success("Upload started");
  }

  function handleDelete(asset: MediaAsset) {
    const usage = getMediaUsageState(asset);
    if (!usage.canDelete) {
      return;
    }

    modal.confirm({
      title: "Delete media asset?",
      content: `This will permanently remove ${asset.fileName}.`,
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: () => message.success("Media deleted"),
    });
  }

  if (loading) {
    return (
      <Row gutter={[16, 16]}>
        {Array.from({ length: 6 }).map((_, index) => (
          <Col key={index} xs={24} sm={12} lg={8} xxl={6}>
            <Card>
              <Skeleton.Image active style={{ width: "100%", height: 180 }} />
              <Skeleton active paragraph={{ rows: 2 }} style={{ marginTop: 16 }} />
            </Card>
          </Col>
        ))}
      </Row>
    );
  }

  if (filteredAssets.length === 0) {
    return (
      <Space direction="vertical" size={24} style={{ width: "100%" }}>
        <Toolbar
          onCopy={handleCopyUrl}
          onQueryChange={setQuery}
          onUpload={handleUpload}
          query={query}
        />
        <Empty description="No media assets yet">
          <Button type="primary" onClick={handleUpload}>
            Upload Image
          </Button>
        </Empty>
      </Space>
    );
  }

  return (
    <Space direction="vertical" size={24} style={{ width: "100%" }}>
      <Toolbar
        onCopy={handleCopyUrl}
        onQueryChange={setQuery}
        onUpload={handleUpload}
        query={query}
      />

      <Row gutter={[16, 16]}>
        {filteredAssets.map((asset) => {
          const usage = getMediaUsageState(asset);
          const isSelected = selectedId === asset.id;

          return (
            <Col key={asset.id} xs={24} sm={12} lg={8} xxl={6}>
              <Card
                hoverable
                onClick={() => setSelectedId(asset.id)}
                style={{
                  borderColor: isSelected ? brandGold : undefined,
                }}
                cover={<MediaPreview asset={asset} />}
              >
                <Space direction="vertical" size={8} style={{ width: "100%" }}>
                  <Typography.Text ellipsis strong>
                    {asset.fileName}
                  </Typography.Text>
                  <Typography.Text type="secondary">{asset.sizeLabel}</Typography.Text>
                  <Typography.Text type="secondary">{usage.label}</Typography.Text>
                  <Space wrap>
                    {asset.usedBy.map((target) => (
                      <Tag
                        key={target}
                        style={{
                          background: "rgba(47,111,94,0.1)",
                          borderColor: "rgba(47,111,94,0.2)",
                          color: "#2f6f5e",
                        }}
                      >
                        {target}
                      </Tag>
                    ))}
                  </Space>
                  <Tooltip
                    title={
                      usage.canDelete
                        ? undefined
                        : `Used by ${asset.usedBy.join(", ")} — cannot delete`
                    }
                  >
                    <Button
                      danger
                      disabled={!usage.canDelete}
                      type="text"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleDelete(asset);
                      }}
                    >
                      Delete
                    </Button>
                  </Tooltip>
                </Space>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Space>
  );
}

function Toolbar({
  query,
  onQueryChange,
  onCopy,
  onUpload,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onCopy: () => void;
  onUpload: () => void;
}) {
  return (
    <Space wrap style={{ width: "100%", justifyContent: "space-between" }}>
      <Input.Search
        allowClear
        placeholder="Search by file name"
        style={{ maxWidth: 320 }}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <Space wrap>
        <Button onClick={onCopy}>Copy Selected URL</Button>
        <Button type="primary" onClick={onUpload}>
          Upload Image
        </Button>
      </Space>
    </Space>
  );
}

function MediaPreview({ asset }: { asset: MediaAsset }) {
  if (asset.type === "qr" || isContainPreviewAsset(asset)) {
    return (
      <div
        className="cms-media-preview-contain"
        style={{
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#f9f6ef",
          minHeight: 180,
        }}
      >
        <img
          alt={asset.fileName}
          src={asset.url}
          style={{
            width: 120,
            height: 120,
            objectFit: "contain",
            background: asset.type === "qr" ? "#fff" : "transparent",
          }}
        />
      </div>
    );
  }

  return (
    <div style={{ aspectRatio: "4 / 3", overflow: "hidden", background: "#f9f6ef" }}>
      <img
        alt={asset.fileName}
        src={asset.url}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    </div>
  );
}

function isContainPreviewAsset(asset: MediaAsset): boolean {
  const normalizedName = asset.fileName.toLowerCase();
  return normalizedName.includes("logo") || normalizedName.endsWith(".svg");
}
