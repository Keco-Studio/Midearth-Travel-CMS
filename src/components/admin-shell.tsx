"use client";

import { useMemo, useState } from "react";
import { AuditLogPanel } from "@/components/audit-log-panel";
import { HomeModuleEditor } from "@/components/home-module-editor";
import { MediaLibrary } from "@/components/media-library";
import { SettingsPanel } from "@/components/settings-panel";
import { ToursWorkspace } from "@/components/tours-workspace";
import { auditLogSeeds, mediaSeeds, settingsSeed, tourSeeds } from "@/data/cms-seed";
import {
  createInitialAdminState,
  getActiveModule,
  getWorkspaceTitle,
  saveDraft,
  selectHomeModule,
  toggleWorkspaceExpansion,
  updateActiveModuleField,
  type Workspace,
} from "@/lib/admin-state";
import { getSidebarNavigation } from "@/lib/sidebar-navigation";
import type { ContentStatus, HomeModuleId } from "@/types/cms";

export function AdminShell() {
  const [state, setState] = useState(createInitialAdminState);
  const activeModule = getActiveModule(state);
  const title = getWorkspaceTitle(state);
  const statusLabel = formatStatus(activeModule.status);
  const selectedModuleName = useMemo(() => activeModule.name, [activeModule.name]);
  const sidebarNavigation = useMemo(
    () => getSidebarNavigation(state.expandedWorkspace),
    [state.expandedWorkspace],
  );

  function handleWorkspaceSelect(workspace: Workspace) {
    setState((current) => toggleWorkspaceExpansion(current, workspace));
  }

  function handleModuleSelect(moduleId: HomeModuleId) {
    setState((current) => selectHomeModule(current, moduleId));
  }

  function handleSaveDraft() {
    setState((current) => saveDraft(current));
  }

  function handleModuleFieldChange(key: string, value: (typeof activeModule.data)[string]) {
    setState((current) => updateActiveModuleField(current, key, value));
  }

  return (
    <div className="admin-shell">
      <aside className="sidebar" aria-label="Admin navigation">
        <div className="brand-block">
          <span className="brand-mark">MT</span>
          <div>
            <p className="brand-kicker">MidEarth Travel</p>
            <h1>Midearth CMS</h1>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Workspaces">
          {sidebarNavigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-group-label">{group.label}</div>
              {group.items.map((item) => (
                <div className="nav-tree-item" key={item.id}>
                  <button
                    className={item.id === state.workspace ? "nav-item active" : "nav-item"}
                    aria-expanded={item.id === "home" ? state.expandedWorkspace === "home" : undefined}
                    onClick={() => handleWorkspaceSelect(item.id)}
                    type="button"
                  >
                    <span className="nav-item-title">
                      <span>{item.label}</span>
                      {item.id === "home" ? (
                        <span aria-hidden="true" className="nav-disclosure">
                          {state.expandedWorkspace === "home" ? "Close" : "Open"}
                        </span>
                      ) : null}
                    </span>
                    <small>{item.eyebrow}</small>
                  </button>

                  {item.children.length > 0 ? (
                    <div className="module-list" aria-label="Homepage modules">
                      {item.children.map((child, childIndex) => {
                        const homeModule = state.homeModules.find((entry) => entry.id === child.id);

                        if (!homeModule) {
                          return null;
                        }

                        return (
                          <button
                            className={
                              homeModule.id === state.selectedHomeModuleId
                                ? "module-item active"
                                : "module-item"
                            }
                            key={child.id}
                            onClick={() => handleModuleSelect(child.id)}
                            type="button"
                          >
                            <span className="module-index">{childIndex + 1}</span>
                            <span className="module-copy">
                              <strong>{child.label}</strong>
                              <small>{formatStatus(homeModule.status)}</small>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="breadcrumb">
              {title} / {state.workspace === "home" ? selectedModuleName : "Workspace"}
            </p>
            <h2>{state.workspace === "home" ? selectedModuleName : title}</h2>
          </div>
          {state.workspace === "home" ? (
            <div className="actions">
              {state.hasUnsavedChanges ? <span className="status-badge draft">Unsaved</span> : null}
              <span className={`status-badge ${activeModule.status}`}>{statusLabel}</span>
              <button className="ghost-button" type="button">
                Preview Draft
              </button>
              <button className="secondary-button" onClick={handleSaveDraft} type="button">
                Save Draft
              </button>
              <button
                className="primary-button"
                disabled={activeModule.status !== "draft"}
                type="button"
              >
                Publish
              </button>
            </div>
          ) : (
            <div className="actions">
              <span className="status-badge published">Workspace</span>
            </div>
          )}
        </header>

        <main className="workspace-content">
          {renderWorkspace(state.workspace, activeModule, handleModuleFieldChange)}
        </main>
      </section>
    </div>
  );
}

function formatStatus(status: ContentStatus): string {
  const labels: Record<ContentStatus, string> = {
    published: "Published",
    draft: "Draft",
    unpublished: "Unpublished",
  };

  return labels[status];
}

function getWorkspaceDescription(workspace: Workspace): string {
  const descriptions: Record<Workspace, string> = {
    home: "Edit fixed homepage modules without changing layout.",
    tours: "Manage tour records used by listing, detail, and featured tour slots.",
    media: "Upload, search, and select images or QR codes.",
    settings: "Manage site name, contact details, and global content.",
    audit: "Review recent saves, publishes, uploads, and rollbacks.",
  };

  return descriptions[workspace];
}

function renderWorkspace(
  workspace: Workspace,
  activeModule: ReturnType<typeof getActiveModule>,
  onModuleFieldChange: (key: string, value: (typeof activeModule.data)[string]) => void,
) {
  if (workspace === "home") {
    return <HomeModuleEditor module={activeModule} onChange={onModuleFieldChange} />;
  }

  if (workspace === "tours") {
    return <ToursWorkspace tours={tourSeeds} />;
  }

  if (workspace === "media") {
    return <MediaLibrary assets={mediaSeeds} />;
  }

  if (workspace === "settings") {
    return <SettingsPanel settings={settingsSeed} />;
  }

  if (workspace === "audit") {
    return <AuditLogPanel entries={auditLogSeeds} />;
  }

  return (
    <section className="intro-panel">
      <p className="eyebrow">Workspace</p>
      <h3>Workspace</h3>
      <p>{getWorkspaceDescription(workspace)}</p>
    </section>
  );
}
