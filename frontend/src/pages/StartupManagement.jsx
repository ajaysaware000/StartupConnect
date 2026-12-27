
import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  X,
  Building2,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

import AddStartupForm from "../components/AddStartupForm";

import {
  getStartups,
  createStartup,
  updateStartup,
  updateStartupStatus,
  deleteStartup,
} from "../services/api";

import "./StartupManagement.css";


function StartupManagement() {

  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

  const [startups, setStartups] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);

  const [selectedStartup, setSelectedStartup] = useState(null);
  const [editingStartup, setEditingStartup] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editForm, setEditForm] = useState({
    name: "",
    founder: "",
    email: "",
    phone: "",
    sector: "",
    stage: "",
    location: "",
    establishment_date: "",
    website: "",
    description: "",
    document_name: "",
  });


  // ==========================================
  // LOAD STARTUPS FROM SUPABASE
  // ==========================================

  const loadStartups = async () => {

    try {
      setLoading(true);
      setError("");

      const response = await getStartups();

      setStartups(response.startups || []);

    } catch (err) {

      setError(
        err.message || "Unable to load startups."
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {
    loadStartups();
  }, []);


  // ==========================================
  // ADD STARTUP
  // ==========================================

  const handleAddStartup = async (formData) => {

    try {

      setError("");
      setSuccess("");

      const startupData = {
        name: formData.name.trim(),
        founder: formData.founder.trim(),
        email: formData.email.trim(),
        phone: formData.phone || null,
        sector: formData.sector,
        stage: formData.stage,
        location: formData.location,
        establishment_date:
          formData.establishmentDate || null,
        website: formData.website || null,
        description: formData.description,
        document_name: formData.documentName || null,
      };

      const response = await createStartup(startupData);

      if (response.startup) {

        setStartups((previous) => [
          response.startup,
          ...previous,
        ]);

      }

      setShowAddForm(false);

      setSuccess(
        "Startup registered successfully."
      );

    } catch (err) {

      setError(
        err.message || "Could not register startup."
      );

      throw err;

    }

  };


  // ==========================================
  // OPEN EDIT STARTUP FORM
  // ==========================================

  const handleEditClick = (startup) => {

    setEditingStartup(startup);

    setEditForm({
      name: startup.name || "",
      founder: startup.founder || "",
      email: startup.email || "",
      phone: startup.phone || "",
      sector: startup.sector || "",
      stage: startup.stage || "",
      location: startup.location || "",
      establishment_date:
        startup.establishment_date || "",
      website: startup.website || "",
      description: startup.description || "",
      document_name: startup.document_name || "",
    });

    setSelectedStartup(null);

    setError("");
    setSuccess("");

  };


  // ==========================================
  // HANDLE EDIT INPUT
  // ==========================================

  const handleEditChange = (event) => {

    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));

  };


  // ==========================================
  // SAVE UPDATED STARTUP
  // ==========================================

  const handleUpdateStartup = async (event) => {

    event.preventDefault();

    if (!editingStartup) return;

    try {

      setSubmitting(true);

      setError("");
      setSuccess("");

      const startupData = {
        name: editForm.name.trim(),
        founder: editForm.founder.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim() || null,
        sector: editForm.sector,
        stage: editForm.stage,
        location: editForm.location.trim(),
        establishment_date:
          editForm.establishment_date || null,
        website: editForm.website.trim() || null,
        description: editForm.description.trim(),
        document_name:
          editForm.document_name.trim() || null,
      };

      const response = await updateStartup(
        editingStartup.id,
        startupData
      );

      if (!response.startup) {
        throw new Error("Updated startup was not returned.");
      }

      setStartups((previous) =>
        previous.map((startup) =>
          startup.id === editingStartup.id
            ? response.startup
            : startup
        )
      );

      setEditingStartup(null);

      setSuccess(
        "Startup details updated successfully."
      );

    } catch (err) {

      setError(
        err.message || "Unable to update startup."
      );

    } finally {

      setSubmitting(false);

    }

  };


  // ==========================================
  // DELETE STARTUP
  // ==========================================

  const handleDeleteStartup = async (startup) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${startup.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {

      setError("");
      setSuccess("");

      await deleteStartup(startup.id);

      setStartups((previous) =>
        previous.filter(
          (item) => item.id !== startup.id
        )
      );

      if (selectedStartup?.id === startup.id) {
        setSelectedStartup(null);
      }

      setSuccess(
        "Startup deleted successfully."
      );

    } catch (err) {

      setError(
        err.message || "Unable to delete startup."
      );

    }

  };


  // ==========================================
  // UPDATE STARTUP STATUS
  // ==========================================

  const handleStatusUpdate = async (id, status) => {

    if (submitting) return;

    try {

      setSubmitting(true);

      setError("");
      setSuccess("");

      // Send status update to FastAPI
      const response = await updateStartupStatus(
        id,
        status
      );

      if (
        response.status !== "success" ||
        !response.startup
      ) {
        throw new Error(
          "Backend did not confirm the status update."
        );
      }

      // Update the startup in the table
      setStartups((previous) =>
        previous.map((startup) =>
          startup.id === id
            ? response.startup
            : startup
        )
      );

      // Update the currently opened modal
      setSelectedStartup(response.startup);

      setSuccess(
        `Startup status successfully changed to ${status}.`
      );

    } catch (err) {

      setError(
        err.message || "Unable to update startup status."
      );

    } finally {

      setSubmitting(false);

    }

  };


  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredStartups = useMemo(() => {

    return startups.filter((startup) => {

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (startup.name || "").toLowerCase().includes(search) ||
        (startup.founder || "").toLowerCase().includes(search) ||
        (startup.sector || "").toLowerCase().includes(search) ||
        (startup.email || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        startup.status === statusFilter;

      return matchesSearch && matchesStatus;

    });

  }, [startups, searchTerm, statusFilter]);


  // ==========================================
  // STATISTICS
  // ==========================================

  const totalStartups = startups.length;

  const approvedStartups = startups.filter(
    (startup) => startup.status === "Approved"
  ).length;

  const pendingStartups = startups.filter(
    (startup) => startup.status === "Pending"
  ).length;

  const underReviewStartups = startups.filter(
    (startup) => startup.status === "Under Review"
  ).length;


  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = (value) => {

    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  };


  // ==========================================
  // STATUS CLASS
  // ==========================================

  const getStatusClass = (status) => {

    switch (status) {

      case "Approved":
        return "approved";

      case "Rejected":
        return "rejected";

      case "Under Review":
        return "under-review";

      default:
        return "pending";

    }

  };


  // ==========================================
  // PAGE UI
  // ==========================================

  return (

    <div className="startup-management">

      {/* PAGE HEADING */}

      <div className="startup-page-heading">

        <div>
          <h1>Startup Management</h1>

          <p>
            Manage, monitor and track registered startups.
          </p>
        </div>

        <div className="startup-heading-actions">

          <button
            className="refresh-button"
            onClick={loadStartups}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="add-startup-button"
            onClick={() => {
              setShowAddForm(true);
              setError("");
              setSuccess("");
            }}
            type="button"
          >
            <Plus size={17} />
            Add Startup
          </button>

        </div>

      </div>


      {/* ALERT MESSAGES */}

      {error && (

        <div className="startup-alert error-alert">

          <AlertCircle size={17} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>

        </div>

      )}

      {success && (

        <div className="startup-alert success-alert">

          <CheckCircle size={17} />

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
          >
            <X size={16} />
          </button>

        </div>

      )}


      {/* STATISTICS CARDS */}

      <div className="startup-statistics">

        <div className="startup-stat-card">

          <div className="startup-stat-icon">
            <Building2 size={21} />
          </div>

          <div>
            <h3>{totalStartups}</h3>
            <p>Total Startups</p>
          </div>

        </div>


        <div className="startup-stat-card">

          <div className="startup-stat-icon">
            <CheckCircle size={21} />
          </div>

          <div>
            <h3>{approvedStartups}</h3>
            <p>Approved</p>
          </div>

        </div>


        <div className="startup-stat-card">

          <div className="startup-stat-icon">
            <Clock size={21} />
          </div>

          <div>
            <h3>{pendingStartups}</h3>
            <p>Pending</p>
          </div>

        </div>


        <div className="startup-stat-card">

          <div className="startup-stat-icon">
            <Users size={21} />
          </div>

          <div>
            <h3>{underReviewStartups}</h3>
            <p>Under Review</p>
          </div>

        </div>

      </div>


      {/* STARTUP DIRECTORY */}

      <div className="startup-directory">

        <div className="startup-toolbar">

          <div>
            <h2>Registered Startups</h2>

            <p>
              {filteredStartups.length} startup(s) found
            </p>
          </div>


          <div className="startup-toolbar-controls">

            <div className="startup-search-box">

              <Search size={17} />

              <input
                type="text"
                placeholder="Search startups..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />

            </div>


            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Under Review">Under Review</option>
              <option value="Rejected">Rejected</option>
            </select>

          </div>

        </div>


        {/* STARTUP TABLE */}

        <div className="startup-management-table-wrapper">

          <table className="startup-management-table">

            <thead>

              <tr>
                <th>Startup Name</th>
                <th>Founder</th>
                <th>Sector</th>
                <th>Stage</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>

            </thead>


            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="7" className="startup-empty-state">
                    Loading startups...
                  </td>
                </tr>

              ) : filteredStartups.length === 0 ? (

                <tr>
                  <td colSpan="7" className="startup-empty-state">
                    No startups found.
                  </td>
                </tr>

              ) : (

                filteredStartups.map((startup) => (

                  <tr key={startup.id}>

                    <td>
                      <strong>{startup.name}</strong>
                    </td>

                    <td>{startup.founder}</td>

                    <td>{startup.sector}</td>

                    <td>{startup.stage}</td>

                    <td>
                      {formatDate(startup.created_at)}
                    </td>

                    <td>

                      <span
                        className={`startup-status ${getStatusClass(
                          startup.status
                        )}`}
                      >
                        {startup.status}
                      </span>

                    </td>

                    <td>

                      <div className="startup-row-actions">

                        <button
                          type="button"
                          title="View startup"
                          onClick={() => {
                            setSelectedStartup(startup);
                            setError("");
                          }}
                        >
                          <Eye size={16} />
                        </button>


                        <button
                          type="button"
                          title="Edit startup"
                          onClick={() =>
                            handleEditClick(startup)
                          }
                        >
                          <Edit size={16} />
                        </button>


                        <button
                          type="button"
                          title="Delete startup"
                          onClick={() =>
                            handleDeleteStartup(startup)
                          }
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


      {/* ======================================
          ADD STARTUP MODAL
      ====================================== */}

      {showAddForm && (

        <div className="startup-modal-overlay">

          <div className="startup-details-modal">

            <div className="startup-modal-header">

              <h2>Register New Startup</h2>

              <button
                type="button"
                onClick={() => setShowAddForm(false)}
              >
                <X size={20} />
              </button>

            </div>

            <AddStartupForm
              onAddStartup={handleAddStartup}
              onCancel={() => setShowAddForm(false)}
            />

          </div>

        </div>

      )}


      {/* ======================================
          EDIT STARTUP MODAL
      ====================================== */}

      {editingStartup && (

        <div className="startup-modal-overlay">

          <div className="startup-details-modal edit-startup-modal">

            <div className="startup-modal-header">

              <h2>Edit Startup Details</h2>

              <button
                type="button"
                onClick={() => setEditingStartup(null)}
                disabled={submitting}
              >
                <X size={20} />
              </button>

            </div>


            <form onSubmit={handleUpdateStartup}>

              <div className="startup-edit-grid">

                <label>
                  Startup Name

                  <input
                    name="name"
                    value={editForm.name}
                    onChange={handleEditChange}
                    required
                    minLength="2"
                  />
                </label>


                <label>
                  Founder Name

                  <input
                    name="founder"
                    value={editForm.founder}
                    onChange={handleEditChange}
                    required
                    minLength="2"
                  />
                </label>


                <label>
                  Email

                  <input
                    type="email"
                    name="email"
                    value={editForm.email}
                    onChange={handleEditChange}
                    required
                  />
                </label>


                <label>
                  Phone

                  <input
                    name="phone"
                    value={editForm.phone}
                    onChange={handleEditChange}
                  />
                </label>


                <label>
                  Sector

                  <input
                    name="sector"
                    value={editForm.sector}
                    onChange={handleEditChange}
                    required
                  />
                </label>


                <label>
                  Startup Stage

                  <input
                    name="stage"
                    value={editForm.stage}
                    onChange={handleEditChange}
                    required
                  />
                </label>


                <label>
                  Location

                  <input
                    name="location"
                    value={editForm.location}
                    onChange={handleEditChange}
                    required
                  />
                </label>


                <label>
                  Establishment Date

                  <input
                    type="date"
                    name="establishment_date"
                    value={editForm.establishment_date}
                    onChange={handleEditChange}
                  />
                </label>


                <label>
                  Website

                  <input
                    type="url"
                    name="website"
                    value={editForm.website}
                    onChange={handleEditChange}
                  />
                </label>


                <label>
                  Document Filename

                  <input
                    name="document_name"
                    value={editForm.document_name}
                    onChange={handleEditChange}
                  />
                </label>


                <label className="edit-description-field">
                  Description

                  <textarea
                    name="description"
                    value={editForm.description}
                    onChange={handleEditChange}
                    required
                    rows="4"
                  />

                </label>

              </div>


              <div className="startup-modal-actions">

                <button
                  type="button"
                  className="cancel-startup-button"
                  onClick={() => setEditingStartup(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="add-startup-button"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* ======================================
          VIEW STARTUP DETAILS MODAL
      ====================================== */}

      {selectedStartup && (

        <div className="startup-modal-overlay">

          <div className="startup-details-modal">

            <div className="startup-modal-header">

              <h2>Startup Details</h2>

              <button
                type="button"
                onClick={() => setSelectedStartup(null)}
                disabled={submitting}
              >
                <X size={20} />
              </button>

            </div>


            <div className="startup-details-content">

              <h3>{selectedStartup.name}</h3>

              <p>
                <strong>Founder:</strong>{" "}
                {selectedStartup.founder}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {selectedStartup.email}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {selectedStartup.phone || "—"}
              </p>

              <p>
                <strong>Sector:</strong>{" "}
                {selectedStartup.sector}
              </p>

              <p>
                <strong>Stage:</strong>{" "}
                {selectedStartup.stage}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {selectedStartup.location}
              </p>

              <p>
                <strong>Establishment Date:</strong>{" "}
                {formatDate(selectedStartup.establishment_date)}
              </p>

              <p>
                <strong>Website:</strong>{" "}
                {selectedStartup.website || "—"}
              </p>

              <p>
                <strong>Description:</strong>{" "}
                {selectedStartup.description}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`startup-status ${getStatusClass(
                    selectedStartup.status
                  )}`}
                >
                  {selectedStartup.status}
                </span>
              </p>

            </div>


            {/* STATUS ACTION BUTTONS */}

            <div className="startup-modal-actions">

              <button
                type="button"
                className="cancel-startup-button"
                onClick={() =>
                  handleStatusUpdate(
                    selectedStartup.id,
                    "Under Review"
                  )
                }
                disabled={
                  submitting ||
                  selectedStartup.status === "Under Review"
                }
              >
                {submitting ? "Updating..." : "Under Review"}
              </button>


              <button
                type="button"
                className="cancel-startup-button reject-button"
                onClick={() =>
                  handleStatusUpdate(
                    selectedStartup.id,
                    "Rejected"
                  )
                }
                disabled={
                  submitting ||
                  selectedStartup.status === "Rejected"
                }
              >
                Reject
              </button>


              <button
                type="button"
                className="add-startup-button"
                onClick={() =>
                  handleStatusUpdate(
                    selectedStartup.id,
                    "Approved"
                  )
                }
                disabled={
                  submitting ||
                  selectedStartup.status === "Approved"
                }
              >
                Approve
              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}

export default StartupManagement;
