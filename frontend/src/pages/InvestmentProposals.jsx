
import { useEffect, useState } from "react";
import {
  Plus, Search, Eye, Pencil, Trash2, X, RefreshCw
} from "lucide-react";

import {
  getInvestmentProposals,
  createInvestmentProposal,
  updateInvestmentProposal,
  deleteInvestmentProposal,
  getInvestmentApplications,
} from "../services/api";

import "./InvestmentProposals.css";

const STATUSES = [
  "Draft",
  "Sent",
  "Under Review",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

const EMPTY_FORM = {
  application_id: "",
  proposed_amount: "",
  equity_percentage: "",
  proposal_description: "",
  investment_terms: "",
  status: "Draft",
};

function InvestmentProposals() {
  const [proposals, setProposals] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [proposalResult, applicationResult] = await Promise.all([
        getInvestmentProposals(),
        getInvestmentApplications(),
      ]);

      setProposals(
        Array.isArray(proposalResult)
          ? proposalResult
          : proposalResult.proposals || []
      );

      setApplications(
        Array.isArray(applicationResult)
          ? applicationResult
          : applicationResult.applications || []
      );
    } catch (err) {
      setError(err.message || "Unable to load proposals.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError("");
  }

  function openEdit(item) {
    setEditingId(item.id);
    setForm({
      application_id: String(item.application_id),
      proposed_amount: item.proposed_amount ?? "",
      equity_percentage: item.equity_percentage ?? "",
      proposal_description: item.proposal_description ?? "",
      investment_terms: item.investment_terms ?? "",
      status: item.status || "Draft",
    });
    setShowForm(true);
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const amount = Number(form.proposed_amount);
    const equity = form.equity_percentage === ""
      ? null
      : Number(form.equity_percentage);

    if (!form.application_id) {
      setError("Please select an investment application.");
      return;
    }

    if (!Number.isFinite(amount) || amount < 0) {
      setError("Enter a valid proposed amount.");
      return;
    }

    if (
      equity !== null &&
      (!Number.isFinite(equity) || equity < 0 || equity > 100)
    ) {
      setError("Equity percentage must be between 0 and 100.");
      return;
    }

    const payload = {
      application_id: Number(form.application_id),
      proposed_amount: amount,
      equity_percentage: equity,
      proposal_description: form.proposal_description.trim() || null,
      investment_terms: form.investment_terms.trim() || null,
      status: form.status,
    };

    try {
      setSaving(true);

      if (editingId) {
        await updateInvestmentProposal(editingId, payload);
      } else {
        await createInvestmentProposal(payload);
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save proposal.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete proposal #${item.id}?`)) return;

    try {
      await deleteInvestmentProposal(item.id);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete proposal.");
    }
  }

  function getApplicationLabel(id) {
    const app = applications.find(
      (item) => Number(item.id) === Number(id)
    );

    return app
      ? `Application #${app.id} — Startup #${app.startup_id}`
      : `Application #${id}`;
  }

  const filtered = proposals.filter((item) => {
    const term = search.toLowerCase();

    return (
      getApplicationLabel(item.application_id).toLowerCase().includes(term) ||
      String(item.status || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="ip-page">
      <div className="ip-heading">
        <div>
          <h2>Investment Proposals</h2>
          <p>Create and track investor funding proposals.</p>
        </div>

        <button className="ip-primary" onClick={openAdd}>
          <Plus size={17} /> Add Proposal
        </button>
      </div>

      <div className="ip-toolbar">
        <div className="ip-search">
          <Search size={17} />
          <input
            placeholder="Search application or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="ip-refresh" onClick={loadData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && <div className="ip-error">{error}</div>}

      {loading ? (
        <p className="ip-message">Loading proposals...</p>
      ) : (
        <div className="ip-table-wrap">
          <table className="ip-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Application</th>
                <th>Proposed Amount</th>
                <th>Equity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="ip-empty">
                    No investment proposals found.
                  </td>
                </tr>
              ) : filtered.map((item) => (
                <tr key={item.id}>
                  <td>#{item.id}</td>
                  <td>{getApplicationLabel(item.application_id)}</td>
                  <td>
                    ₹{Number(item.proposed_amount).toLocaleString("en-IN")}
                  </td>
                  <td>
                    {item.equity_percentage == null
                      ? "—"
                      : `${item.equity_percentage}%`}
                  </td>
                  <td>
                    <span className="ip-status">{item.status}</span>
                  </td>
                  <td>
                    <div className="ip-actions">
                      <button title="View" onClick={() => setSelected(item)}>
                        <Eye size={16} />
                      </button>
                      <button title="Edit" onClick={() => openEdit(item)}>
                        <Pencil size={16} />
                      </button>
                      <button
                        title="Delete"
                        className="ip-delete"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="ip-overlay">
          <div className="ip-modal">
            <div className="ip-modal-header">
              <h2>{editingId ? "Edit Proposal" : "Add Proposal"}</h2>
              <button onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Investment Application *</label>
              <select
                name="application_id"
                value={form.application_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Application</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    Application #{app.id} — Startup #{app.startup_id}
                  </option>
                ))}
              </select>

              <label>Proposed Amount (₹) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                name="proposed_amount"
                value={form.proposed_amount}
                onChange={handleChange}
                required
              />

              <label>Equity Percentage (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                name="equity_percentage"
                value={form.equity_percentage}
                onChange={handleChange}
              />

              <label>Proposal Description</label>
              <textarea
                name="proposal_description"
                rows="3"
                value={form.proposal_description}
                onChange={handleChange}
              />

              <label>Investment Terms</label>
              <textarea
                name="investment_terms"
                rows="3"
                value={form.investment_terms}
                onChange={handleChange}
              />

              <label>Status</label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>

              {error && <div className="ip-error">{error}</div>}

              <div className="ip-form-actions">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button className="ip-primary" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="ip-overlay">
          <div className="ip-modal">
            <div className="ip-modal-header">
              <h2>Proposal Details</h2>
              <button onClick={() => setSelected(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="ip-details">
              <p><strong>Proposal ID:</strong> #{selected.id}</p>
              <p><strong>Application:</strong> {getApplicationLabel(selected.application_id)}</p>
              <p><strong>Amount:</strong> ₹{Number(selected.proposed_amount).toLocaleString("en-IN")}</p>
              <p><strong>Equity:</strong> {selected.equity_percentage ?? "—"}%</p>
              <p><strong>Status:</strong> {selected.status}</p>
              <p><strong>Description:</strong> {selected.proposal_description || "Not provided"}</p>
              <p><strong>Terms:</strong> {selected.investment_terms || "Not provided"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InvestmentProposals;
