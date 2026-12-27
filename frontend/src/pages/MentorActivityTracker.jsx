
import React, { useEffect, useMemo, useState } from "react";

import {
  getMentorActivitySummary,
  getMentors,
  getMentorSessions,
  getStartupProgress,
  getMentorFeedback,
  getStartups,
  createMentorFeedback,
} from "../services/api";

import "./MentorActivityTracker.css";

const getArray = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) {
      return response[key];
    }
  }

  if (Array.isArray(response?.data)) return response.data;

  return [];
};

const getName = (items, id, fallback = "Unknown") => {
  const item = items.find(
    (record) => String(record.id) === String(id)
  );

  if (!item) return fallback;

  return (
    item.name ||
    item.full_name ||
    item.mentor_name ||
    item.startup_name ||
    item.company_name ||
    item.organization_name ||
    fallback
  );
};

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

const MentorActivityTracker = () => {
  const [summary, setSummary] = useState({
    total_mentors: 0,
    total_sessions: 0,
    completed_sessions: 0,
    total_mentoring_hours: 0,
  });

  const [mentors, setMentors] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [startups, setStartups] = useState([]);
  const [startupProgress, setStartupProgress] = useState([]);
  const [feedback, setFeedback] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const [startupForm, setStartupForm] = useState({
    session_id: "",
    rating: 5,
    comments: "",
  });

  const [mentorForm, setMentorForm] = useState({
    session_id: "",
    rating: 5,
    comments: "",
  });

  const [submittingStartupFeedback, setSubmittingStartupFeedback] =
    useState(false);

  const [submittingMentorFeedback, setSubmittingMentorFeedback] =
    useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        summaryResponse,
        mentorsResponse,
        sessionsResponse,
        progressResponse,
        feedbackResponse,
        startupsResponse,
      ] = await Promise.all([
        getMentorActivitySummary(),
        getMentors(),
        getMentorSessions(),
        getStartupProgress(),
        getMentorFeedback(),
        getStartups(),
      ]);

      setSummary(
        summaryResponse?.summary || {
          total_mentors: 0,
          total_sessions: 0,
          completed_sessions: 0,
          total_mentoring_hours: 0,
        }
      );

      setMentors(
        getArray(mentorsResponse, ["mentors", "data"])
      );

      setSessions(
        getArray(sessionsResponse, [
          "mentor_sessions",
          "sessions",
          "data",
        ])
      );

      setStartupProgress(
        getArray(progressResponse, [
          "startup_progress",
          "progress",
          "data",
        ])
      );

      setFeedback(
        getArray(feedbackResponse, [
          "feedback",
          "mentor_feedback",
          "data",
        ])
      );

      setStartups(
        getArray(startupsResponse, ["startups", "data"])
      );
    } catch (err) {
      console.error("Mentor Activity Tracker error:", err);

      setError(
        err?.response?.data?.detail ||
        err?.message ||
        "Unable to load mentor activity data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Completed sessions, ignoring capitalization and extra spaces.
  const completedSessions = useMemo(
    () =>
      sessions.filter(
        (session) =>
          String(session.status || "")
            .trim()
            .toLowerCase() === "completed"
      ),
    [sessions]
  );

  const startupFeedback = feedback.filter(
    (item) => item.feedback_type === "StartupToMentor"
  );

  const mentorFeedback = feedback.filter(
    (item) => item.feedback_type === "MentorToStartup"
  );

  const calculateAverage = (items) => {
    if (!items.length) return "0.0";

    const total = items.reduce(
      (sum, item) => sum + Number(item.rating || 0),
      0
    );

    return (total / items.length).toFixed(1);
  };

  const averageStartupRating = calculateAverage(startupFeedback);
  const averageMentorRating = calculateAverage(mentorFeedback);

  const getSessionDetails = (sessionId) =>
    sessions.find(
      (session) => String(session.id) === String(sessionId)
    );

  const submitFeedback = async (event, type) => {
    event.preventDefault();
    setFeedbackMessage("");

    const isStartupFeedback = type === "StartupToMentor";

    const form = isStartupFeedback ? startupForm : mentorForm;

    const setSubmitting = isStartupFeedback
      ? setSubmittingStartupFeedback
      : setSubmittingMentorFeedback;

    if (!form.session_id) {
      setFeedbackMessage("Please select a completed session.");
      return;
    }

    const selectedSession = getSessionDetails(form.session_id);

    if (!selectedSession) {
      setFeedbackMessage("Selected session was not found.");
      return;
    }

    if (
      String(selectedSession.status || "")
        .trim()
        .toLowerCase() !== "completed"
    ) {
      setFeedbackMessage(
        "Feedback can only be submitted for completed sessions."
      );
      return;
    }

    const alreadySubmitted = feedback.some(
      (item) =>
        String(item.session_id) === String(form.session_id) &&
        item.feedback_type === type
    );

    if (alreadySubmitted) {
      setFeedbackMessage(
        "This feedback type has already been submitted for the selected session."
      );
      return;
    }

    const payload = {
      session_id: Number(form.session_id),
      startup_id: Number(selectedSession.startup_id),
      mentor_id: Number(selectedSession.mentor_id),
      rating: Number(form.rating),
      comments: form.comments.trim() || null,
      feedback_type: type,
    };

    if (!payload.startup_id || !payload.mentor_id) {
      setFeedbackMessage(
        "The selected session does not contain a valid startup or mentor ID."
      );
      return;
    }

    try {
      setSubmitting(true);

      await createMentorFeedback(payload);

      setFeedbackMessage(
        isStartupFeedback
          ? "Startup feedback submitted successfully!"
          : "Mentor feedback submitted successfully!"
      );

      if (isStartupFeedback) {
        setStartupForm({
          session_id: "",
          rating: 5,
          comments: "",
        });
      } else {
        setMentorForm({
          session_id: "",
          rating: 5,
          comments: "",
        });
      }

      await loadDashboard();
    } catch (err) {
      console.error("Feedback submission error:", err);

      setFeedbackMessage(
        err?.response?.data?.detail ||
        err?.message ||
        "Unable to submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const monthlyReports = useMemo(() => {
    const reports = {};

    sessions.forEach((session) => {
      if (!session.session_date) return;

      const date = new Date(session.session_date);

      if (Number.isNaN(date.getTime())) return;

      const month = date.toLocaleString("en-IN", {
        month: "long",
        year: "numeric",
      });

      if (!reports[month]) {
        reports[month] = {
          month,
          total: 0,
          completed: 0,
          cancelled: 0,
          hours: 0,
          mentors: new Set(),
        };
      }

      reports[month].total += 1;

      if (session.status === "Completed") {
        reports[month].completed += 1;
        reports[month].hours +=
          Number(session.duration_minutes || 0) / 60;
      }

      if (session.status === "Cancelled") {
        reports[month].cancelled += 1;
      }

      if (session.mentor_id) {
        reports[month].mentors.add(session.mentor_id);
      }
    });

    return Object.values(reports).map((report) => ({
      ...report,
      hours: report.hours.toFixed(2),
      activeMentors: report.mentors.size,
    }));
  }, [sessions]);

  const activeMentors = new Set(
    sessions
      .filter((session) =>
        ["Scheduled", "Completed"].includes(session.status)
      )
      .map((session) => session.mentor_id)
  );

  const completedMentors = new Set(
    sessions
      .filter((session) => session.status === "Completed")
      .map((session) => session.mentor_id)
  );

  const engagementRate = mentors.length
    ? ((activeMentors.size / mentors.length) * 100).toFixed(1)
    : "0.0";

  const getPerformanceLabel = (rating) => {
    const value = Number(rating);

    if (value >= 4.5) return "Excellent";
    if (value >= 3.5) return "Good";
    if (value >= 2.5) return "Average";

    return "Needs Improvement";
  };

  if (loading) {
    return (
      <div className="mentor-activity-tracker">
        <p>Loading mentor activity dashboard...</p>
      </div>
    );
  }

  return (
    <div className="mentor-activity-tracker">

      {/* Header */}
      <div className="mentor-tracker-header">
        <h1>Mentor Activity & Performance Tracker</h1>
        <p>
          Monitor mentoring activities, startup progress,
          feedback and mentor engagement.
        </p>
      </div>

      {error && (
        <div className="mentor-tracker-error">
          {error}
          <button onClick={loadDashboard}>Retry</button>
        </div>
      )}

      {/* Dashboard Summary */}
      <div className="mentor-tracker-stats">
        <div className="mentor-tracker-card">
          <h3>Total Mentors</h3>
          <h2>{summary.total_mentors}</h2>
        </div>

        <div className="mentor-tracker-card">
          <h3>Total Sessions</h3>
          <h2>{summary.total_sessions}</h2>
        </div>

        <div className="mentor-tracker-card">
          <h3>Completed Sessions</h3>
          <h2>{summary.completed_sessions}</h2>
        </div>

        <div className="mentor-tracker-card">
          <h3>Mentoring Hours</h3>
          <h2>{summary.total_mentoring_hours}</h2>
        </div>
      </div>

      {/* Mentor Activity Overview */}
      <section className="mentor-tracker-section">
        <h2>Mentor Activity Overview</h2>

        <div className="mentor-tracker-table-wrapper">
          <table className="mentor-tracker-table">
            <thead>
              <tr>
                <th>Mentor</th>
                <th>Total Sessions</th>
                <th>Completed</th>
                <th>Scheduled</th>
                <th>Mentoring Hours</th>
              </tr>
            </thead>

            <tbody>
              {mentors.map((mentor) => {
                const mentorSessions = sessions.filter(
                  (session) =>
                    String(session.mentor_id) === String(mentor.id)
                );

                const completed = mentorSessions.filter(
                  (session) =>
                    String(session.status).toLowerCase() === "completed"
                );

                const minutes = completed.reduce(
                  (total, session) =>
                    total + Number(session.duration_minutes || 0),
                  0
                );

                return (
                  <tr key={mentor.id}>
                    <td>
                      {getName(mentors, mentor.id, "Unknown")}
                    </td>
                    <td>{mentorSessions.length}</td>
                    <td>{completed.length}</td>
                    <td>
                      {
                        mentorSessions.filter(
                          (session) =>
                            String(session.status).toLowerCase() ===
                            "scheduled"
                        ).length
                      }
                    </td>
                    <td>{(minutes / 60).toFixed(2)}</td>
                  </tr>
                );
              })}

              {!mentors.length && (
                <tr>
                  <td colSpan="5">No mentor records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Startup Mentoring Progress */}
      <section className="mentor-tracker-section">
        <h2>Startup Mentoring Progress</h2>

        <div className="mentor-tracker-table-wrapper">
          <table className="mentor-tracker-table">
            <thead>
              <tr>
                <th>Startup</th>
                <th>Sector</th>
                <th>Current Goal</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Deadline</th>
              </tr>
            </thead>

            <tbody>
              {startupProgress.map((item, index) => (
                <tr key={item.id || index}>
                  <td>
                    {item.startup_name ||
                      getName(startups, item.startup_id, "Not linked")}
                  </td>
                  <td>{item.sector || "—"}</td>
                  <td>{item.current_goal || "—"}</td>
                  <td>
                    <div className="mentor-progress-cell">
                      <span>
                        {item.progress_percentage || 0}%
                      </span>

                      <div className="mentor-progress-bar">
                        <div
                          className="mentor-progress-fill"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(
                                0,
                                Number(item.progress_percentage || 0)
                              )
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>{item.status || "—"}</td>
                  <td>{formatDate(item.deadline)}</td>
                </tr>
              ))}

              {!startupProgress.length && (
                <tr>
                  <td colSpan="6">
                    No startup progress records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Session History */}
      <section className="mentor-tracker-section">
        <h2>Mentoring Session History</h2>

        <div className="mentor-tracker-table-wrapper">
          <table className="mentor-tracker-table">
            <thead>
              <tr>
                <th>Session</th>
                <th>Mentor</th>
                <th>Startup</th>
                <th>Date</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {sessions.map((session) => (
                <tr key={session.id}>
                  <td>
                    {session.session_title || "Mentoring Session"}
                  </td>
                  <td>{getName(mentors, session.mentor_id)}</td>
                  <td>{getName(startups, session.startup_id)}</td>
                  <td>{formatDate(session.session_date)}</td>
                  <td>{session.duration_minutes || 0} min</td>
                  <td>{session.status || "—"}</td>
                </tr>
              ))}

              {!sessions.length && (
                <tr>
                  <td colSpan="6">No mentoring sessions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two-Way Feedback */}
      <section className="mentor-tracker-section">
        <h2>Two-Way Feedback Management</h2>

        <p>
          Submit feedback after a completed mentoring session.
          Each session can have one feedback entry from each side.
        </p>

        <div className="mentor-tracker-stats">
          <div className="mentor-tracker-card">
            <h3>Startup → Mentor Average</h3>
            <h2>{averageStartupRating}/5</h2>
            <p>{startupFeedback.length} submissions</p>
          </div>

          <div className="mentor-tracker-card">
            <h3>Mentor → Startup Average</h3>
            <h2>{averageMentorRating}/5</h2>
            <p>{mentorFeedback.length} submissions</p>
          </div>
        </div>

        {feedbackMessage && (
          <div className="mentor-tracker-error">
            {feedbackMessage}
          </div>
        )}

        <div className="mentor-feedback-grid">

          {/* Startup to Mentor */}
          <div className="mentor-feedback-form-card">
            <h3>Startup → Mentor Feedback</h3>

            <p>
              Rate the mentor's guidance, communication and support.
            </p>

            <form
              onSubmit={(event) =>
                submitFeedback(event, "StartupToMentor")
              }
            >
              <label>Select Completed Session</label>

              <select
                value={startupForm.session_id}
                onChange={(event) =>
                  setStartupForm({
                    ...startupForm,
                    session_id: event.target.value,
                  })
                }
                required
              >
                <option value="">Select a session</option>

                {completedSessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.session_title || "Mentoring Session"}
                    {" - Session #"}
                    {session.id}
                  </option>
                ))}
              </select>

              <label>Overall Rating</label>

              <select
                value={startupForm.rating}
                onChange={(event) =>
                  setStartupForm({
                    ...startupForm,
                    rating: Number(event.target.value),
                  })
                }
              >
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Very Good</option>
                <option value="3">3 - Good</option>
                <option value="2">2 - Average</option>
                <option value="1">1 - Poor</option>
              </select>

              <label>Comments</label>

              <textarea
                value={startupForm.comments}
                onChange={(event) =>
                  setStartupForm({
                    ...startupForm,
                    comments: event.target.value,
                  })
                }
                placeholder="Share feedback about mentor guidance and support..."
                rows="4"
              />

              <button
                type="submit"
                disabled={submittingStartupFeedback}
              >
                {submittingStartupFeedback
                  ? "Submitting..."
                  : "Submit Startup Feedback"}
              </button>
            </form>
          </div>

          {/* Mentor to Startup */}
          <div className="mentor-feedback-form-card">
            <h3>Mentor → Startup Feedback</h3>

            <p>
              Rate the startup's participation, commitment and progress.
            </p>

            <form
              onSubmit={(event) =>
                submitFeedback(event, "MentorToStartup")
              }
            >
              <label>Select Completed Session</label>

              <select
                value={mentorForm.session_id}
                onChange={(event) =>
                  setMentorForm({
                    ...mentorForm,
                    session_id: event.target.value,
                  })
                }
                required
              >
                <option value="">Select a session</option>

                {completedSessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.session_title || "Mentoring Session"}
                    {" - Session #"}
                    {session.id}
                  </option>
                ))}
              </select>

              <label>Overall Rating</label>

              <select
                value={mentorForm.rating}
                onChange={(event) =>
                  setMentorForm({
                    ...mentorForm,
                    rating: Number(event.target.value),
                  })
                }
              >
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Very Good</option>
                <option value="3">3 - Good</option>
                <option value="2">2 - Average</option>
                <option value="1">1 - Poor</option>
              </select>

              <label>Comments</label>

              <textarea
                value={mentorForm.comments}
                onChange={(event) =>
                  setMentorForm({
                    ...mentorForm,
                    comments: event.target.value,
                  })
                }
                placeholder="Share feedback about startup participation and commitment..."
                rows="4"
              />

              <button
                type="submit"
                disabled={submittingMentorFeedback}
              >
                {submittingMentorFeedback
                  ? "Submitting..."
                  : "Submit Mentor Feedback"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Feedback History */}
      <section className="mentor-tracker-section">
        <h2>Feedback History</h2>

        <div className="mentor-tracker-table-wrapper">
          <table className="mentor-tracker-table">
            <thead>
              <tr>
                <th>Feedback Type</th>
                <th>Session ID</th>
                <th>Mentor</th>
                <th>Startup</th>
                <th>Rating</th>
                <th>Comments</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {feedback.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.feedback_type === "StartupToMentor"
                      ? "Startup → Mentor"
                      : item.feedback_type === "MentorToStartup"
                      ? "Mentor → Startup"
                      : item.feedback_type || "—"}
                  </td>

                  <td>{item.session_id}</td>

                  <td>
                    {getName(mentors, item.mentor_id)}
                  </td>

                  <td>
                    {getName(startups, item.startup_id)}
                  </td>

                  <td>{item.rating}/5</td>
                  <td>{item.comments || "—"}</td>
                  <td>{formatDate(item.created_at)}</td>
                </tr>
              ))}

              {!feedback.length && (
                <tr>
                  <td colSpan="7">
                    No feedback submitted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mentor Performance Evaluation */}
      <section className="mentor-tracker-section">
        <h2>Mentor Performance Evaluation</h2>

        <div className="mentor-tracker-table-wrapper">
          <table className="mentor-tracker-table">
            <thead>
              <tr>
                <th>Mentor</th>
                <th>Feedback Count</th>
                <th>Average Rating</th>
                <th>Performance</th>
              </tr>
            </thead>

            <tbody>
              {mentors.map((mentor) => {
                const mentorRatings = startupFeedback.filter(
                  (item) =>
                    String(item.mentor_id) === String(mentor.id)
                );

                const average = calculateAverage(mentorRatings);

                return (
                  <tr key={mentor.id}>
                    <td>{getName(mentors, mentor.id)}</td>
                    <td>{mentorRatings.length}</td>
                    <td>{average}/5</td>
                    <td>{getPerformanceLabel(average)}</td>
                  </tr>
                );
              })}

              {!mentors.length && (
                <tr>
                  <td colSpan="4">No mentor records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Monthly Activity Reports */}
      <section className="mentor-tracker-section">
        <h2>Monthly Activity Reports</h2>

        <div className="mentor-tracker-table-wrapper">
          <table className="mentor-tracker-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Total Sessions</th>
                <th>Completed</th>
                <th>Cancelled</th>
                <th>Mentoring Hours</th>
                <th>Active Mentors</th>
              </tr>
            </thead>

            <tbody>
              {monthlyReports.map((report) => (
                <tr key={report.month}>
                  <td>{report.month}</td>
                  <td>{report.total}</td>
                  <td>{report.completed}</td>
                  <td>{report.cancelled}</td>
                  <td>{report.hours}</td>
                  <td>{report.activeMentors}</td>
                </tr>
              ))}

              {!monthlyReports.length && (
                <tr>
                  <td colSpan="6">
                    No monthly activity available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mentor Engagement Statistics */}
      <section className="mentor-tracker-section">
        <h2>Mentor Engagement Statistics</h2>

        <div className="mentor-tracker-stats">
          <div className="mentor-tracker-card">
            <h3>Total Mentors</h3>
            <h2>{mentors.length}</h2>
          </div>

          <div className="mentor-tracker-card">
            <h3>Mentors Conducting Sessions</h3>
            <h2>{activeMentors.size}</h2>
          </div>

          <div className="mentor-tracker-card">
            <h3>Mentors With Completed Sessions</h3>
            <h2>{completedMentors.size}</h2>
          </div>

          <div className="mentor-tracker-card">
            <h3>Overall Engagement Rate</h3>
            <h2>{engagementRate}%</h2>
          </div>
        </div>
      </section>

    </div>
  );
};

export default MentorActivityTracker;
