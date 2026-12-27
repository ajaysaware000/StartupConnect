
import React, { useEffect, useState } from "react";
import {
  getMentors,
  getStartups,
  getMentorStartupMatches,
  createMentorStartupMatch,
  updateMentorStartupMatch,
  deleteMentorStartupMatch,
} from "../services/api";

import "./MentorStartupMatching.css";

function MentorStartupMatching() {
  const [mentors, setMentors] = useState([]);
  const [startups, setStartups] = useState([]);
  const [matches, setMatches] = useState([]);

  const [mentorId, setMentorId] = useState("");
  const [startupId, setStartupId] = useState("");
  const [matchReason, setMatchReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [mentorData, startupData, matchData] =
        await Promise.all([
          getMentors(),
          getStartups(),
          getMentorStartupMatches(),
        ]);

      setMentors(mentorData.mentors || []);
      setStartups(startupData.startups || []);
      setMatches(matchData.matches || []);
    } catch (err) {
      setError(err.message || "Unable to load matching data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateMatch = async (event) => {
    event.preventDefault();

    if (!mentorId || !startupId) {
      setError("Please select both a mentor and a startup.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await createMentorStartupMatch({
        mentor_id: Number(mentorId),
        startup_id: Number(startupId),
        match_reason: matchReason.trim() || null,
      });

      setMessage("Mentor assigned to startup successfully.");

      setMentorId("");
      setStartupId("");
      setMatchReason("");

      await loadData();
    } catch (err) {
      setError(err.message || "Could not create match.");
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteMatch = async (matchId) => {
    if (!window.confirm("Complete this mentor-startup match?")) return;

    try {
      setError("");
      setMessage("");

      await updateMentorStartupMatch(matchId, {
        status: "Completed",
      });

      setMessage("Match completed successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not update match.");
    }
  };

  const handleRemoveMatch = async (matchId) => {
    if (
      !window.confirm(
        "Remove this active match? Its history will be preserved."
      )
    ) return;

    try {
      setError("");
      setMessage("");

      await deleteMentorStartupMatch(matchId);

      setMessage("Match removed from active matches.");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not remove match.");
    }
  };

  const availableMentors = mentors.filter(
    (mentor) =>
      mentor.verification_status === "Verified" &&
      mentor.availability_status !== "Unavailable"
  );

  const activeMatches = matches.filter(
    (match) => match.status === "Active"
  );

  const completedMatches = matches.filter(
    (match) => match.status === "Completed"
  );

  const getMentorName = (id) =>
    mentors.find((mentor) => mentor.id === id)?.full_name ||
    `Mentor #${id}`;

  const getStartupName = (id) =>
    startups.find((startup) => startup.id === id)?.name ||
    `Startup #${id}`;

  if (loading) {
    return (
      <div className="matching-page">
        <p className="matching-loading">Loading matching data...</p>
      </div>
    );
  }

  return (
    <div className="matching-page">
      <div className="matching-header">
        <div>
          <h1>Mentor–Startup Matching</h1>
          <p>
            Connect verified mentors with startups and manage
            mentoring assignments.
          </p>
        </div>

        <button className="matching-refresh" onClick={loadData}>
          Refresh
        </button>
      </div>

      {error && <div className="matching-alert error">{error}</div>}
      {message && (
        <div className="matching-alert success">{message}</div>
      )}

      <div className="matching-stats">
        <StatCard title="Available Mentors" value={availableMentors.length} />
        <StatCard title="Registered Startups" value={startups.length} />
        <StatCard title="Active Matches" value={activeMatches.length} />
        <StatCard title="Completed Matches" value={completedMatches.length} />
      </div>

      <section className="matching-card">
        <h2>Assign Mentor to Startup</h2>

        <form onSubmit={handleCreateMatch}>
          <div className="matching-form-grid">
            <div className="matching-field">
              <label>Select Mentor *</label>
              <select
                value={mentorId}
                onChange={(event) => setMentorId(event.target.value)}
                required
              >
                <option value="">Choose a verified mentor</option>
                {availableMentors.map((mentor) => (
                  <option key={mentor.id} value={mentor.id}>
                    {mentor.full_name} – {mentor.expertise}
                  </option>
                ))}
              </select>
            </div>

            <div className="matching-field">
              <label>Select Startup *</label>
              <select
                value={startupId}
                onChange={(event) => setStartupId(event.target.value)}
                required
              >
                <option value="">Choose a startup</option>
                {startups.map((startup) => (
                  <option key={startup.id} value={startup.id}>
                    {startup.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="matching-field full-width">
              <label>Matching Reason</label>
              <textarea
                rows="3"
                value={matchReason}
                onChange={(event) => setMatchReason(event.target.value)}
                placeholder="Explain why this mentor is suitable for the startup..."
              />
            </div>
          </div>

          <button
            type="submit"
            className="matching-primary-btn"
            disabled={saving}
          >
            {saving ? "Assigning..." : "Assign Mentor"}
          </button>
        </form>
      </section>

      <section className="matching-card">
        <h2>Active Matches</h2>

        <MatchTable
          matches={activeMatches}
          getMentorName={getMentorName}
          getStartupName={getStartupName}
          onComplete={handleCompleteMatch}
          onRemove={handleRemoveMatch}
          active
        />
      </section>

      <section className="matching-card">
        <h2>Matching History</h2>

        <MatchTable
          matches={completedMatches}
          getMentorName={getMentorName}
          getStartupName={getStartupName}
        />
      </section>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="matching-stat-card">
      <p>{title}</p>
      <h3>{value}</h3>
    </div>
  );
}

function MatchTable({
  matches,
  getMentorName,
  getStartupName,
  onComplete,
  onRemove,
  active = false,
}) {
  if (!matches.length) {
    return <p className="matching-empty">No matching records found.</p>;
  }

  return (
    <div className="matching-table-wrapper">
      <table className="matching-table">
        <thead>
          <tr>
            <th>Match ID</th>
            <th>Mentor</th>
            <th>Startup</th>
            <th>Matching Reason</th>
            <th>Status</th>
            <th>Assigned At</th>
            {active && <th>Actions</th>}
          </tr>
        </thead>

        <tbody>
          {matches.map((match) => (
            <tr key={match.id}>
              <td>#{match.id}</td>
              <td>{getMentorName(match.mentor_id)}</td>
              <td>{getStartupName(match.startup_id)}</td>
              <td>{match.match_reason || "Not provided"}</td>
              <td>
                <span
                  className={`matching-status ${
                    match.status === "Active" ? "active" : "completed"
                  }`}
                >
                  {match.status}
                </span>
              </td>
              <td>
                {match.assigned_at
                  ? new Date(match.assigned_at).toLocaleDateString()
                  : "-"}
              </td>

              {active && (
                <td>
                  <div className="matching-actions">
                    <button
                      className="matching-complete-btn"
                      onClick={() => onComplete(match.id)}
                    >
                      Complete
                    </button>

                    <button
                      className="matching-delete-btn"
                      onClick={() => onRemove(match.id)}
                    >
                      Remove
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default MentorStartupMatching;
