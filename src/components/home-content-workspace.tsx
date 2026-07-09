"use client";

import { Col, Row } from "antd";
import { HomeModuleEditor } from "@/components/home-module-editor";
import { HomeModulePicker } from "@/components/home-module-picker";
import type { ContentValue, HomeModuleId, HomeModuleRecord } from "@/types/cms";

type HomeContentWorkspaceProps = {
  modules: HomeModuleRecord[];
  selectedModuleId: HomeModuleId;
  onSelectModule: (moduleId: HomeModuleId) => void;
  onFieldChange: (key: string, value: ContentValue) => void;
};

export function HomeContentWorkspace({
  modules,
  selectedModuleId,
  onSelectModule,
  onFieldChange,
}: HomeContentWorkspaceProps) {
  const activeModule = modules.find((module) => module.id === selectedModuleId);

  if (!activeModule) {
    return null;
  }

  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} lg={8} xl={7}>
        <HomeModulePicker
          modules={modules}
          selectedModuleId={selectedModuleId}
          onSelectModule={onSelectModule}
        />
      </Col>
      <Col xs={24} lg={16} xl={17}>
        <HomeModuleEditor module={activeModule} onChange={onFieldChange} />
      </Col>
    </Row>
  );
}
