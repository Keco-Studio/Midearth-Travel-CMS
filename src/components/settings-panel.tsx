import type { SiteSettings } from "@/types/cms";

type SettingsPanelProps = {
  settings: SiteSettings;
};

export function SettingsPanel({ settings }: SettingsPanelProps) {
  return (
    <section className="content-panel form-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Site basics</p>
          <h3>Global Settings</h3>
        </div>
      </div>
      <label className="field-control">
        <span className="field-label">Site name</span>
        <input defaultValue={settings.siteName} type="text" />
      </label>
      <label className="field-control">
        <span className="field-label">Primary phone</span>
        <input defaultValue={settings.primaryPhone} type="text" />
      </label>
      <label className="field-control">
        <span className="field-label">Email</span>
        <input defaultValue={settings.email} type="email" />
      </label>
      <label className="field-control">
        <span className="field-label">Office address</span>
        <textarea defaultValue={settings.officeAddress} rows={4} />
      </label>
    </section>
  );
}
