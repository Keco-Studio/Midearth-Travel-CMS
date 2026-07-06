import { getAuditActionLabel } from "@/lib/workspace-view-models";
import type { AuditLogEntry } from "@/types/cms";

type AuditLogPanelProps = {
  entries: AuditLogEntry[];
};

export function AuditLogPanel({ entries }: AuditLogPanelProps) {
  return (
    <section className="content-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Recent activity</p>
          <h3>Audit Log</h3>
        </div>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Operator</th>
              <th>Action</th>
              <th>Target</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td>{entry.operator}</td>
                <td>{getAuditActionLabel(entry)}</td>
                <td>{entry.target}</td>
                <td>{entry.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
