
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  MapPin,
  Building2,
  Mail,
  Phone,
  Globe,
  ExternalLink,
  IndianRupee,
  Briefcase,
  Filter,
  AlertCircle,
} from "lucide-react";

import {
  getInvestors,
  createInvestor,
  updateInvestor,
  deleteInvestor,
  updateInvestorVerification,
  updateInvestorAvailability,
} from "../services/api";

import "./InvestorManagement.css";


const initialForm = {
  full_name: "",
  email: "",
  phone: "",
  organization: "",
  designation: "",
  investor_type: "Angel Investor",
  investment_focus: "",
  min_investment: "",
  max_investment: "",
  preferred_stage: "",
  preferred_sector: "",
  location: "",
  website: "",
  linkedin_url: "",
  bio: "",
};


function InvestorManagement() {
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");

  const [modal, setModal] = useState(null);
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // ------------------------------------------------------
  // LOAD INVESTORS
  // ------------------------------------------------------

  const loadInvestors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getInvestors();

      setInvestors(
        Array.isArray(response.investors)
          ? response.investors
          : []
      );
    } catch (err) {
      setError(err.message || "Unable to load investors.");
    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    loadInvestors();
  }, [loadInvestors]);


  // ------------------------------------------------------
  // DASHBOARD STATISTICS
  // ------------------------------------------------------

  const stats = useMemo(() => {
    const total = investors.length;

    const verified = investors.filter(
      (item) => item.verification_status === "Verified"
    ).length;

    const pending = investors.filter(
      (item) => item.verification_status === "Pending"
    ).length;

    const rejected = investors.filter(
      (item) => item.verification_status === "Rejected"
    ).length;

    const available = investors.filter(
      (item) => item.availability_status === "Available"
    ).length;

    return {
      total,
      verified,
      pending,
      rejected,
      available,
    };
  }, [investors]);


  // ------------------------------------------------------
  // SEARCH AND FILTER
  // ------------------------------------------------------

  const filteredInvestors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return investors.filter((investor) => {
      const matchesSearch =
        !query ||
        [
          investor.full_name,
          investor.email,
          investor.organization,
          investor.investor_type,
          investor.preferred_sector,
          investor.location,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          );

      const matchesVerification =
        verificationFilter === "All" ||
        investor.verification_status === verificationFilter;

      const matchesAvailability =
        availabilityFilter === "All" ||
        investor.availability_status === availabilityFilter;

      return (
        matchesSearch &&
        matchesVerification &&
        matchesAvailability
      );
    });
  }, [
    investors,
    search,
    verificationFilter,
    availabilityFilter,
  ]);


  // ------------------------------------------------------
  // FORM HANDLING
  // ------------------------------------------------------

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }


  function openAddModal() {
    setForm(initialForm);
    setSelectedInvestor(null);
    setError("");
    setModal("add");
  }


  function openEditModal(investor) {
    setSelectedInvestor(investor);

    setForm({
      ...initialForm,
      ...investor,
      min_investment: investor.min_investment ?? "",
      max_investment: investor.max_investment ?? "",
    });

    setError("");
    setModal("edit");
  }


  function openViewModal(investor) {
    setSelectedInvestor(investor);
    setModal("view");
  }


  function closeModal() {
    if (saving) return;

    setModal(null);
    setSelectedInvestor(null);
    setForm(initialForm);
    setError("");
  }


  // ------------------------------------------------------
  // CREATE / UPDATE INVESTOR
  // ------------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const minAmount =
        form.min_investment === ""
          ? null
          : Number(form.min_investment);

      const maxAmount =
        form.max_investment === ""
          ? null
          : Number(form.max_investment);

      if (
        minAmount !== null &&
        maxAmount !== null &&
        minAmount > maxAmount
      ) {
        setError(
          "Minimum investment cannot exceed maximum investment."
        );
        return;
      }

      const payload = {
        ...form,
        min_investment: minAmount,
        max_investment: maxAmount,
      };

      Object.keys(payload).forEach((key) => {
        if (payload[key] === "") {
          payload[key] = null;
        }
      });

      if (modal === "edit") {
        await updateInvestor(
          selectedInvestor.id,
          payload
        );

        setSuccess("Investor updated successfully.");
      } else {
        await createInvestor(payload);

        setSuccess("Investor added successfully.");
      }

      setModal(null);
      setSelectedInvestor(null);
      setForm(initialForm);

      await loadInvestors();

    } catch (err) {
      setError(err.message || "Unable to save investor.");
    } finally {
      setSaving(false);
    }
  }


  // ------------------------------------------------------
  // DELETE INVESTOR
  // ------------------------------------------------------

  async function handleDelete(investor) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${investor.full_name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteInvestor(investor.id);

      setSuccess("Investor deleted successfully.");

      await loadInvestors();

    } catch (err) {
      setError(err.message || "Unable to delete investor.");
    }
  }


  // ------------------------------------------------------
  // VERIFICATION UPDATE
  // ------------------------------------------------------

  async function handleVerification(investor, status) {
    try {
      setError("");
      setSuccess("");

      await updateInvestorVerification(
        investor.id,
        status
      );

      setSuccess(
        `Investor ${status.toLowerCase()} successfully.`
      );

      await loadInvestors();

    } catch (err) {
      setError(
        err.message || "Unable to update verification."
      );
    }
  }


  // ------------------------------------------------------
  // AVAILABILITY UPDATE
  // ------------------------------------------------------

  async function handleAvailability(investor, status) {
    try {
      setError("");
      setSuccess("");

      await updateInvestorAvailability(
        investor.id,
        status
      );

      setSuccess("Investor availability updated.");

      await loadInvestors();

    } catch (err) {
      setError(
        err.message || "Unable to update availability."
      );
    }
  }


  // ------------------------------------------------------
  // HELPERS
  // ------------------------------------------------------

  function formatAmount(value) {
    if (value === null || value === undefined || value === "") {
      return "Not specified";
    }

    return `₹${Number(value).toLocaleString("en-IN")}`;
  }


  function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN");
  }


  function getVerificationClass(status) {
    if (status === "Verified") return "verified";
    if (status === "Rejected") return "rejected";

    return "pending";
  }


  // ------------------------------------------------------
  // RENDER
  // ------------------------------------------------------

  return (
    <div className="investor-page">

      {/* PAGE HEADER */}

      <div className="investor-page-header">
        <div>
          <h1>Investor Management</h1>
          <p>
            Manage investor profiles, verification and investment preferences.
          </p>
        </div>

        <div className="investor-header-actions">
          <button
            className="investor-btn investor-btn-secondary"
            onClick={loadInvestors}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="investor-btn investor-btn-primary"
            onClick={openAddModal}
          >
            <UserPlus size={17} />
            Add Investor
          </button>
        </div>
      </div>


      {/* ALERTS */}

      {error && (
        <div className="investor-alert investor-alert-error">
          <AlertCircle size={17} />
          <span>{error}</span>

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="investor-alert investor-alert-success">
          <CheckCircle size={17} />
          <span>{success}</span>

          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}


      {/* STATISTICS */}

      <div className="investor-stats-grid">

        <div className="investor-stat-card">
          <div className="investor-stat-icon blue">
            <Users size={21} />
          </div>

          <div>
            <h2>{stats.total}</h2>
            <p>Total Investors</p>
          </div>
        </div>

        <div className="investor-stat-card">
          <div className="investor-stat-icon green">
            <CheckCircle size={21} />
          </div>

          <div>
            <h2>{stats.verified}</h2>
            <p>Verified Investors</p>
          </div>
        </div>

        <div className="investor-stat-card">
          <div className="investor-stat-icon orange">
            <Clock size={21} />
          </div>

          <div>
            <h2>{stats.pending}</h2>
            <p>Pending Verification</p>
          </div>
        </div>

        <div className="investor-stat-card">
          <div className="investor-stat-icon purple">
            <TrendingUp size={21} />
          </div>

          <div>
            <h2>{stats.available}</h2>
            <p>Available Investors</p>
          </div>
        </div>

      </div>


      {/* FILTERS */}

      <div className="investor-toolbar">

        <div className="investor-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search by name, email, organization..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="investor-filter">
          <Filter size={16} />

          <select
            value={verificationFilter}
            onChange={(event) =>
              setVerificationFilter(event.target.value)
            }
          >
            <option value="All">All Verification</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="investor-filter">
          <select
            value={availabilityFilter}
            onChange={(event) =>
              setAvailabilityFilter(event.target.value)
            }
          >
            <option value="All">All Availability</option>
            <option value="Available">Available</option>
            <option value="Busy">Busy</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </div>

      </div>


      {/* INVESTOR TABLE */}

      <div className="investor-table-card">

        <div className="investor-table-heading">
          <h3>Investor Directory</h3>

          <span>
            {filteredInvestors.length} records
          </span>
        </div>

        {loading ? (
          <div className="investor-loading">
            <RefreshCw size={22} className="investor-spin" />
            <p>Loading investors...</p>
          </div>
        ) : filteredInvestors.length === 0 ? (
          <div className="investor-empty">
            <Users size={35} />
            <h3>No investors found</h3>
            <p>
              Add an investor or change your search filters.
            </p>
          </div>
        ) : (
          <div className="investor-table-wrapper">

            <table className="investor-table">

              <thead>
                <tr>
                  <th>INVESTOR</th>
                  <th>ORGANIZATION</th>
                  <th>INVESTMENT FOCUS</th>
                  <th>INVESTMENT RANGE</th>
                  <th>VERIFICATION</th>
                  <th>AVAILABILITY</th>
                  <th>DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {filteredInvestors.map((investor) => (

                  <tr key={investor.id}>

                    <td>
                      <div className="investor-person">
                        <div className="investor-avatar">
                          {investor.full_name
                            ?.charAt(0)
                            ?.toUpperCase() || "I"}
                        </div>

                        <div>
                          <strong>{investor.full_name}</strong>
                          <small>{investor.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong>
                        {investor.organization || "—"}
                      </strong>

                      <small>
                        {investor.designation || ""}
                      </small>
                    </td>

                    <td>
                      {investor.preferred_sector ||
                        investor.investment_focus ||
                        "—"}
                    </td>

                    <td>
                      <div className="investor-range">
                        {formatAmount(investor.min_investment)}
                        <span>to</span>
                        {formatAmount(investor.max_investment)}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`investor-status ${getVerificationClass(
                          investor.verification_status
                        )}`}
                      >
                        {investor.verification_status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <select
                        className="investor-inline-select"
                        value={
                          investor.availability_status || "Available"
                        }
                        onChange={(event) =>
                          handleAvailability(
                            investor,
                            event.target.value
                          )
                        }
                      >
                        <option value="Available">Available</option>
                        <option value="Busy">Busy</option>
                        <option value="Unavailable">Unavailable</option>
                      </select>
                    </td>

                    <td>
                      {formatDate(investor.created_at)}
                    </td>

                    <td>
                      <div className="investor-actions">

                        <button
                          className="investor-action-btn view"
                          title="View Investor"
                          onClick={() => openViewModal(investor)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="investor-action-btn edit"
                          title="Edit Investor"
                          onClick={() => openEditModal(investor)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="investor-action-btn delete"
                          title="Delete Investor"
                          onClick={() => handleDelete(investor)}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>
          </div>
        )}

      </div>


      {/* ADD / EDIT MODAL */}

      {(modal === "add" || modal === "edit") && (

        <div className="investor-modal-overlay">

          <div className="investor-modal investor-form-modal">

            <div className="investor-modal-header">
              <div>
                <h2>
                  {modal === "edit"
                    ? "Edit Investor"
                    : "Add New Investor"}
                </h2>

                <p>
                  Enter investor profile and investment information.
                </p>
              </div>

              <button
                className="investor-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>


            <form onSubmit={handleSubmit}>

              <div className="investor-form-grid">

                <div className="investor-form-group">
                  <label>Full Name *</label>

                  <input
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                    minLength={2}
                  />
                </div>

                <div className="investor-form-group">
                  <label>Email Address *</label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    required
                  />
                </div>

                <div className="investor-form-group">
                  <label>Phone Number</label>

                  <input
                    name="phone"
                    value={form.phone || ""}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="investor-form-group">
                  <label>Organization</label>

                  <input
                    name="organization"
                    value={form.organization || ""}
                    onChange={handleChange}
                    placeholder="Organization name"
                  />
                </div>

                <div className="investor-form-group">
                  <label>Designation</label>

                  <input
                    name="designation"
                    value={form.designation || ""}
                    onChange={handleChange}
                    placeholder="Investor designation"
                  />
                </div>

                <div className="investor-form-group">
                  <label>Investor Type</label>

                  <select
                    name="investor_type"
                    value={form.investor_type || ""}
                    onChange={handleChange}
                  >
                    <option value="">Select investor type</option>
                    <option value="Angel Investor">Angel Investor</option>
                    <option value="Venture Capital">Venture Capital</option>
                    <option value="Private Equity">Private Equity</option>
                    <option value="Corporate Investor">Corporate Investor</option>
                    <option value="Institutional Investor">Institutional Investor</option>
                    <option value="Individual Investor">Individual Investor</option>
                  </select>
                </div>

                <div className="investor-form-group">
                  <label>Minimum Investment (₹)</label>

                  <input
                    type="number"
                    min="0"
                    name="min_investment"
                    value={form.min_investment}
                    onChange={handleChange}
                    placeholder="Minimum amount"
                  />
                </div>

                <div className="investor-form-group">
                  <label>Maximum Investment (₹)</label>

                  <input
                    type="number"
                    min="0"
                    name="max_investment"
                    value={form.max_investment}
                    onChange={handleChange}
                    placeholder="Maximum amount"
                  />
                </div>

                <div className="investor-form-group">
                  <label>Preferred Stage</label>

                  <input
                    name="preferred_stage"
                    value={form.preferred_stage || ""}
                    onChange={handleChange}
                    placeholder="Seed, Series A, Early Stage..."
                  />
                </div>

                <div className="investor-form-group">
                  <label>Preferred Sector</label>

                  <input
                    name="preferred_sector"
                    value={form.preferred_sector || ""}
                    onChange={handleChange}
                    placeholder="Technology, Healthcare..."
                  />
                </div>

                <div className="investor-form-group">
                  <label>Investment Focus</label>

                  <input
                    name="investment_focus"
                    value={form.investment_focus || ""}
                    onChange={handleChange}
                    placeholder="Describe investment interests"
                  />
                </div>

                <div className="investor-form-group">
                  <label>Location</label>

                  <input
                    name="location"
                    value={form.location || ""}
                    onChange={handleChange}
                    placeholder="City, State"
                  />
                </div>

                <div className="investor-form-group">
                  <label>Website</label>

                  <input
                    type="url"
                    name="website"
                    value={form.website || ""}
                    onChange={handleChange}
                    placeholder="https://example.com"
                  />
                </div>

                <div className="investor-form-group">
                  <label>LinkedIn URL</label>

                  <input
                    type="url"
                    name="linkedin_url"
                    value={form.linkedin_url || ""}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>

                <div className="investor-form-group full">
                  <label>Investor Bio</label>

                  <textarea
                    name="bio"
                    value={form.bio || ""}
                    onChange={handleChange}
                    placeholder="Write investor profile information..."
                    rows={3}
                  />
                </div>

              </div>


              {error && (
                <div className="investor-form-error">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}


              <div className="investor-modal-footer">

                <button
                  type="button"
                  className="investor-btn investor-btn-secondary"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="investor-btn investor-btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : modal === "edit"
                      ? "Save Changes"
                      : "Add Investor"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}


      {/* VIEW INVESTOR MODAL */}

      {modal === "view" && selectedInvestor && (

        <div className="investor-modal-overlay">

          <div className="investor-modal investor-view-modal">

            <div className="investor-modal-header">

              <div>
                <h2>Investor Profile</h2>
                <p>Complete investor information.</p>
              </div>

              <button
                className="investor-modal-close"
                onClick={closeModal}
              >
                <X size={21} />
              </button>

            </div>


            <div className="investor-profile-header">

              <div className="investor-profile-avatar">
                {selectedInvestor.full_name
                  ?.charAt(0)
                  ?.toUpperCase() || "I"}
              </div>

              <div>
                <h2>{selectedInvestor.full_name}</h2>

                <p>
                  {selectedInvestor.designation || "Investor"}
                  {selectedInvestor.organization
                    ? ` · ${selectedInvestor.organization}`
                    : ""}
                </p>

                <span
                  className={`investor-status ${getVerificationClass(
                    selectedInvestor.verification_status
                  )}`}
                >
                  {selectedInvestor.verification_status || "Pending"}
                </span>
              </div>

            </div>


            <div className="investor-profile-grid">

              <div className="investor-profile-item">
                <Mail size={17} />
                <div>
                  <small>Email</small>
                  <strong>{selectedInvestor.email || "—"}</strong>
                </div>
              </div>

              <div className="investor-profile-item">
                <Phone size={17} />
                <div>
                  <small>Phone</small>
                  <strong>{selectedInvestor.phone || "—"}</strong>
                </div>
              </div>

              <div className="investor-profile-item">
                <Building2 size={17} />
                <div>
                  <small>Organization</small>
                  <strong>{selectedInvestor.organization || "—"}</strong>
                </div>
              </div>

              <div className="investor-profile-item">
                <Briefcase size={17} />
                <div>
                  <small>Investor Type</small>
                  <strong>{selectedInvestor.investor_type || "—"}</strong>
                </div>
              </div>

              <div className="investor-profile-item">
                <IndianRupee size={17} />
                <div>
                  <small>Investment Range</small>
                  <strong>
                    {formatAmount(selectedInvestor.min_investment)}
                    {" - "}
                    {formatAmount(selectedInvestor.max_investment)}
                  </strong>
                </div>
              </div>

              <div className="investor-profile-item">
                <TrendingUp size={17} />
                <div>
                  <small>Preferred Stage</small>
                  <strong>{selectedInvestor.preferred_stage || "—"}</strong>
                </div>
              </div>

              <div className="investor-profile-item">
                <MapPin size={17} />
                <div>
                  <small>Location</small>
                  <strong>{selectedInvestor.location || "—"}</strong>
                </div>
              </div>

              <div className="investor-profile-item">
                <Globe size={17} />
                <div>
                  <small>Website</small>
                  {selectedInvestor.website ? (
                    <a
                      href={selectedInvestor.website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Visit website
                    </a>
                  ) : (
                    <strong>—</strong>
                  )}
                </div>
              </div>

              <div className="investor-profile-item">
                <ExternalLink size={17} />
                <div>
                  <small>LinkedIn</small>
                  {selectedInvestor.linkedin_url ? (
                    <a
                      href={selectedInvestor.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View profile
                    </a>
                  ) : (
                    <strong>—</strong>
                  )}
                </div>
              </div>

            </div>


            <div className="investor-profile-description">
              <h4>Investment Focus</h4>
              <p>
                {selectedInvestor.investment_focus || "Not specified"}
              </p>

              <h4>Preferred Sector</h4>
              <p>
                {selectedInvestor.preferred_sector || "Not specified"}
              </p>

              <h4>Bio</h4>
              <p>{selectedInvestor.bio || "No bio available."}</p>
            </div>


            <div className="investor-profile-actions">

              {selectedInvestor.verification_status !== "Verified" && (
                <button
                  className="investor-btn investor-btn-success"
                  onClick={async () => {
                    await handleVerification(
                      selectedInvestor,
                      "Verified"
                    );
                    closeModal();
                  }}
                >
                  <CheckCircle size={16} />
                  Verify
                </button>
              )}

              {selectedInvestor.verification_status !== "Rejected" && (
                <button
                  className="investor-btn investor-btn-danger"
                  onClick={async () => {
                    await handleVerification(
                      selectedInvestor,
                      "Rejected"
                    );
                    closeModal();
                  }}
                >
                  <XCircle size={16} />
                  Reject
                </button>
              )}

              <button
                className="investor-btn investor-btn-secondary"
                onClick={() => openEditModal(selectedInvestor)}
              >
                <Pencil size={16} />
                Edit
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default InvestorManagement;
