
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  FileText,
} from "lucide-react";

import {
  getInvestmentApplications,
  createInvestmentApplication,
  updateInvestmentApplication,
  deleteInvestmentApplication,
  getStartups,
  getInvestors,
} from "../services/api";

import "./InvestmentApplications.css";

const STATUSES = [
  "Submitted",
  "Under Review",
  "Interested",
  "Rejected",
  "Meeting Scheduled",
  "Due Diligence",
  "Committed",
  "Closed",
];

const EMPTY_FORM = {
  startup_id: "",
  investor_id: "",
  funding_amount: "",
  pitch_summary: "",
  business_plan_url: "",
};

function InvestmentApplications() {
  const [applications, setApplications] = useState([]);
  const [startups, setStartups] = useState([]);
  const [investors, setInvestors] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewApplication, setViewApplication] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [applicationResult, startupResult, investorResult] =
        await Promise.all([
          getInvestmentApplications(),
          getStartups(),
          getInvestors(),
        ]);

      setApplications(
        Array.isArray(applicationResult)
          ? applicationResult
          : applicationResult.applications || []
      );

      setStartups(
        Array.isArray(startupResult)
          ? startupResult
          : startupResult.startups || []
      );

      setInvestors(
        Array.isArray(investorResult)
          ? investorResult
          : investorResult.investors || []
      );
    } catch (err) {
      setError(err.message || "Unable to load investment applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError("");
  }

  function openEditForm(application) {
    setEditingId(application.id);

    setForm({
      startup_id: String(application.startup_id ?? ""),
      investor_id: String(application.investor_id ?? ""),
      funding_amount: application.funding_amount ?? "",
      pitch_summary: application.pitch_summary ?? "",
      business_plan_url: application.business_plan_url ?? "",
    });

    setShowForm(true);
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.startup_id || !form.investor_id) {
      setError("Please select both a startup and an investor.");
      return;
    }

    const fundingAmount =
      form.funding_amount === "" ? null : Number(form.funding_amount);

    if (
      fundingAmount !== null &&
      (!Number.isFinite(fundingAmount) || fundingAmount < 0)
    ) {
      setError("Funding amount must be a valid non-negative number.");
      return;
    }

    const payload = {
      startup_id: Number(form.startup_id),
      investor_id: Number(form.investor_id),
      funding_amount: fundingAmount,
      pitch_summary: form.pitch_summary.trim() || null,
      business_plan_url: form.business_plan_url.trim() || null,
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateInvestmentApplication(editingId, payload);
        alert("Investment application updated successfully.");
      } else {
        await createInvestmentApplication(payload);
        alert("Investment application created successfully.");
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save application.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(application) {
    const confirmed = window.confirm(
      `Delete investment application #${application.id}?`
    );

    if (!confirmed) return;

    try {
      await deleteInvestmentApplication(application.id);
      alert("Investment application deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete application.");
    }
  }

  function getStartupName(startupId) {
    const startup = startups.find(
      (item) => Number(item.id) === Number(startupId)
    );

    return startup?.name || `Startup #${startupId}`;
  }

  function getInvestorName(investorId) {
    const investor = investors.find(
      (item) => Number(item.id) === Number(investorId)
    );

    return investor?.full_name || `Investor #${investorId}`;
  }

  const filteredApplications = applications.filter((application) => {
    const searchText = search.toLowerCase();

    return (
      getStartupName(application.startup_id)
        .toLowerCase()
        .includes(searchText) ||
      getInvestorName(application.investor_id)
        .toLowerCase()
        .includes(searchText) ||
      String(application.status || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="ia-page">
      <div className="ia-heading">
        <div>
          <h2>Investment Applications</h2>
          <p>Manage startup funding applications and investor connections.</p>
        </div>

        <button className="ia-primary-btn" onClick={openAddForm}>
          <Plus size={17} />
          Add Application
        </button>
      </div>

      <div className="ia-toolbar">
        <div className="ia-search">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search startup, investor or status..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button className="ia-refresh-btn" onClick={loadData}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="ia-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="ia-message">Loading applications...</div>
      ) : (
        <div className="ia-table-container">
          <table className="ia-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Startup</th>
                <th>Investor</th>
                <th>Funding Amount</th>
                <th>Status</th>
                <th>Application Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredApplications.length === 0 ? (
                <tr>
                  <td colSpan="7" className="ia-empty">
                    <FileText size={30} />
                    <p>No investment applications found.</p>
                  </td>
                </tr>
              ) : (
                filteredApplications.map((application) => (
                  <tr key={application.id}>
                    <td>#{application.id}</td>

                    <td>{getStartupName(application.startup_id)}</td>

                    <td>{getInvestorName(application.investor_id)}</td>

                    <td>
                      {application.funding_amount == null
                        ? "—"
                        : `₹${Number(application.funding_amount).toLocaleString("en-IN")}`}
                    </td>

                    <td>
                      <span className="ia-status">
                        {application.status}
                      </span>
                    </td>

                    <td>
                      {application.application_date
                        ? new Date(
                            application.application_date
                          ).toLocaleDateString("en-IN")
                        : "—"}
                    </td>

                    <td>
                      <div className="ia-actions">
                        <button
                          title="View"
                          onClick={() => setViewApplication(application)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditForm(application)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          className="ia-delete-btn"
                          onClick={() => handleDelete(application)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="ia-modal-overlay">
          <div className="ia-modal">
            <div className="ia-modal-header">
              <h2>
                {editingId ? "Edit Application" : "Add Investment Application"}
              </h2>

              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Startup *</label>
              <select
                name="startup_id"
                value={form.startup_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Startup</option>

                {startups.map((startup) => (
                  <option key={startup.id} value={startup.id}>
                    {startup.name}
                  </option>
                ))}
              </select>

              <label>Investor *</label>
              <select
                name="investor_id"
                value={form.investor_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Investor</option>

                {investors.map((investor) => (
                  <option key={investor.id} value={investor.id}>
                    {investor.full_name} - {investor.organization || "Independent"}
                    {investor.verification_status !== "Verified"
                      ? " (Not verified)"
                      : ""}
                  </option>
                ))}
              </select>

              <label>Funding Amount (₹)</label>
              <input
                type="number"
                name="funding_amount"
                min="0"
                step="0.01"
                value={form.funding_amount}
                onChange={handleChange}
              />

              <label>Pitch Summary</label>
              <textarea
                name="pitch_summary"
                rows="4"
                value={form.pitch_summary}
                onChange={handleChange}
                placeholder="Describe the startup and its funding requirements..."
              />

              <label>Business Plan URL</label>
              <input
                type="url"
                name="business_plan_url"
                value={form.business_plan_url}
                onChange={handleChange}
                placeholder="https://example.com/business-plan"
              />

              {error && (
                <div className="ia-error">{error}</div>
              )}

              <div className="ia-form-actions">
                <button
                  type="button"
                  className="ia-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ia-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Application"
                      : "Create Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details */}
      {viewApplication && (
        <div className="ia-modal-overlay">
          <div className="ia-modal">
            <div className="ia-modal-header">
              <h2>Application Details</h2>

              <button onClick={() => setViewApplication(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="ia-details">
              <p>
                <strong>Application ID:</strong> #{viewApplication.id}
              </p>

              <p>
                <strong>Startup:</strong>{" "}
                {getStartupName(viewApplication.startup_id)}
              </p>

              <p>
                <strong>Investor:</strong>{" "}
                {getInvestorName(viewApplication.investor_id)}
              </p>

              <p>
                <strong>Funding Amount:</strong>{" "}
                {viewApplication.funding_amount == null
                  ? "Not specified"
                  : `₹${Number(viewApplication.funding_amount).toLocaleString("en-IN")}`}
              </p>

              <p>
                <strong>Status:</strong> {viewApplication.status}
              </p>

              <p>
                <strong>Pitch Summary:</strong>
                <br />
                {viewApplication.pitch_summary || "Not provided"}
              </p>

              <p>
                <strong>Business Plan:</strong>{" "}
                {viewApplication.business_plan_url ? (
                  <a
                    href={viewApplication.business_plan_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open Business Plan
                  </a>
                ) : (
                  "Not provided"
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InvestmentApplications;
