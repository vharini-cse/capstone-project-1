import React from "react";
import AdminReportList from "./AdminReportList";
import PageHeader from "../PageHeader";
import { RefreshIcon, ShieldIcon } from "../Icons";

const statuses = ["Reported", "In Progress", "Collected"];

function AdminDashboard({
  reports = [],
  onUpdateStatus,
  onDeleteReport,
  error = "",
  loading = false,
  isAdmin = false,
  onRefresh,
}) {
  const [statusFilter, setStatusFilter] = React.useState("All");

  const filteredReports =
    statusFilter === "All"
      ? reports
      : reports.filter((report) => report.status === statusFilter);

  return (
    <section className="page">
      <PageHeader
        eyebrow="Operations Overview"
        icon={<ShieldIcon size={15} />}
        title="Admin Dashboard"
        description="Monitor community reports, update collection status, and keep the city running clean."
        actions={
          isAdmin && (
            <button type="button" className="secondary-button" onClick={onRefresh}>
              <RefreshIcon size={17} />
              <span>Refresh</span>
            </button>
          )
        }
      />

      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {loading && <p className="notice">Loading reports...</p>}

      {!isAdmin ? (
        <p className="notice notice-info">
          <ShieldIcon size={18} />
          <span>Admin access is required to view and manage reports.</span>
        </p>
      ) : (
        <>
          <div className="status-counts">
            {statuses.map((status) => {
              const count = reports.filter(
                (report) => report.status === status
              ).length;

              return (
                <div
                  className={`status-count status-count-${String(status)
                    .toLowerCase()
                    .replace(/\s+/g, "-")}`}
                  key={status}
                >
                  <span className="status-count-label">
                    <span className="status-count-dot" aria-hidden="true" />
                    <strong>{status}</strong>
                  </span>
                  <span className="status-count-value">{count}</span>
                </div>
              );
            })}
          </div>

          <div className="dashboard-toolbar">
            <label className="filter-field">
              Filter by status
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All reports</option>
                {statuses.map((status) => (
                  <option value={status} key={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <span className="dashboard-total">
              Showing <strong>{filteredReports.length}</strong> of{" "}
              <strong>{reports.length}</strong> reports
            </span>
          </div>

          <AdminReportList
            reports={filteredReports}
            onUpdateStatus={onUpdateStatus}
            onDeleteReport={onDeleteReport}
          />
        </>
      )}
    </section>
  );
}

export default AdminDashboard;
