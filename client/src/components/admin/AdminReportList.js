import React from "react";
import { RecycleIcon } from "../Icons";

function AdminReportList({ reports, onUpdateStatus, onDeleteReport }) {
  if (reports.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon" aria-hidden="true">
          <RecycleIcon size={28} />
        </span>
        <h3>No reports to display</h3>
        <p>Reports matching your filter will appear here.</p>
      </div>
    );
  }

  return (
    <div className="report-list">
      {reports.map((report) => {
        const reporterName =
          report.reportedBy?.name || report.name || "Unknown";
        const reporterEmail =
          report.reportedBy?.email || report.email || "No email";

        return (
          <article className="report-card" key={report._id}>
            <div className="report-card-header">
              <div className="report-card-heading">
                <span className="report-card-icon" aria-hidden="true">
                  <RecycleIcon size={19} />
                </span>
                <div>
                  <h3>Waste Report</h3>
                  <span className="report-card-subtitle">{reporterName}</span>
                </div>
              </div>
              <span
                className={`status-pill status-${String(report.status)
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                {report.status}
              </span>
            </div>

            <dl className="report-details">
              <div>
                <dt>Area</dt>
                <dd>{report.area}</dd>
              </div>
              <div>
                <dt>Landmark</dt>
                <dd>{report.landmark}</dd>
              </div>
              <div>
                <dt>Reporter</dt>
                <dd>{reporterName}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{reporterEmail}</dd>
              </div>
              <div className="report-detail-full">
                <dt>Description</dt>
                <dd>{report.description}</dd>
              </div>
              <div>
                <dt>Waste type</dt>
                <dd>{report.wasteType}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{new Date(report.date).toLocaleDateString()}</dd>
              </div>
            </dl>

            <div className="admin-report-controls">
              <label className="status-control">
                Status
                <select
                  value={report.status}
                  onChange={(event) =>
                    onUpdateStatus(report._id, event.target.value)
                  }
                >
                  <option value="Reported">Reported</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Collected">Collected</option>
                </select>
              </label>

              <div className="report-actions">
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => {
                    if (window.confirm("Delete this report?")) {
                      onDeleteReport(report._id);
                    }
                  }}
                >
                  Delete Report
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default AdminReportList;
