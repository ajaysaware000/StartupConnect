
import { useEffect, useState } from "react";

import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  CalendarDays,
  Video,
  MapPin,
  Clock,
  ExternalLink,
} from "lucide-react";

import {
  getInvestorMeetings,
  createInvestorMeeting,
  updateInvestorMeeting,
  deleteInvestorMeeting,
  getInvestmentApplications,
} from "../services/api";

import "./InvestorMeetings.css";

const STATUSES = [
  "Scheduled",
  "Completed",
  "Cancelled",
  "Rescheduled",
];

const EMPTY_FORM = {
  application_id: "",
  meeting_title: "",
  meeting_description: "",
  meeting_date: "",
  duration_minutes: 60,
  meeting_link: "",
  meeting_location: "",
  status: "Scheduled",
  meeting_notes: "",
};

function InvestorMeetings() {
  const [meetings, setMeetings] = useState([]);
  const [applications, setApplications] = useState([]);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [selected, setSelected] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [meetingResult, applicationResult] = await Promise.all([
        getInvestorMeetings(),
        getInvestmentApplications(),
      ]);

      setMeetings(
        Array.isArray(meetingResult)
          ? meetingResult
          : meetingResult.meetings || []
      );

      setApplications(
        Array.isArray(applicationResult)
          ? applicationResult
          : applicationResult.applications || []
      );
    } catch (err) {
      setError(err.message || "Unable to load investor meetings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function formatDateTime(value) {
    if (!value) return "Not specified";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function toLocalDateTime(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const offset = date.getTimezoneOffset();
    const localDate = new Date(date.getTime() - offset * 60000);

    return localDate.toISOString().slice(0, 16);
  }

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  function openEditForm(meeting) {
    setEditingId(meeting.id);

    setForm({
      application_id: String(meeting.application_id ?? ""),
      meeting_title: meeting.meeting_title ?? "",
      meeting_description: meeting.meeting_description ?? "",
      meeting_date: toLocalDateTime(meeting.meeting_date),
      duration_minutes: meeting.duration_minutes ?? 60,
      meeting_link: meeting.meeting_link ?? "",
      meeting_location: meeting.meeting_location ?? "",
      status: meeting.status ?? "Scheduled",
      meeting_notes: meeting.meeting_notes ?? "",
    });

    setError("");
    setSelected(null);
    setShowForm(true);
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

    if (!form.application_id) {
      setError("Please select an investment application.");
      return;
    }

    if (!form.meeting_date) {
      setError("Please select a meeting date and time.");
      return;
    }

    const meetingDate = new Date(form.meeting_date);

    if (Number.isNaN(meetingDate.getTime())) {
      setError("Please enter a valid meeting date.");
      return;
    }

    const duration = Number(form.duration_minutes);

    if (!Number.isInteger(duration) || duration <= 0) {
      setError("Meeting duration must be a positive whole number.");
      return;
    }

    const payload = {
      application_id: Number(form.application_id),
      meeting_title: form.meeting_title.trim(),
      meeting_description:
        form.meeting_description.trim() || null,
      meeting_date: meetingDate.toISOString(),
      duration_minutes: duration,
      meeting_link: form.meeting_link.trim() || null,
      meeting_location: form.meeting_location.trim() || null,
      status: form.status,
      meeting_notes: form.meeting_notes.trim() || null,
    };

    if (!payload.meeting_title) {
      setError("Meeting title is required.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateInvestorMeeting(editingId, payload);
      } else {
        await createInvestorMeeting(payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save meeting.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(meeting, newStatus) {
    const confirmed = window.confirm(
      `Change meeting #${meeting.id} status to ${newStatus}?`
    );

    if (!confirmed) return;

    try {
      await updateInvestorMeeting(meeting.id, {
        status: newStatus,
      });

      setSelected(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update meeting status.");
    }
  }

  async function handleDelete(meeting) {
    const confirmed = window.confirm(
      `Delete meeting "${meeting.meeting_title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await deleteInvestorMeeting(meeting.id);

      setSelected(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete meeting.");
    }
  }

  function getApplicationLabel(applicationId) {
    const application = applications.find(
      (item) => Number(item.id) === Number(applicationId)
    );

    return application
      ? `Application #${application.id} — Startup #${application.startup_id}`
      : `Application #${applicationId}`;
  }

  const filteredMeetings = meetings.filter((meeting) => {
    const term = search.toLowerCase();

    const matchesSearch =
      String(meeting.meeting_title || "").toLowerCase().includes(term) ||
      getApplicationLabel(meeting.application_id)
        .toLowerCase()
        .includes(term) ||
      String(meeting.meeting_location || "").toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "All" || meeting.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const scheduledCount = meetings.filter(
    (item) => item.status === "Scheduled"
  ).length;

  const completedCount = meetings.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelledCount = meetings.filter(
    (item) => item.status === "Cancelled"
  ).length;

  return (
    <div className="im-page">

      {/* Heading */}
      <div className="im-heading">
        <div>
          <h2>Investor Meetings</h2>
          <p>
            Schedule, manage and track startup-investor meetings.
          </p>
        </div>

        <button
          type="button"
          className="im-primary-btn"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Schedule Meeting
        </button>
      </div>

      {/* Statistics */}
      <div className="im-stats">
        <div className="im-stat-card">
          <CalendarDays size={22} />
          <div>
            <span>Total Meetings</span>
            <strong>{meetings.length}</strong>
          </div>
        </div>

        <div className="im-stat-card">
          <Clock size={22} />
          <div>
            <span>Scheduled</span>
            <strong>{scheduledCount}</strong>
          </div>
        </div>

        <div className="im-stat-card">
          <CalendarDays size={22} />
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>

        <div className="im-stat-card">
          <X size={22} />
          <div>
            <span>Cancelled</span>
            <strong>{cancelledCount}</strong>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="im-toolbar">
        <div className="im-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search meeting or application..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>

          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="im-refresh-btn"
          onClick={loadData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="im-error">
          {error}
        </div>
      )}

      {/* Meetings Table */}
      {loading ? (
        <div className="im-empty">
          Loading investor meetings...
        </div>
      ) : (
        <div className="im-table-wrap">
          <table className="im-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Meeting</th>
                <th>Application</th>
                <th>Date & Time</th>
                <th>Duration</th>
                <th>Mode / Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMeetings.length === 0 ? (
                <tr>
                  <td colSpan="8" className="im-empty">
                    No investor meetings found.
                  </td>
                </tr>
              ) : (
                filteredMeetings.map((meeting) => (
                  <tr key={meeting.id}>
                    <td>#{meeting.id}</td>

                    <td>
                      <strong>{meeting.meeting_title}</strong>
                    </td>

                    <td>
                      {getApplicationLabel(meeting.application_id)}
                    </td>

                    <td>
                      {formatDateTime(meeting.meeting_date)}
                    </td>

                    <td>
                      {meeting.duration_minutes} minutes
                    </td>

                    <td>
                      {meeting.meeting_link ? (
                        <a
                          href={meeting.meeting_link}
                          target="_blank"
                          rel="noreferrer"
                          className="im-meeting-link"
                        >
                          <Video size={14} />
                          Join Meeting
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span>
                          {meeting.meeting_location || "Not specified"}
                        </span>
                      )}
                    </td>

                    <td>
                      <span
                        className={`im-status im-status-${String(
                          meeting.status
                        ).toLowerCase().replaceAll(" ", "-")}`}
                      >
                        {meeting.status}
                      </span>
                    </td>

                    <td>
                      <div className="im-actions">
                        <button
                          type="button"
                          title="View"
                          onClick={() => setSelected(meeting)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit"
                          onClick={() => openEditForm(meeting)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          className="im-delete-btn"
                          onClick={() => handleDelete(meeting)}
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

      {/* Add / Edit Meeting Modal */}
      {showForm && (
        <div className="im-overlay">
          <div className="im-modal">

            <div className="im-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Meeting" : "Schedule Investor Meeting"}
                </h2>
                <p>Enter the meeting information below.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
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

                {applications.map((application) => (
                  <option key={application.id} value={application.id}>
                    Application #{application.id} — Startup #
                    {application.startup_id}
                  </option>
                ))}
              </select>

              <label>Meeting Title *</label>

              <input
                type="text"
                name="meeting_title"
                value={form.meeting_title}
                onChange={handleChange}
                placeholder="Enter meeting title"
                required
              />

              <label>Meeting Description</label>

              <textarea
                name="meeting_description"
                rows="3"
                value={form.meeting_description}
                onChange={handleChange}
                placeholder="Meeting agenda and objectives"
              />

              <label>Meeting Date & Time *</label>

              <input
                type="datetime-local"
                name="meeting_date"
                value={form.meeting_date}
                onChange={handleChange}
                required
              />

              <label>Duration (Minutes) *</label>

              <input
                type="number"
                name="duration_minutes"
                min="1"
                step="1"
                value={form.duration_minutes}
                onChange={handleChange}
                required
              />

              <label>Online Meeting Link</label>

              <input
                type="url"
                name="meeting_link"
                value={form.meeting_link}
                onChange={handleChange}
                placeholder="https://meet.google.com/..."
              />

              <label>Physical Meeting Location</label>

              <input
                type="text"
                name="meeting_location"
                value={form.meeting_location}
                onChange={handleChange}
                placeholder="Enter meeting venue"
              />

              <label>Status</label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <label>Meeting Notes</label>

              <textarea
                name="meeting_notes"
                rows="3"
                value={form.meeting_notes}
                onChange={handleChange}
                placeholder="Enter meeting notes"
              />

              {error && (
                <div className="im-error">
                  {error}
                </div>
              )}

              <div className="im-form-actions">
                <button
                  type="button"
                  className="im-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="im-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Meeting"
                      : "Schedule Meeting"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Meeting Details Modal */}
      {selected && (
        <div className="im-overlay">
          <div className="im-modal">

            <div className="im-modal-header">
              <h2>Meeting Details</h2>

              <button
                type="button"
                onClick={() => setSelected(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="im-details">
              <p>
                <strong>Meeting ID:</strong> #{selected.id}
              </p>

              <p>
                <strong>Title:</strong> {selected.meeting_title}
              </p>

              <p>
                <strong>Application:</strong>{" "}
                {getApplicationLabel(selected.application_id)}
              </p>

              <p>
                <strong>Description:</strong>{" "}
                {selected.meeting_description || "Not provided"}
              </p>

              <p>
                <strong>Date & Time:</strong>{" "}
                {formatDateTime(selected.meeting_date)}
              </p>

              <p>
                <strong>Duration:</strong>{" "}
                {selected.duration_minutes} minutes
              </p>

              <p>
                <strong>Status:</strong> {selected.status}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {selected.meeting_location || "Not provided"}
              </p>

              <p>
                <strong>Meeting Notes:</strong>{" "}
                {selected.meeting_notes || "Not provided"}
              </p>

              {selected.meeting_link && (
                <p>
                  <strong>Meeting Link:</strong>{" "}
                  <a
                    href={selected.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Join Meeting
                  </a>
                </p>
              )}
            </div>

            <div className="im-detail-actions">
              <button
                type="button"
                className="im-cancel-btn"
                onClick={() => openEditForm(selected)}
              >
                <Pencil size={15} />
                Edit
              </button>

              {selected.status !== "Cancelled" && (
                <button
                  type="button"
                  className="im-cancel-status-btn"
                  onClick={() => changeStatus(selected, "Cancelled")}
                >
                  Cancel Meeting
                </button>
              )}

              {selected.status !== "Completed" &&
                selected.status !== "Cancelled" && (
                  <button
                    type="button"
                    className="im-complete-btn"
                    onClick={() => changeStatus(selected, "Completed")}
                  >
                    Mark Completed
                  </button>
                )}

              <button
                type="button"
                className="im-delete-detail-btn"
                onClick={() => handleDelete(selected)}
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default InvestorMeetings;
