
import React, { useEffect, useState } from "react";
import {
  Target,
  TrendingUp,
  CheckCircle,
  Clock,
  Plus,
  Search,
  CalendarDays,
  Building2,
  Pencil,
  Trash2,
  RefreshCw,
} from "lucide-react";

import {
  getStartupProgress,
  createStartupProgress,
  updateStartupProgress,
  deleteStartupProgress,
} from "../services/api";

import "./StartupProgress.css";

function StartupProgress() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    sector: "",
    goal: "",
    progress: 0,
    status: "Not Started",
    deadline: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  // FETCH STARTUP PROGRESS FROM BACKEND
  const fetchProgress = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStartupProgress();

      const records = response.startup_progress || [];

      const formattedRecords = records.map((item) => ({
        id: item.id,
        name: item.startup_name,
        sector: item.sector || "",
        goal: item.current_goal,
        progress: Number(item.progress_percentage || 0),
        status: item.status,
        deadline: item.deadline || "",
      }));

      setStartups(formattedRecords);
    } catch (err) {
      console.error("Error fetching startup progress:", err);
      setError(err.message || "Unable to load startup progress.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // SAVE OR UPDATE STARTUP PROGRESS
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const progressData = {
        startup_name: formData.name.trim(),
        sector: formData.sector.trim(),
        current_goal: formData.goal.trim(),
        progress_percentage: Number(formData.progress),
        status: formData.status,
        deadline: formData.deadline || null,
      };

      if (
        progressData.progress_percentage < 0 ||
        progressData.progress_percentage > 100
      ) {
        throw new Error("Progress must be between 0 and 100.");
      }

      if (editingId !== null) {
        await updateStartupProgress(editingId, progressData);
      } else {
        await createStartupProgress(progressData);
      }

      resetForm();
      await fetchProgress();
    } catch (err) {
      console.error("Error saving startup progress:", err);
      setError(err.message || "Unable to save startup progress.");
    } finally {
      setSaving(false);
    }
  };

  // EDIT STARTUP PROGRESS
  const handleEdit = (startup) => {
    setEditingId(startup.id);

    setFormData({
      name: startup.name,
      sector: startup.sector,
      goal: startup.goal,
      progress: startup.progress,
      status: startup.status,
      deadline: startup.deadline || "",
    });

    setShowForm(true);
    setError("");
  };

  // DELETE STARTUP PROGRESS
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this startup progress record?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteStartupProgress(id);

      await fetchProgress();
    } catch (err) {
      console.error("Error deleting startup progress:", err);
      setError(err.message || "Unable to delete startup progress.");
    }
  };

  // SEARCH FILTER
  const filteredStartups = startups.filter((startup) =>
    startup.name.toLowerCase().includes(search.toLowerCase())
  );

  // STATISTICS
  const completed = startups.filter(
    (startup) => startup.status === "Completed"
  ).length;

  const inProgress = startups.filter(
    (startup) => startup.status === "In Progress"
  ).length;

  const averageProgress =
    startups.length > 0
      ? Math.round(
          startups.reduce(
            (total, startup) => total + startup.progress,
            0
          ) / startups.length
        )
      : 0;

  return (
    <div className="startup-progress-page">

      {/* HEADER */}
      <div className="progress-header">
        <div>
          <h1>Startup Progress & Tracker</h1>
          <p>
            Monitor startup milestones, goals, achievements
            and development progress.
          </p>
        </div>

        <button
          className="progress-add-btn"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setFormData(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }
          }}
        >
          <Plus size={18} />
          Add Progress
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="progress-error">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="progress-stats">

        <div className="progress-stat-card">
          <Building2 />
          <div>
            <h3>{startups.length}</h3>
            <p>Total Startups</p>
          </div>
        </div>

        <div className="progress-stat-card">
          <TrendingUp />
          <div>
            <h3>{averageProgress}%</h3>
            <p>Average Progress</p>
          </div>
        </div>

        <div className="progress-stat-card">
          <Clock />
          <div>
            <h3>{inProgress}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="progress-stat-card">
          <CheckCircle />
          <div>
            <h3>{completed}</h3>
            <p>Completed</p>
          </div>
        </div>

      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <form
          className="progress-form"
          onSubmit={handleSubmit}
        >
          <h2>
            {editingId !== null
              ? "Edit Startup Progress"
              : "Add Startup Progress"}
          </h2>

          <label>Startup Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter startup name"
            required
          />

          <label>Sector</label>
          <input
            name="sector"
            value={formData.sector}
            onChange={handleChange}
            placeholder="Enter startup sector"
          />

          <label>Current Goal / Milestone</label>
          <input
            name="goal"
            value={formData.goal}
            onChange={handleChange}
            placeholder="Enter goal or milestone"
            required
          />

          <div className="progress-form-grid">

            <div>
              <label>Progress Percentage</label>
              <input
                type="number"
                min="0"
                max="100"
                name="progress"
                value={formData.progress}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option>Not Started</option>
                <option>In Progress</option>
                <option>Completed</option>
                <option>Delayed</option>
              </select>
            </div>

            <div>
              <label>Target Deadline</label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
              />
            </div>

          </div>

          <div className="progress-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Progress"
                  : "Save Progress"}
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

      {/* STARTUP LIST */}
      <div className="progress-list-section">

        <div className="progress-list-header">
          <h2>Startup Progress Records</h2>

          <div className="progress-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search startups..."
            />
          </div>
        </div>

        {loading ? (
          <div className="progress-empty">
            <RefreshCw size={30} />
            <h3>Loading startup progress...</h3>
          </div>
        ) : filteredStartups.length === 0 ? (
          <div className="progress-empty">
            <Target size={40} />
            <h3>No startup records found</h3>
            <p>Add a startup progress record to get started.</p>
          </div>
        ) : (
          <div className="progress-cards">

            {filteredStartups.map((startup) => (
              <div
                className="progress-card"
                key={startup.id}
              >

                <div className="progress-card-header">
                  <div>
                    <h3>{startup.name}</h3>
                    <p>{startup.sector || "Sector not specified"}</p>
                  </div>

                  <span
                    className={`progress-status ${
                      startup.status.toLowerCase().replaceAll(" ", "-")
                    }`}
                  >
                    {startup.status}
                  </span>
                </div>

                <div className="progress-goal">
                  <Target size={17} />
                  <span>{startup.goal}</span>
                </div>

                <div className="progress-bar-header">
                  <span>Overall Progress</span>
                  <strong>{startup.progress}%</strong>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${startup.progress}%`,
                    }}
                  />
                </div>

                <div className="progress-card-footer">
                  <span>
                    <CalendarDays size={15} />
                    Deadline: {startup.deadline || "Not specified"}
                  </span>
                </div>

                <div className="progress-card-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(startup)}
                    title="Edit progress"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(startup.id)}
                    title="Delete progress"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default StartupProgress;
