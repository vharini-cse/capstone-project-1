import React, { useState } from "react";
import PageHeader from "../PageHeader";
import {
  ClipboardIcon,
  RecycleIcon,
  RefreshIcon,
} from "../Icons";

const emptyForm = {
  area: "",
  landmark: "",
  description: "",
  wasteType: "Household",
};

function MyReports({
  reports = [],
  loading = false,
  error = "",
  onRefresh,
  onUpdateReport,
  onDeleteReport,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState(emptyForm);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState("");

  function startEdit(report) {
    setEditingId(report._id);
    setEditData({
      area: report.area || "",
      landmark: report.landmark || "",
      description: report.description || "",
      wasteType: report.wasteType || "Household",
    });
    setActionMessage("");
    setActionError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditData(emptyForm);
  }

  function handleEditChange(event) {
    const { name, value } = event.target;
    setEditData((current) => ({ ...current, [name]: value }));
  }

  async function handleSave(reportId) {
    setBusyId(reportId);
    setActionMessage("");
    setActionError("");
    try {
      await onUpdateReport(reportId, editData);
      setActionMessage("Report updated.");
      cancelEdit();
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not update report.");
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(reportId) {
    if (!window.confirm("Delete this report?")) return;
    setBusyId(reportId);
    setActionMessage("");
    setActionError("");
    try {
      await onDeleteReport(reportId);
      setActionMessage("Report deleted.");
      if (editingId === reportId) cancelEdit();
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not delete report.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="page">
      <PageHeader
        eyebrow="Your Activity"
        icon={<ClipboardIcon size={15} />}
        title="My Reports"
        description="Review the waste issues you have submitted and follow their cleanup status."
        actions={
          <button type="button" className="secondary-button" onClick={onRefresh}>
            <RefreshIcon size={17} />
            <span>Refresh</span>
          </button>
        }
      />

      <div className="notice notice-info">
        <RecycleIcon size={18} />
        <span>
          You can edit or delete your own reports only while the status is{" "}
          <strong>Reported</strong>.
        </span>
      </div>

      {loading && <p className="notice">Loading your reports...</p>}
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      {actionMessage && <p className="notice notice-success">{actionMessage}</p>}
      {actionError && <p className="notice notice-error">{actionError}</p>}

      {!loading && !error && reports.length === 0 && (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">
            <ClipboardIcon size={28} />
          </span>
          <h3>No reports yet</h3>
          <p>You have not submitted any reports yet.</p>
        </div>
      )}

      {reports.length > 0 && (
        <div className="report-list">
          {reports.map((report) => {
            const isEditing = editingId === report._id;
            const canModify = report.status === "Reported";
            const isBusy = busyId === report._id;

            return (
              <article className="report-card" key={report._id}>
                <div className="report-card-header">
                  <div className="report-card-heading">
                    <span className="report-card-icon" aria-hidden="true">
                      <RecycleIcon size={19} />
                    </span>
                    <div>
                      <h3>Waste Report</h3>
                      <span className="report-card-subtitle">{report.wasteType}</span>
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

                {isEditing ? (
                  <div className="edit-form">
                    <div className="form-grid">
                      <label>
                        Area
                        <input
                          name="area"
                          value={editData.area}
                          onChange={handleEditChange}
                          maxLength={120}
                          required
                        />
                      </label>
                      <label>
                        Landmark
                        <input
                          name="landmark"
                          value={editData.landmark}
                          onChange={handleEditChange}
                          maxLength={120}
                          required
                        />
                      </label>
                    </div>
                    <label>
                      Description
                      <textarea
                        name="description"
                        value={editData.description}
                        onChange={handleEditChange}
                        minLength={10}
                        maxLength={1000}
                        required
                      />
                    </label>
                    <label className="form-field-half">
                      Waste type
                      <select
                        name="wasteType"
                        value={editData.wasteType}
                        onChange={handleEditChange}
                      >
                        <option>Household</option>
                        <option>Plastic</option>
                        <option>Construction</option>
                        <option>Other</option>
                      </select>
                    </label>

                    <div className="report-actions">
                      <button
                        type="button"
                        onClick={() => handleSave(report._id)}
                        disabled={isBusy}
                      >
                        {isBusy ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={cancelEdit}
                        disabled={isBusy}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <dl className="report-details">
                      <div>
                        <dt>Area</dt>
                        <dd>{report.area}</dd>
                      </div>
                      <div>
                        <dt>Landmark</dt>
                        <dd>{report.landmark}</dd>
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

                    {canModify && (
                      <div className="report-actions">
                        <button type="button" onClick={() => startEdit(report)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger-button"
                          onClick={() => handleDelete(report._id)}
                          disabled={isBusy}
                        >
                          {isBusy ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MyReports;
