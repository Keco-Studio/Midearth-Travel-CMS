import { getTourStatusCounts } from "@/lib/workspace-view-models";
import type { TourRecord } from "@/types/cms";

type ToursWorkspaceProps = {
  tours: TourRecord[];
};

export function ToursWorkspace({ tours }: ToursWorkspaceProps) {
  const counts = getTourStatusCounts(tours);
  const selectedTour = tours[0];

  return (
    <div className="workspace-grid">
      <section className="content-panel wide">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Tour records</p>
            <h3>Tour Library</h3>
          </div>
          <button className="primary-button" type="button">
            New Tour
          </button>
        </div>
        <div className="metric-row">
          <Metric label="Published" value={counts.published} />
          <Metric label="Drafts" value={counts.draft} />
          <Metric label="Unpublished" value={counts.unpublished} />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug</th>
                <th>Region</th>
                <th>Duration</th>
                <th>Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tours.map((tour) => (
                <tr key={tour.slug}>
                  <td>{tour.title}</td>
                  <td>{tour.slug}</td>
                  <td>{tour.region}</td>
                  <td>{tour.duration}</td>
                  <td>{tour.tourType}</td>
                  <td>
                    <span className={`status-badge ${tour.status}`}>{tour.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedTour ? (
        <aside className="content-panel">
          <p className="eyebrow">Selected tour</p>
          <h3>{selectedTour.title}</h3>
          <div className="detail-list">
            <Detail label="Region" value={selectedTour.region} />
            <Detail label="Duration" value={selectedTour.duration} />
            <Detail label="Tour type" value={selectedTour.tourType} />
            <Detail label="Updated" value={selectedTour.updatedAt} />
          </div>
        </aside>
      ) : null}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
