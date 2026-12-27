
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  X,
  Users,
  CheckCircle,
  Clock,
  UserCheck,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

import {
  getMentors,
  createMentor,
  updateMentor,
  deleteMentor,
  updateMentorVerification,
  updateMentorAvailability,
} from "../services/api";

import "./MentorManagement.css";

const initialForm = {
  full_name: "",
  email: "",
  phone: "",
  expertise: "",
  experience_years: 0,
  organization: "",
  designation: "",
  location: "",
  bio: "",
  linkedin_url: "",
};

function MentorManagement() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [updatingAvailability, setUpdatingAvailability] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingMentor, setEditingMentor] = useState(null);
  const [selectedMentor, setSelectedMentor] = useState(null);

  const [formData, setFormData] = useState(initialForm);

  const [searchTerm, setSearchTerm] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // LOAD MENTORS
  // ==========================================

  const loadMentors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      console.log("Loading mentors...");

      const response = await getMentors();

      console.log("Mentors API response:", response);

      setMentors(
        Array.isArray(response?.mentors) ? response.mentors : []
      );
    } catch (err) {
      console.error("Mentor loading error:", err);

      setMentors([]);
      setError(
        err.message ||
          "Unable to load mentors. Please check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMentors();
  }, [loadMentors]);

  // ==========================================
  // FORM INPUT
  // ==========================================

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // OPEN ADD FORM
  // ==========================================

  const openAddForm = () => {
    setEditingMentor(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ==========================================
  // OPEN EDIT FORM
  // ==========================================

  const openEditForm = (mentor) => {
    setEditingMentor(mentor);

    setFormData({
      full_name: mentor.full_name || "",
      email: mentor.email || "",
      phone: mentor.phone || "",
      expertise: mentor.expertise || "",
      experience_years: mentor.experience_years ?? 0,
      organization: mentor.organization || "",
      designation: mentor.designation || "",
      location: mentor.location || "",
      bio: mentor.bio || "",
      linkedin_url: mentor.linkedin_url || "",
    });

    setSelectedMentor(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // ==========================================
  // SAVE MENTOR
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const mentorData = {
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || null,
        expertise: formData.expertise.trim(),
        experience_years: Number(formData.experience_years),
        organization: formData.organization.trim() || null,
        designation: formData.designation.trim() || null,
        location: formData.location.trim() || null,
        bio: formData.bio.trim() || null,
        linkedin_url: formData.linkedin_url.trim() || null,
      };

      if (
        !mentorData.full_name ||
        !mentorData.email ||
        !mentorData.expertise
      ) {
        throw new Error("Please complete all required fields.");
      }

      if (
        !Number.isInteger(mentorData.experience_years) ||
        mentorData.experience_years < 0
      ) {
        throw new Error("Experience must be a valid non-negative number.");
      }

      if (editingMentor) {
        const response = await updateMentor(
          editingMentor.id,
          mentorData
        );

        if (!response?.mentor) {
          throw new Error("Updated mentor was not returned by the server.");
        }

        setMentors((previous) =>
          previous.map((mentor) =>
            mentor.id === editingMentor.id
              ? response.mentor
              : mentor
          )
        );

        setSuccess("Mentor updated successfully.");
      } else {
        const response = await createMentor(mentorData);

        if (!response?.mentor) {
          throw new Error("New mentor was not returned by the server.");
        }

        setMentors((previous) => [
          response.mentor,
          ...previous,
        ]);

        setSuccess("Mentor registered successfully.");
      }

      setShowForm(false);
      setEditingMentor(null);
      setFormData(initialForm);
    } catch (err) {
      console.error("Save mentor error:", err);
      setError(err.message || "Unable to save mentor.");
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // DELETE MENTOR
  // ==========================================

  const handleDeleteMentor = async (mentor) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${mentor.full_name}?`
    );

    if (!confirmed || deletingId !== null) return;

    try {
      setDeletingId(mentor.id);
      setError("");
      setSuccess("");

      await deleteMentor(mentor.id);

      setMentors((previous) =>
        previous.filter((item) => item.id !== mentor.id)
      );

      if (selectedMentor?.id === mentor.id) {
        setSelectedMentor(null);
      }

      setSuccess("Mentor deleted successfully.");
    } catch (err) {
      console.error("Delete mentor error:", err);
      setError(err.message || "Unable to delete mentor.");
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================
  // UPDATE VERIFICATION
  // ==========================================

  const handleVerificationUpdate = async (id, status) => {
    if (submitting) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await updateMentorVerification(id, status);

      if (!response?.mentor) {
        throw new Error("Verification update was not confirmed.");
      }

      setMentors((previous) =>
        previous.map((mentor) =>
          mentor.id === id ? response.mentor : mentor
        )
      );

      setSelectedMentor(response.mentor);
      setSuccess(`Mentor verification changed to ${status}.`);
    } catch (err) {
      console.error("Verification update error:", err);
      setError(err.message || "Unable to update verification.");
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // UPDATE AVAILABILITY
  // ==========================================

  const handleAvailabilityUpdate = async (id, status) => {
    if (updatingAvailability) return;

    try {
      setUpdatingAvailability(true);
      setError("");
      setSuccess("");

      const response = await updateMentorAvailability(id, status);

      if (!response?.mentor) {
        throw new Error("Availability update was not confirmed.");
      }

      setMentors((previous) =>
        previous.map((mentor) =>
          mentor.id === id ? response.mentor : mentor
        )
      );

      setSelectedMentor((previous) =>
        previous?.id === id ? response.mentor : previous
      );

      setSuccess(`Mentor availability changed to ${status}.`);
    } catch (err) {
      console.error("Availability update error:", err);
      setError(err.message || "Unable to update availability.");
    } finally {
      setUpdatingAvailability(false);
    }
  };

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredMentors = useMemo(() => {
    return mentors.filter((mentor) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (mentor.full_name || "").toLowerCase().includes(search) ||
        (mentor.email || "").toLowerCase().includes(search) ||
        (mentor.expertise || "").toLowerCase().includes(search) ||
        (mentor.organization || "").toLowerCase().includes(search);

      const matchesVerification =
        verificationFilter === "All" ||
        mentor.verification_status === verificationFilter;

      const matchesAvailability =
        availabilityFilter === "All" ||
        mentor.availability_status === availabilityFilter;

      return (
        matchesSearch &&
        matchesVerification &&
        matchesAvailability
      );
    });
  }, [
    mentors,
    searchTerm,
    verificationFilter,
    availabilityFilter,
  ]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalMentors = mentors.length;

  const verifiedMentors = mentors.filter(
    (mentor) => mentor.verification_status === "Verified"
  ).length;

  const pendingMentors = mentors.filter(
    (mentor) => mentor.verification_status === "Pending"
  ).length;

  const availableMentors = mentors.filter(
    (mentor) => mentor.availability_status === "Available"
  ).length;

  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // STATUS CLASSES
  // ==========================================

  const getVerificationClass = (status) => {
    switch (status) {
      case "Verified":
        return "verified";
      case "Rejected":
        return "rejected";
      default:
        return "pending";
    }
  };

  const getAvailabilityClass = (status) => {
    switch (status) {
      case "Available":
        return "available";
      case "Busy":
        return "busy";
      default:
        return "unavailable";
    }
  };

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="mentor-management">

      {/* PAGE HEADER */}

      <div className="mentor-page-heading">
        <div>
          <h1>Mentor Management</h1>
          <p>
            Manage mentor profiles, expertise, verification and availability.
          </p>
        </div>

        <div className="mentor-heading-actions">
          <button
            type="button"
            className="mentor-refresh-button"
            onClick={loadMentors}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            className="mentor-add-button"
            onClick={openAddForm}
          >
            <Plus size={17} />
            Add Mentor
          </button>
        </div>
      </div>

      {/* ALERTS */}

      {error && (
        <div className="mentor-alert mentor-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="mentor-alert mentor-success">
          <CheckCircle size={17} />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="mentor-statistics">
        <div className="mentor-stat-card">
          <div className="mentor-stat-icon">
            <Users size={21} />
          </div>
          <div>
            <h3>{totalMentors}</h3>
            <p>Total Mentors</p>
          </div>
        </div>

        <div className="mentor-stat-card">
          <div className="mentor-stat-icon">
            <UserCheck size={21} />
          </div>
          <div>
            <h3>{verifiedMentors}</h3>
            <p>Verified Mentors</p>
          </div>
        </div>

        <div className="mentor-stat-card">
          <div className="mentor-stat-icon">
            <Clock size={21} />
          </div>
          <div>
            <h3>{pendingMentors}</h3>
            <p>Pending Verification</p>
          </div>
        </div>

        <div className="mentor-stat-card">
          <div className="mentor-stat-icon">
            <CheckCircle size={21} />
          </div>
          <div>
            <h3>{availableMentors}</h3>
            <p>Available Mentors</p>
          </div>
        </div>
      </div>

      {/* MENTOR DIRECTORY */}

      <div className="mentor-directory">
        <div className="mentor-toolbar">
          <div>
            <h2>Mentor Directory</h2>
            <p>{filteredMentors.length} mentor(s) found</p>
          </div>

          <div className="mentor-toolbar-controls">
            <div className="mentor-search-box">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search mentors..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>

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

        {/* MENTOR TABLE */}

        <div className="mentor-table-wrapper">
          <table className="mentor-table">
            <thead>
              <tr>
                <th>Mentor Name</th>
                <th>Expertise</th>
                <th>Organization</th>
                <th>Experience</th>
                <th>Availability</th>
                <th>Verification</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="mentor-empty">
                    Loading mentors...
                  </td>
                </tr>
              ) : filteredMentors.length === 0 ? (
                <tr>
                  <td colSpan="7" className="mentor-empty">
                    No mentors found. Click Add Mentor to register one.
                  </td>
                </tr>
              ) : (
                filteredMentors.map((mentor) => (
                  <tr key={mentor.id}>
                    <td>
                      <div className="mentor-name-cell">
                        <strong>{mentor.full_name}</strong>
                        <span>{mentor.email}</span>
                      </div>
                    </td>

                    <td>{mentor.expertise}</td>
                    <td>{mentor.organization || "—"}</td>
                    <td>{mentor.experience_years} years</td>

                    <td>
                      <span
                        className={`mentor-badge ${getAvailabilityClass(
                          mentor.availability_status
                        )}`}
                      >
                        {mentor.availability_status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`mentor-badge ${getVerificationClass(
                          mentor.verification_status
                        )}`}
                      >
                        {mentor.verification_status}
                      </span>
                    </td>

                    <td>
                      <div className="mentor-row-actions">
                        <button
                          type="button"
                          title="View mentor"
                          onClick={() => {
                            setSelectedMentor(mentor);
                            setError("");
                          }}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit mentor"
                          onClick={() => openEditForm(mentor)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete mentor"
                          onClick={() => handleDeleteMentor(mentor)}
                          disabled={deletingId === mentor.id}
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
      </div>

      {/* ADD / EDIT MENTOR MODAL */}

      {showForm && (
        <div className="mentor-modal-overlay">
          <div className="mentor-modal mentor-form-modal">
            <div className="mentor-modal-header">
              <div>
                <h2>
                  {editingMentor ? "Edit Mentor" : "Register New Mentor"}
                </h2>
                <p>Enter the mentor's professional information.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={submitting}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mentor-form-grid">
                <label>
                  Full Name *
                  <input
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleInputChange}
                    placeholder="Enter mentor name"
                    required
                    minLength="2"
                  />
                </label>

                <label>
                  Email Address *
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="mentor@example.com"
                    required
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                  />
                </label>

                <label>
                  Area of Expertise *
                  <input
                    name="expertise"
                    value={formData.expertise}
                    onChange={handleInputChange}
                    placeholder="AI, Finance, Marketing..."
                    required
                  />
                </label>

                <label>
                  Experience (Years) *
                  <input
                    type="number"
                    name="experience_years"
                    value={formData.experience_years}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                    required
                  />
                </label>

                <label>
                  Organization
                  <input
                    name="organization"
                    value={formData.organization}
                    onChange={handleInputChange}
                    placeholder="Current organization"
                  />
                </label>

                <label>
                  Designation
                  <input
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    placeholder="Senior Consultant"
                  />
                </label>

                <label>
                  Location
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="City, State"
                  />
                </label>

                <label className="mentor-full-width">
                  LinkedIn Profile
                  <input
                    type="url"
                    name="linkedin_url"
                    value={formData.linkedin_url}
                    onChange={handleInputChange}
                    placeholder="https://www.linkedin.com/in/..."
                  />
                </label>

                <label className="mentor-full-width">
                  Professional Bio
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Write about the mentor's experience and achievements..."
                  />
                </label>
              </div>

              <div className="mentor-modal-actions">
                <button
                  type="button"
                  className="mentor-cancel-button"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="mentor-submit-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingMentor
                      ? "Save Changes"
                      : "Register Mentor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MENTOR DETAILS MODAL */}

      {selectedMentor && (
        <div className="mentor-modal-overlay">
          <div className="mentor-modal mentor-details-modal">
            <div className="mentor-modal-header">
              <div>
                <h2>Mentor Profile</h2>
                <p>Complete mentor information</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                disabled={submitting || updatingAvailability}
                aria-label="Close profile"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mentor-profile-content">
              <h3>{selectedMentor.full_name}</h3>

              <p><strong>Email:</strong> {selectedMentor.email}</p>
              <p><strong>Phone:</strong> {selectedMentor.phone || "—"}</p>
              <p><strong>Expertise:</strong> {selectedMentor.expertise}</p>
              <p>
                <strong>Experience:</strong>{" "}
                {selectedMentor.experience_years} years
              </p>
              <p>
                <strong>Organization:</strong>{" "}
                {selectedMentor.organization || "—"}
              </p>
              <p>
                <strong>Designation:</strong>{" "}
                {selectedMentor.designation || "—"}
              </p>
              <p>
                <strong>Location:</strong>{" "}
                {selectedMentor.location || "—"}
              </p>
              <p>
                <strong>Bio:</strong>{" "}
                {selectedMentor.bio || "No bio provided."}
              </p>
              <p>
                <strong>Registered:</strong>{" "}
                {formatDate(selectedMentor.created_at)}
              </p>

              {selectedMentor.linkedin_url && (
                <a
                  href={selectedMentor.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mentor-linkedin-link"
                >
                  <ExternalLink size={16} />
                  View LinkedIn Profile
                </a>
              )}

              <div className="mentor-profile-status">
                <p>
                  <strong>Verification:</strong>{" "}
                  <span
                    className={`mentor-badge ${getVerificationClass(
                      selectedMentor.verification_status
                    )}`}
                  >
                    {selectedMentor.verification_status}
                  </span>
                </p>

                <p>
                  <strong>Availability:</strong>{" "}
                  <span
                    className={`mentor-badge ${getAvailabilityClass(
                      selectedMentor.availability_status
                    )}`}
                  >
                    {selectedMentor.availability_status}
                  </span>
                </p>
              </div>
            </div>

            {/* VERIFICATION ACTIONS */}

            <div className="mentor-modal-actions mentor-verification-actions">
              <button
                type="button"
                className="mentor-review-button"
                onClick={() =>
                  handleVerificationUpdate(selectedMentor.id, "Pending")
                }
                disabled={
                  submitting ||
                  selectedMentor.verification_status === "Pending"
                }
              >
                Pending
              </button>

              <button
                type="button"
                className="mentor-reject-button"
                onClick={() =>
                  handleVerificationUpdate(selectedMentor.id, "Rejected")
                }
                disabled={
                  submitting ||
                  selectedMentor.verification_status === "Rejected"
                }
              >
                Reject
              </button>

              <button
                type="button"
                className="mentor-submit-button"
                onClick={() =>
                  handleVerificationUpdate(selectedMentor.id, "Verified")
                }
                disabled={
                  submitting ||
                  selectedMentor.verification_status === "Verified"
                }
              >
                Verify Mentor
              </button>
            </div>

            {/* AVAILABILITY ACTIONS */}

            <div className="mentor-availability-actions">
              <label>Mentor Availability</label>

              <select
                value={selectedMentor.availability_status}
                disabled={updatingAvailability}
                onChange={(event) =>
                  handleAvailabilityUpdate(
                    selectedMentor.id,
                    event.target.value
                  )
                }
              >
                <option value="Available">Available</option>
                <option value="Busy">Busy</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MentorManagement;
