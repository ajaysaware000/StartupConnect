
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  FileText,
  X,
  RefreshCw,
} from "lucide-react";

import {
  getMentorApplications,
  updateMentorApplicationReview,
} from "../services/api";

import "./MentorApplications.css";

function MentorApplications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [rejectingApplication, setRejectingApplication] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load applications from FastAPI
  const loadApplications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getMentorApplications();

      const records = Array.isArray(response)
        ? response
        : response.applications || [];

      setApplications(records);

      // Refresh selected application details if it is open
      setSelectedApplication((previous) => {
        if (!previous) return null;

        return (
          records.find((item) => item.id === previous.id) || null
        );
      });
    } catch (loadError) {
      console.error("Unable to load mentor applications:", loadError);
      setError(loadError.message || "Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  // Approve or reject an application through FastAPI
  const updateStatus = async (id, status, reason = "") => {
    if (reviewing) return;

    setReviewing(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateMentorApplicationReview(
        id,
        status,
        reason
      );

      setSuccess(
        response.message ||
          `Mentor application ${status.toLowerCase()} successfully.`
      );

      setSelectedApplication(null);
      setRejectingApplication(null);
      setRejectionReason("");

      // Reload actual database records
      await loadApplications();
    } catch (reviewError) {
      console.error("Application review error:", reviewError);
      setError(
        reviewError.message || "Unable to update application status."
      );
    } finally {
      setReviewing(false);
    }
  };

  // Search and filter
  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (application.full_name || "")
          .toLowerCase()
          .includes(searchText) ||
        (application.email || "")
          .toLowerCase()
          .includes(searchText) ||
        (application.expertise || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  // Statistics
  const pendingCount = applications.filter(
    (app) => app.status === "Pending"
  ).length;

  const approvedCount = applications.filter(
    (app) => app.status === "Approved"
  ).length;

  const rejectedCount = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  // Format dates
  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="mentor-applications-page">

      {/* Page Header */}
      <div className="applications-header">
        <div>
          <span className="applications-eyebrow">
            MENTOR MANAGEMENT
          </span>

          <h1>Mentor Applications</h1>

          <p>
            Review, approve and reject mentor applications.
          </p>
        </div>

        <button
          className="applications-refresh-button"
          onClick={loadApplications}
          type="button"
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh Applications"}
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="onboarding-alert onboarding-success">
          <CheckCircle size={20} />
          <span>{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="onboarding-alert onboarding-error">
          <X size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <div className="applications-stats">

        <div className="application-stat-card">
          <div className="application-stat-icon blue">
            <Users size={21} />
          </div>

          <div>
            <span>Total Applications</span>
            <h2>{applications.length}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon orange">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon green">
            <CheckCircle size={21} />
          </div>

          <div>
            <span>Approved</span>
            <h2>{approvedCount}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon red">
            <XCircle size={21} />
          </div>

          <div>
            <span>Rejected</span>
            <h2>{rejectedCount}</h2>
          </div>
        </div>

      </div>

      {/* Applications List */}
      <div className="applications-panel">

        <div className="applications-panel-header">
          <div>
            <h2>Submitted Applications</h2>
            <p>Review mentor registration requests.</p>
          </div>

          <span className="applications-total">
            {filteredApplications.length} applications
          </span>
        </div>

        {/* Search and Filter */}
        <div className="applications-toolbar">

          <div className="applications-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by name, email or expertise..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

        </div>

        {/* Table */}
        <div className="applications-table-wrapper">
          <table className="applications-table">

            <thead>
              <tr>
                <th>Mentor</th>
                <th>Expertise</th>
                <th>Experience</th>
                <th>Submitted Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="applications-empty">
                      <Clock size={30} />
                      <h3>Loading applications...</h3>
                      <p>Please wait while we fetch the records.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredApplications.length > 0 ? (
                filteredApplications.map((application) => (
                  <tr key={application.id}>

                    <td>
                      <div className="application-mentor">
                        <div className="application-avatar">
                          {(application.full_name || "M")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{application.full_name}</strong>
                          <span>{application.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{application.expertise || "—"}</td>

                    <td>
                      {application.experience_years ?? "—"} years
                    </td>

                    <td>
                      {formatDate(application.submitted_at)}
                    </td>

                    <td>
                      <span
                        className={`application-status ${
                          (application.status || "Pending").toLowerCase()
                        }`}
                      >
                        {application.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <div className="application-actions">

                        <button
                          type="button"
                          className="application-view-button"
                          title="View details"
                          onClick={() =>
                            setSelectedApplication(application)
                          }
                        >
                          <Eye size={16} />
                        </button>

                        {application.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              className="application-approve-button"
                              title="Approve"
                              disabled={reviewing}
                              onClick={() =>
                                updateStatus(
                                  application.id,
                                  "Approved"
                                )
                              }
                            >
                              <CheckCircle size={16} />
                            </button>

                            <button
                              type="button"
                              className="application-reject-button"
                              title="Reject"
                              disabled={reviewing}
                              onClick={() => {
                                setRejectingApplication(application);
                                setRejectionReason("");
                              }}
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="applications-empty">
                      <FileText size={35} />
                      <h3>No applications found</h3>

                      <p>
                        Applications submitted through Mentor Onboarding
                        will appear here.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div
          className="application-modal-overlay"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            className="application-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="application-modal-header">
              <div>
                <h2>Application Details</h2>
                <p>Review complete mentor information.</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="application-details-grid">

              {[
                ["Application ID", selectedApplication.id],
                ["Full Name", selectedApplication.full_name],
                ["Email", selectedApplication.email],
                ["Phone", selectedApplication.phone],
                ["Location", selectedApplication.location],
                ["Organization", selectedApplication.organization],
                ["Designation", selectedApplication.designation],
                [
                  "Experience",
                  `${selectedApplication.experience_years ?? "—"} years`,
                ],
                ["Expertise", selectedApplication.expertise],
                ["Skills", selectedApplication.skills],
                ["LinkedIn", selectedApplication.linkedin_url],
                ["Profile Photo", selectedApplication.profile_file_path],
                ["Resume", selectedApplication.resume_file_path],
                [
                  "Submitted Date",
                  formatDate(selectedApplication.submitted_at),
                ],
                ["Status", selectedApplication.status],
                [
                  "Reviewed Date",
                  formatDate(selectedApplication.reviewed_at),
                ],
              ].map(([label, value]) => (
                <div
                  className="application-detail-item"
                  key={label}
                >
                  <span>{label}</span>
                  <strong>{value || "—"}</strong>
                </div>
              ))}

              <div className="application-detail-item full">
                <span>Professional Bio</span>
                <strong>{selectedApplication.bio || "—"}</strong>
              </div>

              {selectedApplication.rejection_reason && (
                <div className="application-detail-item full">
                  <span>Rejection Reason</span>
                  <strong>
                    {selectedApplication.rejection_reason}
                  </strong>
                </div>
              )}

            </div>

            {selectedApplication.status === "Pending" && (
              <div className="application-modal-actions">

                <button
                  type="button"
                  className="application-modal-approve"
                  disabled={reviewing}
                  onClick={() =>
                    updateStatus(
                      selectedApplication.id,
                      "Approved"
                    )
                  }
                >
                  <CheckCircle size={16} />
                  Approve
                </button>

                <button
                  type="button"
                  className="application-modal-reject"
                  disabled={reviewing}
                  onClick={() => {
                    setRejectingApplication(selectedApplication);
                    setSelectedApplication(null);
                  }}
                >
                  <XCircle size={16} />
                  Reject
                </button>

              </div>
            )}

          </div>
        </div>
      )}

      {/* Reject Application Modal */}
      {rejectingApplication && (
        <div
          className="application-modal-overlay"
          onClick={() => {
            if (!reviewing) {
              setRejectingApplication(null);
            }
          }}
        >
          <div
            className="application-modal rejection-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="application-modal-header">
              <div>
                <h2>Reject Application</h2>

                <p>
                  Enter a reason for rejecting{" "}
                  {rejectingApplication.full_name}.
                </p>
              </div>

              <button
                type="button"
                disabled={reviewing}
                onClick={() => setRejectingApplication(null)}
              >
                <X size={21} />
              </button>
            </div>

            <label htmlFor="rejection-reason">
              Rejection Reason
            </label>

            <textarea
              id="rejection-reason"
              rows="4"
              placeholder="Enter the reason for rejection..."
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(event.target.value)
              }
            />

            <div className="application-modal-actions">

              <button
                type="button"
                className="application-cancel-button"
                disabled={reviewing}
                onClick={() => setRejectingApplication(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="application-modal-reject"
                disabled={!rejectionReason.trim() || reviewing}
                onClick={() =>
                  updateStatus(
                    rejectingApplication.id,
                    "Rejected",
                    rejectionReason.trim()
                  )
                }
              >
                {reviewing ? "Processing..." : "Confirm Rejection"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default MentorApplications;
