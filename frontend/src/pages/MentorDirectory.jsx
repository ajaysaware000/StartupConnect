import React, { useEffect, useMemo, useState } from "react";

import {
  Search,
  Users,
  UserCheck,
  UserRound,
  Building2,
  GraduationCap,
  Eye,
  X,
  Filter,
  Briefcase,
  MapPin,
  Mail,
  Phone,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  getMentors,
  getMentorProgramAssignments,
  getIncubators,
  getPrograms,
} from "../services/api";

import "./MentorDirectory.css";

function MentorDirectory() {
  const [mentors, setMentors] = useState([]);
  const [incubatorList, setIncubatorList] = useState([]);
  const [programList, setProgramList] = useState([]);
  const [allPrograms, setAllPrograms] = useState([]);

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedIncubator, setSelectedIncubator] = useState("All");
  const [selectedProgram, setSelectedProgram] = useState("All");
  const [selectedMentor, setSelectedMentor] = useState(null);

  const [loading, setLoading] = useState(true);
  const [programLoading, setProgramLoading] = useState(false);
  const [error, setError] = useState("");

  // Extract arrays from different possible API response formats.
  const extractArray = (response, key) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.[key])) return response[key];
    if (Array.isArray(response?.data?.[key])) {
      return response.data[key];
    }
    if (Array.isArray(response?.data)) return response.data;
    return [];
  };

  // ==========================================
  // LOAD MENTORS, ASSIGNMENTS, INCUBATORS
  // AND ALL PROGRAMS
  // ==========================================

  const loadMentors = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        mentorResponse,
        assignmentResponse,
        incubatorResponse,
        programResponse,
      ] = await Promise.all([
        getMentors(),
        getMentorProgramAssignments(),
        getIncubators(),
        getPrograms(),
      ]);

      const mentorRecords = extractArray(
        mentorResponse,
        "mentors"
      );

      const assignmentRecords = extractArray(
        assignmentResponse,
        "assignments"
      );

      const incubatorRecords = extractArray(
        incubatorResponse,
        "incubators"
      );

      const programRecords = extractArray(
        programResponse,
        "programs"
      );

      setIncubatorList(incubatorRecords);
      setAllPrograms(programRecords);

      // Group assignments by mentor ID.
      const assignmentsByMentor = {};

      assignmentRecords.forEach((assignment) => {
        const mentorId = String(assignment.mentor_id);

        if (!assignmentsByMentor[mentorId]) {
          assignmentsByMentor[mentorId] = [];
        }

        const assignedProgram = programRecords.find(
          (program) =>
            Number(program.id) === Number(assignment.program_id)
        );

        const assignedIncubator = incubatorRecords.find(
          (incubator) =>
            Number(incubator.id) ===
            Number(assignedProgram?.incubator_id)
        );

        assignmentsByMentor[mentorId].push({
          ...assignment,
          program_name:
            assignedProgram?.title ||
            assignedProgram?.name ||
            `Program #${assignment.program_id}`,
          incubator_name:
            assignedIncubator?.name || "Incubator not found",
          incubator_id: assignedProgram?.incubator_id ?? null,
        });
      });

      // Prepare mentor records for the UI.
      const formattedMentors = mentorRecords.map((mentor) => {
        const assignments =
          assignmentsByMentor[String(mentor.id)] || [];

        const hasActiveAssignment = assignments.some(
          (assignment) => assignment.status === "Active"
        );

        const hasOldAssignment = assignments.some(
          (assignment) => assignment.status === "Old"
        );

        let mentoringStatus = "Unassigned";

        if (hasActiveAssignment) {
          mentoringStatus = "Active";
        } else if (hasOldAssignment) {
          mentoringStatus = "Old";
        }

        const assignedPrograms = [
          ...new Set(
            assignments.map((assignment) => assignment.program_name)
          ),
        ];

        const assignedIncubators = [
          ...new Set(
            assignments
              .map((assignment) => assignment.incubator_name)
              .filter((name) => name !== "Incubator not found")
          ),
        ];

        return {
          id: mentor.id,
          name:
            mentor.full_name ||
            mentor.name ||
            "Unnamed Mentor",
          email: mentor.email || "",
          phone: mentor.phone || "",
          organization: mentor.organization || "",
          designation: mentor.designation || "",
          expertise: mentor.expertise || "",
          experience:
            mentor.experience_years ??
            mentor.experience ??
            0,
          skills: mentor.skills || "",
          location: mentor.location || "",
          bio: mentor.bio || "",
          linkedin_url: mentor.linkedin_url || "",
          verification_status:
            mentor.verification_status || "Pending",
          availability_status:
            mentor.availability_status || "Unavailable",

          assignments,

          programIds: assignments.map((assignment) =>
            Number(assignment.program_id)
          ),

          incubatorIds: assignments
            .map((assignment) => assignment.incubator_id)
            .filter((id) => id !== null)
            .map(Number),

          incubator:
            assignedIncubators.length > 0
              ? assignedIncubators.join(", ")
              : "Not assigned",

          program:
            assignedPrograms.length > 0
              ? assignedPrograms.join(", ")
              : "Not assigned",

          status: mentoringStatus,
        };
      });

      setMentors(formattedMentors);
    } catch (loadError) {
      console.error(
        "Unable to load mentor directory:",
        loadError
      );

      setError(
        loadError.message ||
          "Unable to load mentors from the backend."
      );

      setMentors([]);
      setIncubatorList([]);
      setAllPrograms([]);
      setProgramList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMentors();
  }, []);

  // ==========================================
  // LOAD PROGRAMS WHEN INCUBATOR CHANGES
  // ==========================================

  useEffect(() => {
    let isCurrent = true;

    const loadProgramsForIncubator = async () => {
      setProgramLoading(true);

      try {
        const response =
          selectedIncubator === "All"
            ? await getPrograms()
            : await getPrograms(Number(selectedIncubator));

        const records = extractArray(response, "programs");

        if (isCurrent) {
          setProgramList(records);
        }
      } catch (programError) {
        console.error(
          "Unable to load incubator programs:",
          programError
        );

        if (isCurrent) {
          setProgramList([]);
        }
      } finally {
        if (isCurrent) {
          setProgramLoading(false);
        }
      }
    };

    loadProgramsForIncubator();

    return () => {
      isCurrent = false;
    };
  }, [selectedIncubator]);

  // ==========================================
  // INCUBATORS
  // ==========================================

  const incubators = incubatorList;

  // ==========================================
  // PROGRAMS
  // ==========================================

  const programs = programList;

  // ==========================================
  // SEARCH AND FILTERS
  // ==========================================

  const filteredMentors = useMemo(() => {
    return mentors.filter((mentor) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        mentor.name.toLowerCase().includes(searchText) ||
        mentor.email.toLowerCase().includes(searchText) ||
        mentor.expertise.toLowerCase().includes(searchText) ||
        mentor.organization.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" ||
        mentor.status === statusFilter;

      let matchesIncubator = true;
      let matchesProgram = true;

      if (activeTab === "incubator") {
        if (selectedIncubator !== "All") {
          const selectedIncubatorId = Number(selectedIncubator);

          matchesIncubator = mentor.assignments.some(
            (assignment) =>
              Number(assignment.incubator_id) ===
              selectedIncubatorId
          );
        }

        if (selectedProgram !== "All") {
          const selectedProgramId = Number(selectedProgram);

          matchesProgram = mentor.assignments.some(
            (assignment) =>
              Number(assignment.program_id) ===
              selectedProgramId
          );
        }
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesIncubator &&
        matchesProgram
      );
    });
  }, [
    mentors,
    search,
    statusFilter,
    activeTab,
    selectedIncubator,
    selectedProgram,
  ]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const activeCount = mentors.filter(
    (mentor) => mentor.status === "Active"
  ).length;

  const oldCount = mentors.filter(
    (mentor) => mentor.status === "Old"
  ).length;

  const unassignedCount = mentors.filter(
    (mentor) => mentor.status === "Unassigned"
  ).length;

  const formatStatus = (status) => {
    if (status === "Active") return "Active Mentor";
    if (status === "Old") return "Previously Mentored";
    return "Unassigned";
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="mentor-directory-page">

      {/* Header */}
      <div className="directory-header">
        <div>
          <span className="directory-eyebrow">
            MENTOR MANAGEMENT
          </span>

          <h1>Mentor Directory</h1>

          <p>
            Explore incubator-wise mentors and manage your
            complete mentor network.
          </p>
        </div>

        <button
          type="button"
          className="applications-refresh-button"
          onClick={loadMentors}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh Mentors"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="directory-error-message">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Statistics */}
      <div className="directory-stats">

        <div className="directory-stat-card">
          <div className="directory-stat-icon blue">
            <Users size={21} />
          </div>

          <div>
            <span>Total Mentors</span>
            <h2>{mentors.length}</h2>
          </div>
        </div>

        <div className="directory-stat-card">
          <div className="directory-stat-icon green">
            <UserCheck size={21} />
          </div>

          <div>
            <span>Active Mentors</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="directory-stat-card">
          <div className="directory-stat-icon orange">
            <UserRound size={21} />
          </div>

          <div>
            <span>Old Mentors</span>
            <h2>{oldCount}</h2>
          </div>
        </div>

        <div className="directory-stat-card">
          <div className="directory-stat-icon purple">
            <Building2 size={21} />
          </div>

          <div>
            <span>Incubators</span>
            <h2>{incubators.length}</h2>
          </div>
        </div>

      </div>

      {/* Tabs */}
      <div className="directory-tabs">

        <button
          type="button"
          className={activeTab === "all" ? "active" : ""}
          onClick={() => {
            setActiveTab("all");
            setSelectedIncubator("All");
            setSelectedProgram("All");
          }}
        >
          <Users size={17} />
          All Mentors
        </button>

        <button
          type="button"
          className={
            activeTab === "incubator" ? "active" : ""
          }
          onClick={() => {
            setActiveTab("incubator");
            setSelectedIncubator("All");
            setSelectedProgram("All");
          }}
        >
          <Building2 size={17} />
          Incubator-wise Mentors
        </button>

      </div>

      {/* Incubator and Program Filters */}
      {activeTab === "incubator" && (
        <div className="directory-filter-panel">

          <div className="directory-filter-heading">
            <Filter size={18} />
            <strong>Incubator & Program Selection</strong>
          </div>

          <div className="directory-filter-grid">

            {/* Incubator Selection */}
            <div>
              <label htmlFor="directory-incubator">
                Select Incubator
              </label>

              <select
                id="directory-incubator"
                value={selectedIncubator}
                onChange={(event) => {
                  setSelectedIncubator(event.target.value);
                  setSelectedProgram("All");
                }}
              >
                <option value="All">
                  All Incubators
                </option>

                {incubators.map((incubator) => (
                  <option
                    key={incubator.id}
                    value={String(incubator.id)}
                  >
                    {incubator.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Program Selection */}
            <div>
              <label htmlFor="directory-program">
                Select Program
              </label>

              <select
                id="directory-program"
                value={selectedProgram}
                onChange={(event) =>
                  setSelectedProgram(event.target.value)
                }
                disabled={programLoading}
              >
                <option value="All">
                  {programLoading
                    ? "Loading programs..."
                    : "All Programs"}
                </option>

                {programs.map((program) => (
                  <option
                    key={program.id}
                    value={String(program.id)}
                  >
                    {program.title ||
                      program.name ||
                      `Program #${program.id}`}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {incubators.length === 0 && (
            <p className="directory-filter-note">
              No incubators are available. Please add an
              incubator before using incubator-wise filtering.
            </p>
          )}

          {selectedIncubator !== "All" &&
            !programLoading &&
            programs.length === 0 && (
              <p className="directory-filter-note">
                No programs are currently associated with this
                incubator.
              </p>
            )}

        </div>
      )}

      {/* Search and Status Filter */}
      <div className="directory-toolbar">

        <div className="directory-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search mentor, email, expertise or organization..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          aria-label="Filter mentors by status"
        >
          <option value="All">All Mentors</option>
          <option value="Active">Active Mentors</option>
          <option value="Old">Old Mentors</option>
          <option value="Unassigned">
            Unassigned Mentors
          </option>
        </select>

      </div>

      {/* Results Heading */}
      <div className="directory-results-heading">
        <div>
          <h2>
            {activeTab === "incubator"
              ? "Incubator Mentor List"
              : "All Mentors"}
          </h2>

          <p>{filteredMentors.length} mentor(s) found</p>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="directory-empty">
          <Users size={36} />
          <h3>Loading mentors...</h3>
          <p>Fetching mentor records from the database.</p>
        </div>
      ) : filteredMentors.length > 0 ? (

        /* Mentor Cards */
        <div className="directory-mentor-grid">

          {filteredMentors.map((mentor) => (
            <div
              className="directory-mentor-card"
              key={mentor.id}
            >

              <div className="directory-card-top">
                <div className="directory-mentor-avatar">
                  {mentor.name.charAt(0).toUpperCase()}
                </div>

                <span
                  className={`directory-status ${mentor.status.toLowerCase()}`}
                >
                  {formatStatus(mentor.status)}
                </span>
              </div>

              <h3>{mentor.name}</h3>

              <p className="directory-mentor-designation">
                {mentor.designation ||
                  "Designation not provided"}
              </p>

              <div className="directory-mentor-info">

                <div>
                  <GraduationCap size={15} />
                  <span>
                    {mentor.expertise || "Not provided"}
                  </span>
                </div>

                <div>
                  <Briefcase size={15} />
                  <span>
                    {mentor.experience} years experience
                  </span>
                </div>

                <div>
                  <Building2 size={15} />
                  <span>{mentor.incubator}</span>
                </div>

                <div>
                  <MapPin size={15} />
                  <span>
                    {mentor.location || "Not provided"}
                  </span>
                </div>

              </div>

              <div className="directory-card-footer">
                <span>{mentor.program}</span>

                <button
                  type="button"
                  onClick={() => setSelectedMentor(mentor)}
                >
                  <Eye size={15} />
                  View Profile
                </button>
              </div>

            </div>
          ))}

        </div>

      ) : (

        <div className="directory-empty">
          <Users size={36} />

          <h3>No mentors found</h3>

          <p>
            {error
              ? "Please check the backend connection and refresh."
              : "Try changing your search or filters."}
          </p>
        </div>

      )}

      {/* Mentor Profile Modal */}
      {selectedMentor && (
        <div
          className="directory-modal-overlay"
          onClick={() => setSelectedMentor(null)}
        >

          <div
            className="directory-profile-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="directory-modal-header">
              <div>
                <h2>Mentor Profile</h2>
                <p>Complete mentor information</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                aria-label="Close profile"
              >
                <X size={21} />
              </button>
            </div>

            <div className="directory-profile-heading">

              <div className="directory-profile-avatar">
                {selectedMentor.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3>{selectedMentor.name}</h3>

                <p>
                  {selectedMentor.designation || "Mentor"}
                </p>

                <span
                  className={`directory-status ${selectedMentor.status.toLowerCase()}`}
                >
                  {formatStatus(selectedMentor.status)}
                </span>
              </div>

            </div>

            <div className="directory-profile-details">

              <div>
                <Mail size={16} />
                <span>
                  {selectedMentor.email || "Not provided"}
                </span>
              </div>

              <div>
                <Phone size={16} />
                <span>
                  {selectedMentor.phone || "Not provided"}
                </span>
              </div>

              <div>
                <Building2 size={16} />
                <span>
                  {selectedMentor.organization || "Not provided"}
                </span>
              </div>

              <div>
                <GraduationCap size={16} />
                <span>
                  {selectedMentor.expertise || "Not provided"}
                </span>
              </div>

              <div>
                <Briefcase size={16} />
                <span>
                  {selectedMentor.experience} years experience
                </span>
              </div>

              <div>
                <MapPin size={16} />
                <span>
                  {selectedMentor.location || "Not provided"}
                </span>
              </div>

            </div>

            <div className="directory-profile-section">
              <h4>Skills</h4>
              <p>
                {selectedMentor.skills || "Not provided"}
              </p>
            </div>

            <div className="directory-profile-section">
              <h4>Mentoring Status</h4>
              <p>{formatStatus(selectedMentor.status)}</p>
            </div>

            <div className="directory-profile-section">
              <h4>Availability</h4>
              <p>{selectedMentor.availability_status}</p>
            </div>

            <div className="directory-profile-section">
              <h4>Verification Status</h4>
              <p>{selectedMentor.verification_status}</p>
            </div>

            <div className="directory-profile-section">
              <h4>LinkedIn Profile</h4>

              {selectedMentor.linkedin_url ? (
                <a
                  href={selectedMentor.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {selectedMentor.linkedin_url}
                </a>
              ) : (
                <p>Not provided</p>
              )}
            </div>

            <div className="directory-profile-section">
              <h4>Incubator & Program</h4>

              <p>
                {selectedMentor.incubator} —{" "}
                {selectedMentor.program}
              </p>
            </div>

            <div className="directory-profile-section">
              <h4>Program Assignment History</h4>

              {selectedMentor.assignments.length > 0 ? (
                <ul>
                  {selectedMentor.assignments.map(
                    (assignment) => (
                      <li key={assignment.id}>
                        <strong>
                          {assignment.program_name}
                        </strong>
                        {" — "}
                        {assignment.incubator_name}
                        {" — "}
                        <span>{assignment.status}</span>
                      </li>
                    )
                  )}
                </ul>
              ) : (
                <p>No program assignments found.</p>
              )}
            </div>

            <div className="directory-profile-section">
              <h4>Professional Bio</h4>
              <p>
                {selectedMentor.bio || "No bio available."}
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default MentorDirectory;