import { getMediaUsageState } from "@/lib/workspace-view-models";
import type { MediaAsset } from "@/types/cms";

type MediaLibraryProps = {
  assets: MediaAsset[];
};

export function MediaLibrary({ assets }: MediaLibraryProps) {
  return (
    <section className="content-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Images and QR codes</p>
          <h3>Media Library</h3>
        </div>
        <button className="primary-button" type="button">
          Upload Image
        </button>
      </div>
      <div className="filter-row">
        <input aria-label="Search media" placeholder="Search by file name" type="search" />
        <button className="secondary-button" type="button">
          Copy Selected URL
        </button>
      </div>
      <div className="media-grid">
        {assets.map((asset) => {
          const usage = getMediaUsageState(asset);

          return (
            <article className="media-card" key={asset.id}>
              <div className="media-preview">{asset.type === "qr" ? "QR" : "IMG"}</div>
              <div className="media-body">
                <strong>{asset.fileName}</strong>
                <span>{asset.sizeLabel}</span>
                <span>{usage.label}</span>
                <div className="chip-row">
                  {asset.usedBy.map((usageTarget) => (
                    <span className="chip" key={usageTarget}>
                      {usageTarget}
                    </span>
                  ))}
                </div>
                <button className="ghost-button compact" disabled={!usage.canDelete} type="button">
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
