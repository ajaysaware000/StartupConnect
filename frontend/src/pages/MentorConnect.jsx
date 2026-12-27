
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Users,
    ClipboardList,
    CalendarDays,
    Star,
    Plus,
    RefreshCw,
    CheckCircle,
    Clock,
    AlertCircle,
    X,
    Search,
    Eye,
    Pencil,
    Trash2,
    ExternalLink,
} from "lucide-react";

import {
    getStartups,
    getMentors,
    getMentorRequests,
    createMentorRequest,
    updateMentorRequest,
    deleteMentorRequest,
    getMentorSessions,
    createMentorSession,
    updateMentorSession,
    deleteMentorSession,
    getMentorFeedback,
    createMentorFeedback,
    updateMentorFeedback,
    deleteMentorFeedback,
} from "../services/api";

import "./MentorConnect.css";

// ==========================================
// HELPER
// ==========================================

function getList(response, keys = []) {
    if (Array.isArray(response)) return response;

    for (const key of keys) {
        if (Array.isArray(response?.[key])) {
            return response[key];
        }
    }

    return [];
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleString();
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function MentorConnect() {
    const [startups, setStartups] = useState([]);
    const [mentors, setMentors] = useState([]);
    const [requests, setRequests] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [feedback, setFeedback] = useState([]);

    const [activeTab, setActiveTab] = useState("requests");
    const [searchTerm, setSearchTerm] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Modals
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showSessionModal, setShowSessionModal] = useState(false);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);

    const [viewRecord, setViewRecord] = useState(null);
    const [editRecord, setEditRecord] = useState(null);
    const [deleteRecord, setDeleteRecord] = useState(null);

    // Request form
    const [requestForm, setRequestForm] = useState({
        startup_id: "",
        mentor_id: "",
        request_message: "",
        focus_area: "",
    });

    // Session form
    const [sessionForm, setSessionForm] = useState({
        request_id: "",
        startup_id: "",
        mentor_id: "",
        session_title: "",
        session_description: "",
        session_date: "",
        duration_minutes: 60,
        meeting_link: "",
        meeting_location: "",
        status: "Scheduled",
        session_notes: "",
    });

    // Feedback form
    const [feedbackForm, setFeedbackForm] = useState({
        session_id: "",
        rating: 5,
        comments: "",
    });

    const [requestEditStatus, setRequestEditStatus] =
        useState("Pending");

    // ==========================================
    // MENTOR FILTER
    // ==========================================

    const availableMentors = useMemo(() => {
        return mentors.filter((mentor) => {
            const verified =
                String(mentor.verification_status || "").toLowerCase() ===
                "verified";

            const available =
                String(mentor.availability_status || "").toLowerCase() !==
                "unavailable";

            return verified && available;
        });
    }, [mentors]);

    // ==========================================
    // LOOKUP FUNCTIONS
    // ==========================================

    const getStartupName = (id) => {
        const startup = startups.find(
            (item) => String(item.id) === String(id)
        );

        return startup?.name || "Unknown startup";
    };

    const getMentorName = (id) => {
        const mentor = mentors.find(
            (item) => String(item.id) === String(id)
        );

        return mentor?.full_name || "Unknown mentor";
    };

    const getSessionTitle = (id) => {
        const session = sessions.find(
            (item) => String(item.id) === String(id)
        );

        return session?.session_title || "Unknown session";
    };

    // ==========================================
    // LOAD DATA
    // ==========================================

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [
                startupResponse,
                mentorResponse,
                requestResponse,
                sessionResponse,
                feedbackResponse,
            ] = await Promise.all([
                getStartups(),
                getMentors(),
                getMentorRequests(),
                getMentorSessions(),
                getMentorFeedback(),
            ]);

            setStartups(
                getList(startupResponse, ["startups", "data"])
            );

            setMentors(
                getList(mentorResponse, ["mentors", "data"])
            );

            setRequests(
                getList(requestResponse, [
                    "mentor_requests",
                    "requests",
                    "data",
                ])
            );

            setSessions(
                getList(sessionResponse, [
                    "mentor_sessions",
                    "sessions",
                    "data",
                ])
            );

            setFeedback(
                getList(feedbackResponse, [
                    "feedback",
                    "mentor_feedback",
                    "data",
                ])
            );
        } catch (err) {
            console.error("Mentor Connect error:", err);
            setError(err.message || "Unable to load Mentor Connect data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // ==========================================
    // NOTIFICATIONS
    // ==========================================

    const notifySuccess = (message) => {
        setSuccess(message);
        setError("");

        window.setTimeout(() => {
            setSuccess("");
        }, 4000);
    };

    const notifyError = (message) => {
        setError(message);
        setSuccess("");
    };

    // ==========================================
    // CREATE MENTOR REQUEST
    // ==========================================

    const handleRequestSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);

            const selectedMentor = availableMentors.find(
                (mentor) =>
                    String(mentor.id) === String(requestForm.mentor_id)
            );

            if (!selectedMentor) {
                throw new Error("Select a verified and available mentor.");
            }

            await createMentorRequest({
                ...requestForm,
                startup_id: Number(requestForm.startup_id),
                mentor_id: Number(requestForm.mentor_id),
            });

            setShowRequestModal(false);

            setRequestForm({
                startup_id: "",
                mentor_id: "",
                request_message: "",
                focus_area: "",
            });

            notifySuccess("Mentor request created successfully.");
            await loadData();
        } catch (err) {
            notifyError(err.message || "Unable to create mentor request.");
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // UPDATE REQUEST STATUS
    // ==========================================

    const handleRequestStatus = async (id, status) => {
        try {
            await updateMentorRequest(id, status);

            notifySuccess(
                `Request ${status.toLowerCase()} successfully.`
            );

            await loadData();
        } catch (err) {
            notifyError(err.message || "Unable to update request.");
        }
    };

    // ==========================================
    // SESSION REQUEST SELECTION
    // ==========================================

    const handleSessionRequestChange = (requestId) => {
        const selectedRequest = requests.find(
            (request) => String(request.id) === String(requestId)
        );

        setSessionForm((previous) => ({
            ...previous,
            request_id: requestId,
            startup_id: selectedRequest
                ? String(selectedRequest.startup_id)
                : "",
            mentor_id: selectedRequest
                ? String(selectedRequest.mentor_id)
                : "",
        }));
    };

    // ==========================================
    // CREATE MENTOR SESSION
    // ==========================================

    const handleSessionSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);

            if (!sessionForm.session_date) {
                throw new Error("Please select a session date and time.");
            }

            await createMentorSession({
                ...sessionForm,
                request_id: sessionForm.request_id
                    ? Number(sessionForm.request_id)
                    : null,
                startup_id: Number(sessionForm.startup_id),
                mentor_id: Number(sessionForm.mentor_id),
                duration_minutes: Number(sessionForm.duration_minutes),
                session_date: new Date(
                    sessionForm.session_date
                ).toISOString(),
            });

            setShowSessionModal(false);

            setSessionForm({
                request_id: "",
                startup_id: "",
                mentor_id: "",
                session_title: "",
                session_description: "",
                session_date: "",
                duration_minutes: 60,
                meeting_link: "",
                meeting_location: "",
                status: "Scheduled",
                session_notes: "",
            });

            notifySuccess("Mentoring session scheduled successfully.");
            await loadData();
        } catch (err) {
            notifyError(err.message || "Unable to schedule session.");
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // UPDATE SESSION STATUS
    // ==========================================

    const handleSessionStatus = async (id, status) => {
        try {
            await updateMentorSession(id, { status });

            notifySuccess(
                `Session marked ${status.toLowerCase()}.`
            );

            await loadData();
        } catch (err) {
            notifyError(err.message || "Unable to update session.");
        }
    };

    // ==========================================
    // CREATE FEEDBACK
    // ==========================================

    const sessionsWithoutFeedback = sessions.filter((session) => {
        const completed =
            String(session.status || "").toLowerCase() === "completed";

        const alreadyReviewed = feedback.some(
            (item) => String(item.session_id) === String(session.id)
        );

        return completed && !alreadyReviewed;
    });

    const handleFeedbackSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);

            const selectedSession = sessions.find(
                (session) =>
                    String(session.id) === String(feedbackForm.session_id)
            );

            if (!selectedSession) {
                throw new Error("Selected session was not found.");
            }

            await createMentorFeedback({
                session_id: Number(selectedSession.id),
                startup_id: Number(selectedSession.startup_id),
                mentor_id: Number(selectedSession.mentor_id),
                rating: Number(feedbackForm.rating),
                comments: feedbackForm.comments.trim(),
            });

            setShowFeedbackModal(false);

            setFeedbackForm({
                session_id: "",
                rating: 5,
                comments: "",
            });

            notifySuccess("Feedback submitted successfully.");
            await loadData();
        } catch (err) {
            notifyError(err.message || "Unable to submit feedback.");
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // VIEW ACTION
    // ==========================================

    const handleView = (type, record) => {
        setViewRecord({ type, record });
    };

    // ==========================================
    // EDIT ACTION
    // ==========================================

    const handleEdit = (type, record) => {
        setEditRecord({ type, record });

        if (type === "request") {
            setRequestEditStatus(record.status || "Pending");
        }

        if (type === "session") {
            setSessionForm({
                request_id: record.request_id
                    ? String(record.request_id)
                    : "",
                startup_id: String(record.startup_id || ""),
                mentor_id: String(record.mentor_id || ""),
                session_title: record.session_title || "",
                session_description: record.session_description || "",
                session_date: record.session_date
                    ? new Date(record.session_date)
                        .toISOString()
                        .slice(0, 16)
                    : "",
                duration_minutes: record.duration_minutes || 60,
                meeting_link: record.meeting_link || "",
                meeting_location: record.meeting_location || "",
                status: record.status || "Scheduled",
                session_notes: record.session_notes || "",
            });
        }

        if (type === "feedback") {
            setFeedbackForm({
                session_id: String(record.session_id),
                rating: Number(record.rating || 5),
                comments: record.comments || "",
            });
        }
    };

    const handleEditSubmit = async (event) => {
        event.preventDefault();

        if (!editRecord) return;

        try {
            setSaving(true);

            const { type, record } = editRecord;

            if (type === "request") {
                await updateMentorRequest(
                    record.id,
                    requestEditStatus
                );

                notifySuccess("Request updated successfully.");
            }

            if (type === "session") {
                await updateMentorSession(record.id, {
                    session_title: sessionForm.session_title,
                    session_description: sessionForm.session_description,
                    session_date: sessionForm.session_date
                        ? new Date(sessionForm.session_date).toISOString()
                        : null,
                    duration_minutes: Number(
                        sessionForm.duration_minutes
                    ),
                    meeting_link: sessionForm.meeting_link,
                    meeting_location: sessionForm.meeting_location,
                    status: sessionForm.status,
                    session_notes: sessionForm.session_notes,
                });

                notifySuccess("Session updated successfully.");
            }

            if (type === "feedback") {
                await updateMentorFeedback(record.id, {
                    rating: Number(feedbackForm.rating),
                    comments: feedbackForm.comments.trim(),
                });

                notifySuccess("Feedback updated successfully.");
            }

            setEditRecord(null);
            await loadData();
        } catch (err) {
            notifyError(err.message || "Unable to update record.");
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // DELETE ACTION
    // ==========================================

    const handleDelete = (type, record) => {
        setDeleteRecord({ type, record });
    };

    const confirmDelete = async () => {
        if (!deleteRecord) return;

        try {
            setSaving(true);

            const { type, record } = deleteRecord;

            if (type === "request") {
                await deleteMentorRequest(record.id);
            }

            if (type === "session") {
                await deleteMentorSession(record.id);
            }

            if (type === "feedback") {
                await deleteMentorFeedback(record.id);
            }

            setDeleteRecord(null);

            notifySuccess("Record deleted successfully.");
            await loadData();
        } catch (err) {
            notifyError(err.message || "Unable to delete record.");
        } finally {
            setSaving(false);
        }
    };

    // ==========================================
    // SEARCH
    // ==========================================

    const filteredRequests = requests.filter((request) => {
        const search = searchTerm.toLowerCase();

        return (
            getStartupName(request.startup_id).toLowerCase().includes(search) ||
            getMentorName(request.mentor_id).toLowerCase().includes(search) ||
            String(request.status || "").toLowerCase().includes(search)
        );
    });

    const filteredSessions = sessions.filter((session) => {
        const search = searchTerm.toLowerCase();

        return (
            getStartupName(session.startup_id).toLowerCase().includes(search) ||
            getMentorName(session.mentor_id).toLowerCase().includes(search) ||
            String(session.session_title || "").toLowerCase().includes(search) ||
            String(session.status || "").toLowerCase().includes(search)
        );
    });

    const filteredFeedback = feedback.filter((item) => {
        const search = searchTerm.toLowerCase();

        return (
            getStartupName(item.startup_id).toLowerCase().includes(search) ||
            getMentorName(item.mentor_id).toLowerCase().includes(search) ||
            String(item.comments || "").toLowerCase().includes(search)
        );
    });

    // ==========================================
    // STATISTICS
    // ==========================================

    const pendingRequests = requests.filter(
        (item) => item.status === "Pending"
    ).length;

    const approvedRequests = requests.filter(
        (item) => item.status === "Approved"
    ).length;

    const completedSessions = sessions.filter(
        (item) => item.status === "Completed"
    ).length;

    const averageRating =
        feedback.length > 0
            ? (
                feedback.reduce(
                    (total, item) => total + Number(item.rating || 0),
                    0
                ) / feedback.length
            ).toFixed(1)
            : "0.0";

    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {
        return (
            <div className="mc-loading">
                <RefreshCw className="mc-spin" size={28} />
                <p>Loading Mentor Connect...</p>
            </div>
        );
    }

    // ==========================================
    // REUSABLE ACTION BUTTONS
    // ==========================================

    const ActionButtons = ({ type, record }) => (
        <div className="mc-action-buttons">
            <button
                type="button"
                className="mc-icon-btn mc-view-btn"
                title="View"
                aria-label="View"
                onClick={() => handleView(type, record)}
            >
                <Eye size={17} />
            </button>

            <button
                type="button"
                className="mc-icon-btn mc-edit-btn"
                title="Edit"
                aria-label="Edit"
                onClick={() => handleEdit(type, record)}
            >
                <Pencil size={17} />
            </button>

            <button
                type="button"
                className="mc-icon-btn mc-delete-btn"
                title="Delete"
                aria-label="Delete"
                onClick={() => handleDelete(type, record)}
            >
                <Trash2 size={17} />
            </button>
        </div>
    );

    // ==========================================
    // MAIN UI
    // ==========================================

    return (
        <div className="mc-container">

            {/* PAGE HEADER */}

            <div className="mc-page-header">
                <div>
                    <h1>Mentor Connect & Tracker</h1>
                    <p>
                        Manage startup mentoring requests, sessions and feedback.
                    </p>
                </div>

                <button className="mc-refresh-btn" onClick={loadData}>
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* ALERTS */}

            {error && (
                <div className="mc-alert mc-alert-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className="mc-alert mc-alert-success">
                    <CheckCircle size={18} />
                    <span>{success}</span>
                    <button onClick={() => setSuccess("")}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* STATISTICS */}

            <div className="mc-stats-grid">
                <div className="mc-stat-card">
                    <div className="mc-stat-icon">
                        <ClipboardList size={22} />
                    </div>
                    <div>
                        <h3>{requests.length}</h3>
                        <p>Total Requests</p>
                    </div>
                </div>

                <div className="mc-stat-card">
                    <div className="mc-stat-icon">
                        <Clock size={22} />
                    </div>
                    <div>
                        <h3>{pendingRequests}</h3>
                        <p>Pending Requests</p>
                    </div>
                </div>

                <div className="mc-stat-card">
                    <div className="mc-stat-icon">
                        <Users size={22} />
                    </div>
                    <div>
                        <h3>{approvedRequests}</h3>
                        <p>Approved Requests</p>
                    </div>
                </div>

                <div className="mc-stat-card">
                    <div className="mc-stat-icon">
                        <CalendarDays size={22} />
                    </div>
                    <div>
                        <h3>{completedSessions}</h3>
                        <p>Completed Sessions</p>
                    </div>
                </div>

                <div className="mc-stat-card">
                    <div className="mc-stat-icon">
                        <Star size={22} />
                    </div>
                    <div>
                        <h3>{averageRating}</h3>
                        <p>Average Rating</p>
                    </div>
                </div>
            </div>

            {/* TABS */}

            <div className="mc-toolbar">
                <div className="mc-tabs">
                    <button
                        className={activeTab === "requests" ? "active" : ""}
                        onClick={() => setActiveTab("requests")}
                    >
                        <ClipboardList size={16} />
                        Requests
                    </button>

                    <button
                        className={activeTab === "sessions" ? "active" : ""}
                        onClick={() => setActiveTab("sessions")}
                    >
                        <CalendarDays size={16} />
                        Sessions
                    </button>

                    <button
                        className={activeTab === "feedback" ? "active" : ""}
                        onClick={() => setActiveTab("feedback")}
                    >
                        <Star size={16} />
                        Feedback
                    </button>
                </div>

                <div className="mc-toolbar-actions">
                    <div className="mc-search">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                    </div>

                    {activeTab === "requests" && (
                        <button
                            className="mc-primary-btn"
                            onClick={() => setShowRequestModal(true)}
                        >
                            <Plus size={17} />
                            Create Request
                        </button>
                    )}

                    {activeTab === "sessions" && (
                        <button
                            className="mc-primary-btn"
                            onClick={() => setShowSessionModal(true)}
                        >
                            <Plus size={17} />
                            Schedule Session
                        </button>
                    )}

                    {activeTab === "feedback" && (
                        <button
                            className="mc-primary-btn"
                            onClick={() => setShowFeedbackModal(true)}
                            disabled={sessionsWithoutFeedback.length === 0}
                        >
                            <Plus size={17} />
                            Add Feedback
                        </button>
                    )}
                </div>
            </div>

            {/* ======================================
          REQUESTS TABLE
      ====================================== */}

            {activeTab === "requests" && (
                <div className="mc-table-card">
                    <div className="mc-table-heading">
                        <h2>Mentor Requests</h2>
                        <span>{filteredRequests.length} records</span>
                    </div>

                    <div className="mc-table-wrapper">
                        <table className="mc-table">
                            <thead>
                                <tr>
                                    <th>Startup</th>
                                    <th>Mentor</th>
                                    <th>Focus Area</th>
                                    <th>Request Message</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredRequests.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="mc-empty">
                                            No mentor requests found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRequests.map((request) => (
                                        <tr key={request.id}>
                                            <td>{getStartupName(request.startup_id)}</td>
                                            <td>{getMentorName(request.mentor_id)}</td>
                                            <td>{request.focus_area || "—"}</td>
                                            <td>{request.request_message || "—"}</td>
                                            <td>{formatDate(request.requested_at)}</td>
                                            <td>
                                                <span
                                                    className={`mc-status ${String(
                                                        request.status || ""
                                                    ).toLowerCase()}`}
                                                >
                                                    {request.status}
                                                </span>
                                            </td>
                                            <td>
                                                <ActionButtons
                                                    type="request"
                                                    record={request}
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ======================================
          SESSIONS TABLE WITH MEETING LINK
      ====================================== */}

            {activeTab === "sessions" && (
                <div className="mc-table-card">
                    <div className="mc-table-heading">
                        <h2>Mentoring Sessions</h2>
                        <span>{filteredSessions.length} records</span>
                    </div>

                    <div className="mc-table-wrapper">
                        <table className="mc-table">
                            <thead>
                                <tr>
                                    <th>Session</th>
                                    <th>Startup</th>
                                    <th>Mentor</th>
                                    <th>Date</th>
                                    <th>Duration</th>
                                    <th>Meeting Link</th>
                                    <th>Meeting Location</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredSessions.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="mc-empty">
                                            No mentoring sessions found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredSessions.map((session) => (
                                        <tr key={session.id}>
                                            <td>{session.session_title || "—"}</td>

                                            <td>
                                                {getStartupName(session.startup_id)}
                                            </td>

                                            <td>
                                                {getMentorName(session.mentor_id)}
                                            </td>

                                            <td>
                                                {formatDate(session.session_date)}
                                            </td>

                                            <td>
                                                {session.duration_minutes || "—"} minutes
                                            </td>

                                            {/* MEETING LINK COLUMN */}

                                            <td>
                                                {session.meeting_link ? (
                                                    <a
                                                        href={session.meeting_link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="mc-meeting-link"
                                                        title="Open meeting link"
                                                    >
                                                        <ExternalLink size={15} />
                                                        Join Meeting
                                                    </a>
                                                ) : (
                                                    <span className="mc-no-link">
                                                        Not added
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                {session.meeting_location || "Not added"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`mc-status ${String(
                                                        session.status || ""
                                                    ).toLowerCase()}`}
                                                >
                                                    {session.status}
                                                </span>
                                            </td>

                                            <td>
                                                <ActionButtons
                                                    type="session"
                                                    record={session}
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ======================================
          FEEDBACK TABLE
      ====================================== */}

            {activeTab === "feedback" && (
                <div className="mc-table-card">
                    <div className="mc-table-heading">
                        <h2>Mentor Feedback</h2>
                        <span>{filteredFeedback.length} records</span>
                    </div>

                    <div className="mc-table-wrapper">
                        <table className="mc-table">
                            <thead>
                                <tr>
                                    <th>Session</th>
                                    <th>Startup</th>
                                    <th>Mentor</th>
                                    <th>Rating</th>
                                    <th>Comments</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredFeedback.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="mc-empty">
                                            No feedback records found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredFeedback.map((item) => (
                                        <tr key={item.id}>
                                            <td>{getSessionTitle(item.session_id)}</td>

                                            <td>{getStartupName(item.startup_id)}</td>

                                            <td>{getMentorName(item.mentor_id)}</td>

                                            <td>
                                                <span className="mc-rating">
                                                    <Star size={15} />
                                                    {item.rating}/5
                                                </span>
                                            </td>

                                            <td>{item.comments || "—"}</td>

                                            <td>{formatDate(item.created_at)}</td>

                                            <td>
                                                <ActionButtons
                                                    type="feedback"
                                                    record={item}
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ======================================
          CREATE REQUEST MODAL
      ====================================== */}

            {showRequestModal && (
                <div className="mc-modal-overlay">
                    <div className="mc-modal">
                        <div className="mc-modal-header">
                            <div>
                                <h2>Create Mentor Request</h2>
                                <p>Connect a startup with a verified mentor.</p>
                            </div>

                            <button
                                className="mc-close-btn"
                                onClick={() => setShowRequestModal(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleRequestSubmit}>
                            <div className="mc-form-group">
                                <label>Select Startup *</label>

                                <select
                                    value={requestForm.startup_id}
                                    onChange={(event) =>
                                        setRequestForm((previous) => ({
                                            ...previous,
                                            startup_id: event.target.value,
                                        }))
                                    }
                                    required
                                >
                                    <option value="">Select startup</option>

                                    {startups.map((startup) => (
                                        <option key={startup.id} value={startup.id}>
                                            {startup.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="mc-form-group">
                                <label>Select Verified Mentor *</label>

                                <select
                                    value={requestForm.mentor_id}
                                    onChange={(event) =>
                                        setRequestForm((previous) => ({
                                            ...previous,
                                            mentor_id: event.target.value,
                                        }))
                                    }
                                    required
                                >
                                    <option value="">Select mentor</option>

                                    {availableMentors.map((mentor) => (
                                        <option key={mentor.id} value={mentor.id}>
                                            {mentor.full_name || "Name not available"}
                                            {mentor.expertise
                                                ? ` - ${mentor.expertise}`
                                                : ""}
                                        </option>
                                    ))}
                                </select>

                                {availableMentors.length === 0 && (
                                    <small className="mc-field-hint">
                                        No verified mentors are currently available.
                                    </small>
                                )}
                            </div>

                            <div className="mc-form-group">
                                <label>Focus Area</label>

                                <input
                                    value={requestForm.focus_area}
                                    onChange={(event) =>
                                        setRequestForm((previous) => ({
                                            ...previous,
                                            focus_area: event.target.value,
                                        }))
                                    }
                                    placeholder="Business strategy, technology..."
                                />
                            </div>

                            <div className="mc-form-group">
                                <label>Request Message</label>

                                <textarea
                                    rows="4"
                                    value={requestForm.request_message}
                                    onChange={(event) =>
                                        setRequestForm((previous) => ({
                                            ...previous,
                                            request_message: event.target.value,
                                        }))
                                    }
                                    placeholder="Describe the mentoring requirement..."
                                />
                            </div>

                            <div className="mc-modal-actions">
                                <button
                                    type="button"
                                    className="mc-cancel-btn"
                                    onClick={() => setShowRequestModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="mc-primary-btn"
                                    disabled={saving || availableMentors.length === 0}
                                >
                                    {saving ? "Submitting..." : "Submit Request"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================
          CREATE SESSION MODAL
      ====================================== */}

            {showSessionModal && (
                <div className="mc-modal-overlay">
                    <div className="mc-modal">
                        <div className="mc-modal-header">
                            <div>
                                <h2>Schedule Mentoring Session</h2>
                                <p>Schedule a session with an approved mentor.</p>
                            </div>

                            <button
                                className="mc-close-btn"
                                onClick={() => setShowSessionModal(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSessionSubmit}>
                            <div className="mc-form-group">
                                <label>Approved Mentor Request</label>

                                <select
                                    value={sessionForm.request_id}
                                    onChange={(event) =>
                                        handleSessionRequestChange(event.target.value)
                                    }
                                >
                                    <option value="">
                                        Select approved request (optional)
                                    </option>

                                    {requests
                                        .filter((request) => request.status === "Approved")
                                        .map((request) => (
                                            <option key={request.id} value={request.id}>
                                                {getStartupName(request.startup_id)} -{" "}
                                                {getMentorName(request.mentor_id)}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div className="mc-form-group">
                                <label>Startup *</label>

                                <select
                                    value={sessionForm.startup_id}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            startup_id: event.target.value,
                                            request_id: "",
                                        }))
                                    }
                                    required
                                >
                                    <option value="">Select startup</option>

                                    {startups.map((startup) => (
                                        <option key={startup.id} value={startup.id}>
                                            {startup.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="mc-form-group">
                                <label>Mentor *</label>

                                <select
                                    value={sessionForm.mentor_id}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            mentor_id: event.target.value,
                                            request_id: "",
                                        }))
                                    }
                                    required
                                >
                                    <option value="">Select mentor</option>

                                    {mentors
                                        .filter(
                                            (mentor) =>
                                                mentor.verification_status === "Verified"
                                        )
                                        .map((mentor) => (
                                            <option key={mentor.id} value={mentor.id}>
                                                {mentor.full_name} - {mentor.expertise}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div className="mc-form-group">
                                <label>Session Title *</label>

                                <input
                                    value={sessionForm.session_title}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            session_title: event.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>

                            <div className="mc-form-group">
                                <label>Session Description</label>

                                <textarea
                                    value={sessionForm.session_description}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            session_description: event.target.value,
                                        }))
                                    }
                                />
                            </div>

                            <div className="mc-form-group">
                                <label>Session Date and Time *</label>

                                <input
                                    type="datetime-local"
                                    value={sessionForm.session_date}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            session_date: event.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>

                            <div className="mc-form-group">
                                <label>Duration (minutes) *</label>

                                <input
                                    type="number"
                                    min="1"
                                    value={sessionForm.duration_minutes}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            duration_minutes: event.target.value,
                                        }))
                                    }
                                    required
                                />
                            </div>

                            <div className="mc-form-group">
                                <label>Meeting Link</label>

                                <input
                                    type="url"
                                    value={sessionForm.meeting_link}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            meeting_link: event.target.value,
                                        }))
                                    }
                                    placeholder="https://meet.google.com/..."
                                />
                            </div>
                            <div className="mc-form-group">
                                <label>Meeting Location</label>

                                <input
                                    type="text"
                                    value={sessionForm.meeting_location}
                                    onChange={(event) =>
                                        setSessionForm((previous) => ({
                                            ...previous,
                                            meeting_location: event.target.value,
                                        }))
                                    }
                                    placeholder="Enter meeting location"
                                />
                            </div>

                            <div className="mc-modal-actions">
                                <button
                                    type="button"
                                    className="mc-cancel-btn"
                                    onClick={() => setShowSessionModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="mc-primary-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Schedule Session"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================
          CREATE FEEDBACK MODAL
      ====================================== */}

            {showFeedbackModal && (
                <div className="mc-modal-overlay">
                    <div className="mc-modal">
                        <div className="mc-modal-header">
                            <div>
                                <h2>Add Mentor Feedback</h2>
                                <p>Rate a completed mentoring session.</p>
                            </div>

                            <button
                                className="mc-close-btn"
                                onClick={() => setShowFeedbackModal(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleFeedbackSubmit}>
                            <div className="mc-form-group">
                                <label>Completed Session *</label>

                                <select
                                    value={feedbackForm.session_id}
                                    onChange={(event) =>
                                        setFeedbackForm((previous) => ({
                                            ...previous,
                                            session_id: event.target.value,
                                        }))
                                    }
                                    required
                                >
                                    <option value="">Select completed session</option>

                                    {sessionsWithoutFeedback.map((session) => (
                                        <option key={session.id} value={session.id}>
                                            {session.session_title} -{" "}
                                            {getMentorName(session.mentor_id)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="mc-form-group">
                                <label>Rating *</label>

                                <select
                                    value={feedbackForm.rating}
                                    onChange={(event) =>
                                        setFeedbackForm((previous) => ({
                                            ...previous,
                                            rating: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="5">5 - Excellent</option>
                                    <option value="4">4 - Very Good</option>
                                    <option value="3">3 - Good</option>
                                    <option value="2">2 - Average</option>
                                    <option value="1">1 - Poor</option>
                                </select>
                            </div>

                            <div className="mc-form-group">
                                <label>Comments</label>

                                <textarea
                                    rows="4"
                                    value={feedbackForm.comments}
                                    onChange={(event) =>
                                        setFeedbackForm((previous) => ({
                                            ...previous,
                                            comments: event.target.value,
                                        }))
                                    }
                                />
                            </div>

                            <div className="mc-modal-actions">
                                <button
                                    type="button"
                                    className="mc-cancel-btn"
                                    onClick={() => setShowFeedbackModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="mc-primary-btn"
                                    disabled={saving || sessionsWithoutFeedback.length === 0}
                                >
                                    {saving ? "Saving..." : "Submit Feedback"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================
          VIEW DETAILS MODAL
      ====================================== */}

            {viewRecord && (
                <div className="mc-modal-overlay">
                    <div className="mc-modal mc-details-modal">
                        <div className="mc-modal-header">
                            <div>
                                <h2>
                                    {viewRecord.type === "request" && "Mentor Request Details"}
                                    {viewRecord.type === "session" && "Session Details"}
                                    {viewRecord.type === "feedback" && "Feedback Details"}
                                </h2>
                                <p>Complete record information</p>
                            </div>

                            <button
                                className="mc-close-btn"
                                onClick={() => setViewRecord(null)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="mc-details-list">
                            {Object.entries(viewRecord.record).map(([key, value]) => {
                                let displayValue = value ?? "—";

                                if (key === "startup_id") {
                                    displayValue = getStartupName(value);
                                }

                                if (key === "mentor_id") {
                                    displayValue = getMentorName(value);
                                }

                                if (key === "session_id") {
                                    displayValue = getSessionTitle(value);
                                }

                                if (
                                    [
                                        "requested_at",
                                        "reviewed_at",
                                        "created_at",
                                        "updated_at",
                                        "session_date",
                                    ].includes(key) &&
                                    value
                                ) {
                                    displayValue = formatDate(value);
                                }

                                return (
                                    <div className="mc-detail-row" key={key}>
                                        <strong>{key.replaceAll("_", " ")}</strong>
                                        <span>
                                            {key === "meeting_link" && value ? (
                                                <a
                                                    href={value}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mc-meeting-link"
                                                >
                                                    <ExternalLink size={14} />
                                                    Join Meeting
                                                </a>
                                            ) : (
                                                String(displayValue)
                                            )}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mc-modal-actions">
                            <button
                                className="mc-cancel-btn"
                                onClick={() => setViewRecord(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ======================================
          EDIT RECORD MODAL
      ====================================== */}

            {editRecord && (
                <div className="mc-modal-overlay">
                    <div className="mc-modal">
                        <div className="mc-modal-header">
                            <div>
                                <h2>
                                    Edit{" "}
                                    {editRecord.type === "request"
                                        ? "Mentor Request"
                                        : editRecord.type === "session"
                                            ? "Mentoring Session"
                                            : "Mentor Feedback"}
                                </h2>
                                <p>Update the selected record.</p>
                            </div>

                            <button
                                className="mc-close-btn"
                                onClick={() => setEditRecord(null)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit}>
                            {editRecord.type === "request" && (
                                <>
                                    <div className="mc-form-group">
                                        <label>Startup</label>
                                        <input
                                            value={getStartupName(
                                                editRecord.record.startup_id
                                            )}
                                            disabled
                                        />
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Mentor</label>
                                        <input
                                            value={getMentorName(
                                                editRecord.record.mentor_id
                                            )}
                                            disabled
                                        />
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Request Status *</label>
                                        <select
                                            value={requestEditStatus}
                                            onChange={(event) =>
                                                setRequestEditStatus(event.target.value)
                                            }
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Approved">Approved</option>
                                            <option value="Rejected">Rejected</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    </div>
                                </>
                            )}

                            {editRecord.type === "session" && (
                                <>
                                    <div className="mc-form-group">
                                        <label>Session Title *</label>
                                        <input
                                            value={sessionForm.session_title}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    session_title: event.target.value,
                                                }))
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Description</label>
                                        <textarea
                                            value={sessionForm.session_description}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    session_description: event.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Session Date and Time</label>
                                        <input
                                            type="datetime-local"
                                            value={sessionForm.session_date}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    session_date: event.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Duration (minutes)</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={sessionForm.duration_minutes}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    duration_minutes: event.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    {/* EDIT MEETING LINK */}

                                    <div className="mc-form-group">
                                        <label>Meeting Link</label>
                                        <input
                                            type="url"
                                            value={sessionForm.meeting_link}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    meeting_link: event.target.value,
                                                }))
                                            }
                                            placeholder="https://meet.google.com/..."
                                        />
                                    </div>
                                    <div className="mc-form-group">
                                        <label>Meeting Location</label>

                                        <input
                                            type="text"
                                            value={sessionForm.meeting_location}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    meeting_location: event.target.value,
                                                }))
                                            }
                                            placeholder="Enter meeting location"
                                        />
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Status</label>
                                        <select
                                            value={sessionForm.status}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    status: event.target.value,
                                                }))
                                            }
                                        >
                                            <option value="Scheduled">Scheduled</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Session Notes</label>
                                        <textarea
                                            value={sessionForm.session_notes}
                                            onChange={(event) =>
                                                setSessionForm((previous) => ({
                                                    ...previous,
                                                    session_notes: event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                </>
                            )}

                            {editRecord.type === "feedback" && (
                                <>
                                    <div className="mc-form-group">
                                        <label>Session</label>
                                        <input
                                            value={getSessionTitle(
                                                feedbackForm.session_id
                                            )}
                                            disabled
                                        />
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Rating *</label>
                                        <select
                                            value={feedbackForm.rating}
                                            onChange={(event) =>
                                                setFeedbackForm((previous) => ({
                                                    ...previous,
                                                    rating: event.target.value,
                                                }))
                                            }
                                        >
                                            <option value="5">5 - Excellent</option>
                                            <option value="4">4 - Very Good</option>
                                            <option value="3">3 - Good</option>
                                            <option value="2">2 - Average</option>
                                            <option value="1">1 - Poor</option>
                                        </select>
                                    </div>

                                    <div className="mc-form-group">
                                        <label>Comments</label>
                                        <textarea
                                            rows="4"
                                            value={feedbackForm.comments}
                                            onChange={(event) =>
                                                setFeedbackForm((previous) => ({
                                                    ...previous,
                                                    comments: event.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                </>
                            )}

                            <div className="mc-modal-actions">
                                <button
                                    type="button"
                                    className="mc-cancel-btn"
                                    onClick={() => setEditRecord(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="mc-primary-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Updating..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ======================================
          DELETE CONFIRMATION
      ====================================== */}

            {deleteRecord && (
                <div className="mc-modal-overlay">
                    <div className="mc-modal mc-delete-modal">
                        <div className="mc-modal-header">
                            <div>
                                <h2>Confirm Delete</h2>
                                <p>
                                    Are you sure you want to delete this{" "}
                                    {deleteRecord.type}?
                                </p>
                            </div>

                            <button
                                className="mc-close-btn"
                                onClick={() => setDeleteRecord(null)}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <p className="mc-delete-warning">
                            This action cannot be undone.
                        </p>

                        <div className="mc-modal-actions">
                            <button
                                className="mc-cancel-btn"
                                onClick={() => setDeleteRecord(null)}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                className="mc-delete-confirm-btn"
                                onClick={confirmDelete}
                                disabled={saving}
                            >
                                <Trash2 size={16} />
                                {saving ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MentorConnect;
