import { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Plus,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";

import {
  getInvestmentUpdates,
  getInvestmentUpdatesByApplicationId,
  createInvestmentUpdate,
  getInvestmentApplications,
} from "../services/api";

import "./InvestmentUpdates.css";

const STATUS_OPTIONS = [
  "Submitted",
  "Under Review",
  "Interested",
  "Rejected",
  "Meeting Scheduled",
  "Due Diligence",
  "Committed",
  "Closed",
];

function getArray(response, keys = []) {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key];
  }

  return [];
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
}

function InvestmentUpdates() {
  const [updates, setUpdates] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    application_id: "",
    new_status: "",
    update_notes: "",
    updated_by: "Incubator",
  });

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [updatesResponse, applicationsResponse] = await Promise.all([
        getInvestmentUpdates(),
        getInvestmentApplications(),
      ]);

      setUpdates(
        getArray(updatesResponse, ["updates", "investment_updates"])
      );

      setApplications(
        getArray(applicationsResponse, ["applications"])
      );
    } catch (err) {
      setError(err.message || "Unable to load investment updates.");
    } finally {
      setLoading(false);
    }
  }

  async function loadApplicationUpdates(applicationId) {
    setLoading(true);
    setError("");

    try {
      const response =
        await getInvestmentUpdatesByApplicationId(applicationId);

      setUpdates(
        getArray(response, ["updates", "investment_updates"])
      );
    } catch (err) {
      setError(err.message || "Unable to load updates for this application.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleApplicationFilter(value) {
    setSelectedApplication(value);

    if (value === "all") {
      loadData();
    } else {
      loadApplicationUpdates(value);
    }
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function getApplicationLabel(applicationId) {
    const application = applications.find(
      (item) => String(item.id) === String(applicationId)
    );

    if (!application) {
      return `Application #${applicationId ?? "—"}`;
    }

    return `Application #${application.id} — ${
      application.pitch_summary || "Investment application"
    }`;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.application_id || !form.new_status) {
      setError("Please select an application and a new status.");
      return;
    }

    setSaving(true);

    try {
      await createInvestmentUpdate({
        application_id: Number(form.application_id),
        new_status: form.new_status,
        update_notes: form.update_notes.trim() || null,
        updated_by: form.updated_by.trim() || "Incubator",
      });

      setSuccess("Investment status updated successfully.");

      setForm({
        application_id: "",
        new_status: "",
        update_notes: "",
        updated_by: "Incubator",
      });

      setShowForm(false);
      setSelectedApplication("all");

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save investment update.");
    } finally {
      setSaving(false);
    }
  }

  const stats = useMemo(() => {
    return {
      total: updates.length,
      committed: updates.filter(
        (item) => item.new_status === "Committed"
      ).length,
      underReview: updates.filter(
        (item) => item.new_status === "Under Review"
      ).length,
      rejected: updates.filter(
        (item) => item.new_status === "Rejected"
      ).length,
    };
  }, [updates]);

  return (
    <div className="investment-updates">
      <div className="iu-toolbar">
        <div>
          <h3>Investment Status History</h3>
          <p>Track changes in startup investment applications.</p>
        </div>

        <div className="iu-toolbar-actions">
          <button
            type="button"
            className="iu-btn iu-btn-secondary"
            onClick={() =>
              selectedApplication === "all"
                ? loadData()
                : loadApplicationUpdates(selectedApplication)
            }
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            className="iu-btn iu-btn-primary"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowForm(true);
            }}
            disabled={applications.length === 0}
          >
            <Plus size={16} />
            Add Update
          </button>
        </div>
      </div>

      {error && (
        <div className="iu-alert iu-alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="iu-alert iu-alert-success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="iu-stats-grid">
        <div className="iu-stat-card">
          <div className="iu-stat-icon blue">
            <TrendingUp size={21} />
          </div>
          <div>
            <span>Total Updates</span>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="iu-stat-card">
          <div className="iu-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Under Review</span>
            <strong>{stats.underReview}</strong>
          </div>
        </div>

        <div className="iu-stat-card">
          <div className="iu-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Committed</span>
            <strong>{stats.committed}</strong>
          </div>
        </div>

        <div className="iu-stat-card">
          <div className="iu-stat-icon red">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Rejected</span>
            <strong>{stats.rejected}</strong>
          </div>
        </div>
      </div>

      <div className="iu-filter-row">
        <label htmlFor="iu-application-filter">
          Filter by investment application
        </label>

        <select
          id="iu-application-filter"
          value={selectedApplication}
          onChange={(event) =>
            handleApplicationFilter(event.target.value)
          }
        >
          <option value="all">All Applications</option>

          {applications.map((application) => (
            <option key={application.id} value={application.id}>
              Application #{application.id}
            </option>
          ))}
        </select>
      </div>

      <div className="iu-table-card">
        <div className="iu-table-heading">
          <h3>Update History</h3>
          <span>{updates.length} records</span>
        </div>

        {loading ? (
          <div className="iu-message">Loading investment updates...</div>
        ) : updates.length === 0 ? (
          <div className="iu-empty-state">
            <TrendingUp size={34} />
            <h3>No investment updates found</h3>
            <p>
              Add a status update to start tracking an investment
              application.
            </p>
          </div>
        ) : (
          <div className="iu-table-wrapper">
            <table className="iu-table">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Previous Status</th>
                  <th>New Status</th>
                  <th>Update Notes</th>
                  <th>Updated By</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {updates.map((update) => (
                  <tr key={update.id}>
                    <td>
                      <strong>
                        #{update.application_id}
                      </strong>
                    </td>

                    <td>
                      <span className="iu-status iu-status-neutral">
                        {update.previous_status || "Initial"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`iu-status iu-status-${String(
                          update.new_status || ""
                        )
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {update.new_status || "—"}
                      </span>
                    </td>

                    <td className="iu-notes-cell">
                      {update.update_notes || "—"}
                    </td>

                    <td>{update.updated_by || "—"}</td>

                    <td>{formatDate(update.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div
          className="iu-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <div className="iu-modal">
            <div className="iu-modal-header">
              <div>
                <h3>Add Investment Update</h3>
                <p>Change the status of an investment application.</p>
              </div>

              <button
                type="button"
                className="iu-close-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="iu-form-group">
                <label htmlFor="iu-application">
                  Investment Application *
                </label>

                <select
                  id="iu-application"
                  name="application_id"
                  value={form.application_id}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select application</option>

                  {applications.map((application) => (
                    <option key={application.id} value={application.id}>
                      {getApplicationLabel(application.id)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="iu-form-group">
                <label htmlFor="iu-new-status">New Status *</label>

                <select
                  id="iu-new-status"
                  name="new_status"
                  value={form.new_status}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select new status</option>

                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="iu-form-group">
                <label htmlFor="iu-update-notes">Update Notes</label>

                <textarea
                  id="iu-update-notes"
                  name="update_notes"
                  value={form.update_notes}
                  onChange={handleFormChange}
                  rows="4"
                  placeholder="Enter details about this status change..."
                />
              </div>

              <div className="iu-form-group">
                <label htmlFor="iu-updated-by">Updated By</label>

                <input
                  id="iu-updated-by"
                  name="updated_by"
                  value={form.updated_by}
                  onChange={handleFormChange}
                  placeholder="Incubator"
                />
              </div>

              <div className="iu-form-actions">
                <button
                  type="button"
                  className="iu-btn iu-btn-secondary"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="iu-btn iu-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default InvestmentUpdates;