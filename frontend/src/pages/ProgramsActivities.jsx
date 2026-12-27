
import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  Search,
  BookOpen,
  Users,
  MapPin,
  Eye,
  Pencil,
  Trash2,
  X,
  Clock,
} from "lucide-react";

import {
  getPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
} from "../services/api";

import "./ProgramsActivities.css";

function ProgramsActivities() {
  const [programs, setPrograms] = useState([]);
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [viewProgram, setViewProgram] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    program_type: "Workshop",
    description: "",
    start_date: "",
    end_date: "",
    location: "",
    capacity: "",
    status: "Upcoming",
  });

  // ==========================================
  // LOAD PROGRAMS FROM BACKEND
  // ==========================================

  const loadPrograms = async () => {
    try {
      setError("");

      const response = await getPrograms();

      const programList = Array.isArray(response)
        ? response
        : response.programs || [];

      setPrograms(programList);
    } catch (err) {
      console.error("Error loading programs:", err);
      setError(err.message || "Unable to load programs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrograms();
  }, []);

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      title: "",
      program_type: "Workshop",
      description: "",
      start_date: "",
      end_date: "",
      location: "",
      capacity: "",
      status: "Upcoming",
    });

    setSelectedProgram(null);
    setShowForm(false);
  };

  // ==========================================
  // CREATE / UPDATE PROGRAM
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.start_date) {
      alert("Please enter the program title and start date.");
      return;
    }

    if (
      formData.end_date &&
      formData.end_date < formData.start_date
    ) {
      alert("End date cannot be earlier than start date.");
      return;
    }

    const programData = {
      title: formData.title.trim(),
      program_type: formData.program_type,
      description: formData.description.trim() || null,
      start_date: formData.start_date,
      end_date: formData.end_date || null,
      location: formData.location.trim() || null,
      capacity: formData.capacity
        ? Number(formData.capacity)
        : null,
      status: formData.status,
    };

    try {
      setSaving(true);
      setError("");

      if (selectedProgram) {
        await updateProgram(selectedProgram.id, programData);
        alert("Program updated successfully!");
      } else {
        await createProgram(programData);
        alert("Program created successfully!");
      }

      await loadPrograms();
      resetForm();
    } catch (err) {
      console.error("Error saving program:", err);
      setError(err.message || "Unable to save program.");
      alert(`Operation failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // VIEW PROGRAM
  // ==========================================

  const handleView = (program) => {
    setViewProgram(program);
  };

  // ==========================================
  // EDIT PROGRAM
  // ==========================================

  const handleEdit = (program) => {
    setFormData({
      title: program.title || "",
      program_type: program.program_type || "Workshop",
      description: program.description || "",
      start_date: program.start_date || "",
      end_date: program.end_date || "",
      location: program.location || "",
      capacity: program.capacity ?? "",
      status: program.status || "Upcoming",
    });

    setSelectedProgram(program);
    setShowForm(true);
    setViewProgram(null);
  };

  // ==========================================
  // DELETE PROGRAM
  // ==========================================

  const handleDelete = async (program) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${program.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteProgram(program.id);

      await loadPrograms();

      if (viewProgram?.id === program.id) {
        setViewProgram(null);
      }

      alert("Program deleted successfully!");
    } catch (err) {
      console.error("Error deleting program:", err);
      setError(err.message || "Unable to delete program.");
      alert(`Delete failed: ${err.message}`);
    }
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const today = new Date().toISOString().slice(0, 10);

  const upcomingPrograms = programs.filter(
    (program) =>
      program.start_date >= today &&
      program.status !== "Cancelled"
  ).length;

  const totalCapacity = programs.reduce(
    (total, program) =>
      total + Number(program.capacity || 0),
    0
  );

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredPrograms = programs.filter((program) =>
    (program.title || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="programs-page">

      {/* HEADER */}
      <div className="programs-header">
        <div>
          <h1>Programs & Activities</h1>
          <p>
            Manage startup development programs, workshops,
            training sessions and events.
          </p>
        </div>

        <button
          className="program-add-btn"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setSelectedProgram(null);
              setFormData({
                title: "",
                program_type: "Workshop",
                description: "",
                start_date: "",
                end_date: "",
                location: "",
                capacity: "",
                status: "Upcoming",
              });
              setShowForm(true);
            }
          }}
        >
          <Plus size={18} />
          Create Program
        </button>
      </div>

      {/* STATISTICS */}
      <div className="program-stats">

        <div className="program-stat-card">
          <BookOpen />
          <div>
            <h3>{programs.length}</h3>
            <p>Total Programs</p>
          </div>
        </div>

        <div className="program-stat-card">
          <CalendarDays />
          <div>
            <h3>{upcomingPrograms}</h3>
            <p>Upcoming Programs</p>
          </div>
        </div>

        <div className="program-stat-card">
          <Users />
          <div>
            <h3>{totalCapacity}</h3>
            <p>Total Capacity</p>
          </div>
        </div>

      </div>

      {/* CREATE / EDIT FORM */}
      {showForm && (
        <form
          className="program-form"
          onSubmit={handleSubmit}
        >
          <h2>
            {selectedProgram
              ? "Update Program"
              : "Create New Program"}
          </h2>

          <label>Program Title</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter program title"
            required
          />

          <label>Program Type</label>
          <select
            name="program_type"
            value={formData.program_type}
            onChange={handleChange}
          >
            <option>Workshop</option>
            <option>Training</option>
            <option>Bootcamp</option>
            <option>Seminar</option>
            <option>Networking Event</option>
            <option>Other</option>
          </select>

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the program"
          />

          <div className="program-form-grid">

            <div>
              <label>Start Date</label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>End Date</label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
              />
            </div>

            <div>
              <label>Location</label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter location"
              />
            </div>

            <div>
              <label>Participant Capacity</label>
              <input
                type="number"
                min="1"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="Enter capacity"
              />
            </div>

          </div>

          <label>Program Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option>Upcoming</option>
            <option>Ongoing</option>
            <option>Completed</option>
            <option>Cancelled</option>
          </select>

          <div className="program-form-actions">

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : selectedProgram
                  ? "Update Program"
                  : "Save Program"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
            >
              Cancel
            </button>

          </div>
        </form>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          style={{
            color: "#b91c1c",
            background: "#fee2e2",
            padding: "12px",
            borderRadius: "8px",
            marginBottom: "16px",
          }}
        >
          {error}

          <button
            type="button"
            onClick={loadPrograms}
            style={{ marginLeft: "12px" }}
          >
            Retry
          </button>
        </div>
      )}

      {/* PROGRAM LIST */}
      <div className="program-list-section">

        <div className="program-list-header">
          <h2>All Programs</h2>

          <div className="program-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search programs..."
            />
          </div>
        </div>

        {loading ? (
          <div className="program-empty">
            <p>Loading programs from database...</p>
          </div>
        ) : filteredPrograms.length === 0 ? (
          <div className="program-empty">
            <CalendarDays size={40} />
            <h3>No programs found</h3>
            <p>
              {search
                ? "No programs match your search."
                : "Create your first program to get started."}
            </p>
          </div>
        ) : (

          <div className="program-cards">

            {filteredPrograms.map((program) => (
              <div
                className="program-card"
                key={program.id}
              >

                <span className="program-type">
                  {program.program_type}
                </span>

                {/* ACTION ICONS */}
                <div className="program-card-actions">

                  <button
                    type="button"
                    title="View Program"
                    aria-label="View Program"
                    onClick={() => handleView(program)}
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    type="button"
                    title="Edit Program"
                    aria-label="Edit Program"
                    onClick={() => handleEdit(program)}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    title="Delete Program"
                    aria-label="Delete Program"
                    onClick={() => handleDelete(program)}
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

                <h3>{program.title}</h3>

                <p>
                  {program.description ||
                    "No description provided."}
                </p>

                <div className="program-detail">
                  <CalendarDays size={15} />
                  {program.start_date}
                  {program.end_date &&
                    ` – ${program.end_date}`}
                </div>

                <div className="program-detail">
                  <MapPin size={15} />
                  {program.location ||
                    "Location not specified"}
                </div>

                <div className="program-detail">
                  <Users size={15} />
                  Capacity: {program.capacity || "Not specified"}
                </div>

                <div className="program-detail">
                  <Clock size={15} />
                  Status: {program.status || "Upcoming"}
                </div>

              </div>
            ))}

          </div>
        )}

      </div>

      {/* VIEW PROGRAM DETAILS MODAL */}
      {viewProgram && (
        <div
          className="program-modal-overlay"
          onClick={() => setViewProgram(null)}
        >
          <div
            className="program-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="program-modal-header">
              <h2>Program Details</h2>

              <button
                type="button"
                onClick={() => setViewProgram(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <span className="program-type">
              {viewProgram.program_type}
            </span>

            <h3>{viewProgram.title}</h3>

            <p>
              {viewProgram.description ||
                "No description provided."}
            </p>

            <div className="program-detail">
              <CalendarDays size={16} />
              Start Date: {viewProgram.start_date}
            </div>

            <div className="program-detail">
              <CalendarDays size={16} />
              End Date: {viewProgram.end_date || "Not specified"}
            </div>

            <div className="program-detail">
              <MapPin size={16} />
              Location: {viewProgram.location || "Not specified"}
            </div>

            <div className="program-detail">
              <Users size={16} />
              Capacity: {viewProgram.capacity || "Not specified"}
            </div>

            <div className="program-detail">
              <Clock size={16} />
              Status: {viewProgram.status || "Upcoming"}
            </div>

            <div className="program-modal-actions">
              <button
                type="button"
                onClick={() => handleEdit(viewProgram)}
              >
                <Pencil size={16} />
                Edit Program
              </button>

              <button
                type="button"
                onClick={() => setViewProgram(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default ProgramsActivities;
