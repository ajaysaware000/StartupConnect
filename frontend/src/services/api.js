
const API_BASE_URL = "https://startupconnect-boax.onrender.com";

// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

async function apiRequest(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch (error) {
    console.error("Backend connection error:", error);

    throw new Error(
      "Cannot connect to the backend. Make sure FastAPI is running at http://127.0.0.1:8000."
    );
  }

  const responseText = await response.text();
  let data = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      if (!response.ok) {
        throw new Error(
          `Backend request failed with status ${response.status}.`
        );
      }

      throw new Error("Invalid response received from backend.");
    }
  }

  if (!response.ok) {
    let errorMessage = "Something went wrong with the API request.";

    if (typeof data.detail === "string") {
      errorMessage = data.detail;
    } else if (Array.isArray(data.detail)) {
      errorMessage = data.detail
        .map((item) => item.msg || "Invalid input")
        .join(", ");
    } else if (typeof data.message === "string") {
      errorMessage = data.message;
    }

    if (response.status === 401) {
      throw new Error(
        `Authentication required (401): ${errorMessage}. This API request was not redirected to the login page.`
      );
    }

    if (response.status === 403) {
      throw new Error(`Access forbidden (403): ${errorMessage}`);
    }

    if (response.status === 404) {
      throw new Error(`API endpoint not found (404): ${errorMessage}`);
    }

    if (response.status >= 500) {
      throw new Error(
        `Backend server error (${response.status}): ${errorMessage}`
      );
    }

    throw new Error(errorMessage);
  }

  return data;
}

// ==========================================
// STARTUP MANAGEMENT APIs
// ==========================================

export async function checkBackendConnection() {
  return apiRequest("/health");
}

export async function getStartups() {
  return apiRequest("/startups");
}

export async function getStartupById(id) {
  return apiRequest(`/startups/${id}`);
}

export async function createStartup(startupData) {
  return apiRequest("/startups", {
    method: "POST",
    body: JSON.stringify(startupData),
  });
}

export async function updateStartup(id, startupData) {
  return apiRequest(`/startups/${id}`, {
    method: "PUT",
    body: JSON.stringify(startupData),
  });
}

export async function updateStartupStatus(id, status) {
  const allowedStatuses = [
    "Pending",
    "Approved",
    "Under Review",
    "Rejected",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid startup status.");
  }

  return apiRequest(`/startups/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export async function deleteStartup(id) {
  return apiRequest(`/startups/${id}`, {
    method: "DELETE",
  });
}

// ==========================================
// MENTOR MANAGEMENT APIs
// ==========================================

// Submit mentor onboarding application
export async function createMentorApplication(applicationData) {
  return apiRequest("/mentor-applications", {
    method: "POST",
    body: JSON.stringify(applicationData),
  });
}
export async function getMentors() {
  return apiRequest("/mentors");
}

export async function getMentorById(id) {
  return apiRequest(`/mentors/${id}`);
}

export async function createMentor(mentorData) {
  return apiRequest("/mentors", {
    method: "POST",
    body: JSON.stringify(mentorData),
  });
}

export async function updateMentor(id, mentorData) {
  return apiRequest(`/mentors/${id}`, {
    method: "PUT",
    body: JSON.stringify(mentorData),
  });
}

export async function deleteMentor(id) {
  return apiRequest(`/mentors/${id}`, {
    method: "DELETE",
  });
}

export async function updateMentorVerification(
  id,
  verificationStatus
) {
  const allowedStatuses = [
    "Pending",
    "Verified",
    "Rejected",
  ];

  if (!allowedStatuses.includes(verificationStatus)) {
    throw new Error("Invalid mentor verification status.");
  }

  return apiRequest(`/mentors/${id}/verification`, {
    method: "PUT",
    body: JSON.stringify({
      verification_status: verificationStatus,
    }),
  });
}

export async function updateMentorAvailability(
  id,
  availabilityStatus
) {
  const allowedStatuses = [
    "Available",
    "Busy",
    "Unavailable",
  ];

  if (!allowedStatuses.includes(availabilityStatus)) {
    throw new Error("Invalid mentor availability status.");
  }

  return apiRequest(`/mentors/${id}/availability`, {
    method: "PUT",
    body: JSON.stringify({
      availability_status: availabilityStatus,
    }),
  });
}

export async function getMentorApplications(status = "") {
  const query = status
    ? `?status=${encodeURIComponent(status)}`
    : "";

  return apiRequest(`/mentor-applications${query}`);
}

export async function updateMentorApplicationReview(
  id,
  status,
  rejectionReason = null
) {
  return apiRequest(`/mentor-applications/${id}/review`, {
    method: "PUT",
    body: JSON.stringify({
      status,
      rejection_reason: rejectionReason,
    }),
  });
}


// ==========================================
// MENTOR PROGRAM ASSIGNMENT APIs
// ==========================================

// GET ALL MENTOR PROGRAM ASSIGNMENTS
export const getMentorProgramAssignments = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(
    `/mentor-program-assignments${query ? `?${query}` : ""}`
  );
};

// CREATE MENTOR PROGRAM ASSIGNMENT
export const createMentorProgramAssignment = (assignmentData) =>
  apiRequest("/mentor-program-assignments", {
    method: "POST",
    body: JSON.stringify(assignmentData),
  });

// UPDATE MENTOR PROGRAM ASSIGNMENT
export const updateMentorProgramAssignment = (
  assignmentId,
  assignmentData
) =>
  apiRequest(`/mentor-program-assignments/${assignmentId}`, {
    method: "PUT",
    body: JSON.stringify(assignmentData),
  });

// DELETE MENTOR PROGRAM ASSIGNMENT
export const deleteMentorProgramAssignment = (assignmentId) =>
  apiRequest(`/mentor-program-assignments/${assignmentId}`, {
    method: "DELETE",
  });

// ==========================================
// MENTOR CONNECT & TRACKER APIs
// ==========================================

// MENTOR REQUESTS

export async function getMentorRequests() {
  return apiRequest("/mentor-requests");
}

export async function getMentorRequestById(id) {
  return apiRequest(`/mentor-requests/${id}`);
}

export async function createMentorRequest(requestData) {
  return apiRequest("/mentor-requests", {
    method: "POST",
    body: JSON.stringify(requestData),
  });
}

export async function updateMentorRequest(id, status) {
  const allowedStatuses = [
    "Pending",
    "Approved",
    "Rejected",
    "Completed",
    "Cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid mentor request status.");
  }

  return apiRequest(`/mentor-requests/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export const deleteMentorRequest = (id) =>
  apiRequest(`/mentor-requests/${id}`, {
    method: "DELETE",
  });

// MENTOR SESSIONS

export async function getMentorSessions() {
  return apiRequest("/mentor-sessions");
}

export async function getMentorSessionById(id) {
  return apiRequest(`/mentor-sessions/${id}`);
}

export async function createMentorSession(sessionData) {
  return apiRequest("/mentor-sessions", {
    method: "POST",
    body: JSON.stringify(sessionData),
  });
}

export async function updateMentorSession(id, sessionData) {
  return apiRequest(`/mentor-sessions/${id}`, {
    method: "PUT",
    body: JSON.stringify(sessionData),
  });
}

export const deleteMentorSession = (id) =>
  apiRequest(`/mentor-sessions/${id}`, {
    method: "DELETE",
  });

// MENTOR FEEDBACK

export async function getMentorFeedback() {
  return apiRequest("/mentor-feedback");
}

export async function createMentorFeedback(feedbackData) {
  return apiRequest("/mentor-feedback", {
    method: "POST",
    body: JSON.stringify(feedbackData),
  });
}

export const updateMentorFeedback = (id, data) =>
  apiRequest(`/mentor-feedback/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteMentorFeedback = (id) =>
  apiRequest(`/mentor-feedback/${id}`, {
    method: "DELETE",
  });


// ==========================================
// MENTOR–STARTUP MATCHING APIs
// ==========================================

export const getMentorStartupMatches = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(
    `/mentor-startup-matches${query ? `?${query}` : ""}`
  );
};

export const createMentorStartupMatch = (matchData) =>
  apiRequest("/mentor-startup-matches", {
    method: "POST",
    body: JSON.stringify(matchData),
  });

export const updateMentorStartupMatch = (matchId, matchData) =>
  apiRequest(`/mentor-startup-matches/${matchId}`, {
    method: "PUT",
    body: JSON.stringify(matchData),
  });

export const deleteMentorStartupMatch = (matchId) =>
  apiRequest(`/mentor-startup-matches/${matchId}`, {
    method: "DELETE",
  });
// ==========================================
// INVESTOR MANAGEMENT APIs
// ==========================================

export const getInvestors = () =>
  apiRequest("/investors");

export const getInvestorById = (investorId) =>
  apiRequest(`/investors/${investorId}`);

export const createInvestor = (investorData) =>
  apiRequest("/investors", {
    method: "POST",
    body: JSON.stringify(investorData),
  });

export const updateInvestor = (investorId, investorData) =>
  apiRequest(`/investors/${investorId}`, {
    method: "PUT",
    body: JSON.stringify(investorData),
  });

export const deleteInvestor = (investorId) =>
  apiRequest(`/investors/${investorId}`, {
    method: "DELETE",
  });

export const updateInvestorVerification = (
  investorId,
  verificationStatus
) =>
  apiRequest(`/investors/${investorId}/verification`, {
    method: "PUT",
    body: JSON.stringify({
      verification_status: verificationStatus,
    }),
  });

export const updateInvestorAvailability = (
  investorId,
  availabilityStatus
) =>
  apiRequest(`/investors/${investorId}/availability`, {
    method: "PUT",
    body: JSON.stringify({
      availability_status: availabilityStatus,
    }),
  });

// ==========================================
// INVESTMENT APPLICATIONS APIs
// ==========================================

export const getInvestmentApplications = () =>
  apiRequest("/investment-applications");

export const getInvestmentApplicationById = (applicationId) =>
  apiRequest(`/investment-applications/${applicationId}`);

export const createInvestmentApplication = (applicationData) =>
  apiRequest("/investment-applications", {
    method: "POST",
    body: JSON.stringify(applicationData),
  });

export const updateInvestmentApplication = (
  applicationId,
  applicationData
) =>
  apiRequest(`/investment-applications/${applicationId}`, {
    method: "PUT",
    body: JSON.stringify(applicationData),
  });

export const deleteInvestmentApplication = (applicationId) =>
  apiRequest(`/investment-applications/${applicationId}`, {
    method: "DELETE",
  });

// ==========================================
// INVESTMENT PROPOSALS APIs
// ==========================================

export const getInvestmentProposals = () =>
  apiRequest("/investment-proposals");

export const getInvestmentProposalById = (proposalId) =>
  apiRequest(`/investment-proposals/${proposalId}`);

export const createInvestmentProposal = (proposalData) =>
  apiRequest("/investment-proposals", {
    method: "POST",
    body: JSON.stringify(proposalData),
  });

export const updateInvestmentProposal = (
  proposalId,
  proposalData
) =>
  apiRequest(`/investment-proposals/${proposalId}`, {
    method: "PUT",
    body: JSON.stringify(proposalData),
  });

export const deleteInvestmentProposal = (proposalId) =>
  apiRequest(`/investment-proposals/${proposalId}`, {
    method: "DELETE",
  });

// ==========================================
// INVESTOR MEETINGS APIs
// ==========================================

export const getInvestorMeetings = () =>
  apiRequest("/investor-meetings");

export const getInvestorMeetingById = (meetingId) =>
  apiRequest(`/investor-meetings/${meetingId}`);

export const createInvestorMeeting = (meetingData) =>
  apiRequest("/investor-meetings", {
    method: "POST",
    body: JSON.stringify(meetingData),
  });

export const updateInvestorMeeting = (
  meetingId,
  meetingData
) =>
  apiRequest(`/investor-meetings/${meetingId}`, {
    method: "PUT",
    body: JSON.stringify(meetingData),
  });

export const deleteInvestorMeeting = (meetingId) =>
  apiRequest(`/investor-meetings/${meetingId}`, {
    method: "DELETE",
  });

// ==========================================
// INVESTMENT UPDATES APIs
// ==========================================

export const getInvestmentUpdates = () =>
  apiRequest("/investment-updates");

export const getInvestmentUpdatesByApplicationId = (
  applicationId
) =>
  apiRequest(`/investment-updates/${applicationId}`);

export const createInvestmentUpdate = (updateData) =>
  apiRequest("/investment-updates", {
    method: "POST",
    body: JSON.stringify(updateData),
  });
// ==========================================
// INCUBATOR APIs
// ==========================================

export const getIncubators = () =>
  apiRequest("/incubators");
// ==========================================
// PROGRAMS & ACTIVITIES APIs
// ==========================================

export const getPrograms = (incubatorId = null) => {
  const endpoint =
    incubatorId !== null
      ? `/programs?incubator_id=${encodeURIComponent(incubatorId)}`
      : "/programs";

  return apiRequest(endpoint);
};

export const getProgramById = (programId) =>
  apiRequest(`/programs/${programId}`);

export const createProgram = (programData) =>
  apiRequest("/programs", {
    method: "POST",
    body: JSON.stringify(programData),
  });

export const updateProgram = (programId, programData) =>
  apiRequest(`/programs/${programId}`, {
    method: "PUT",
    body: JSON.stringify(programData),
  });

export const deleteProgram = (programId) =>
  apiRequest(`/programs/${programId}`, {
    method: "DELETE",
  });

// ==========================================
// STARTUP PROGRESS & TRACKER APIs
// ==========================================

// GET ALL STARTUP PROGRESS
export const getStartupProgress = () =>
  apiRequest("/startup-progress");

// GET STARTUP PROGRESS BY ID
export const getStartupProgressById = (progressId) =>
  apiRequest(`/startup-progress/${progressId}`);

// CREATE STARTUP PROGRESS
export const createStartupProgress = (progressData) =>
  apiRequest("/startup-progress", {
    method: "POST",
    body: JSON.stringify(progressData),
  });

// UPDATE STARTUP PROGRESS
export const updateStartupProgress = (progressId, progressData) =>
  apiRequest(`/startup-progress/${progressId}`, {
    method: "PUT",
    body: JSON.stringify(progressData),
  });

// DELETE STARTUP PROGRESS
export const deleteStartupProgress = (progressId) =>
  apiRequest(`/startup-progress/${progressId}`, {
    method: "DELETE",
  });


// ==========================================
// STARTUP MILESTONE APIs
// ==========================================

// GET ALL MILESTONES
export const getStartupMilestones = (progressId = null) => {
  const endpoint = progressId
    ? `/startup-milestones?progress_id=${progressId}`
    : "/startup-milestones";

  return apiRequest(endpoint);
};

// GET MILESTONE BY ID
export const getStartupMilestoneById = (milestoneId) =>
  apiRequest(`/startup-milestones/${milestoneId}`);

// CREATE MILESTONE
export const createStartupMilestone = (milestoneData) =>
  apiRequest("/startup-milestones", {
    method: "POST",
    body: JSON.stringify(milestoneData),
  });

// UPDATE MILESTONE
export const updateStartupMilestone = (milestoneId, milestoneData) =>
  apiRequest(`/startup-milestones/${milestoneId}`, {
    method: "PUT",
    body: JSON.stringify(milestoneData),
  });

// DELETE MILESTONE
export const deleteStartupMilestone = (milestoneId) =>
  apiRequest(`/startup-milestones/${milestoneId}`, {
    method: "DELETE",
  });
// ======================================
// STATISTICS & REPORTS API
// ======================================

// GET STATISTICS OVERVIEW
export const getStatisticsOverview = async () => {
  return apiRequest("/statistics/overview");
};

// GET DETAILED PLATFORM ANALYTICS
export const getDetailedAnalytics = async () => {
  return apiRequest("/statistics/analytics");
};

// GET MENTOR ACTIVITY TRACKER SUMMARY
export const getMentorActivitySummary = async () => {
  return apiRequest("/mentor-activity/summary");
};

// ==========================================
// NOTIFICATIONS APIs
// ==========================================

// GET ALL NOTIFICATIONS
export const getNotifications = () =>
  apiRequest("/notifications");

// GET NOTIFICATION BY ID
export const getNotificationById = (notificationId) =>
  apiRequest(`/notifications/${notificationId}`);

// CREATE NOTIFICATION
export const createNotification = (notificationData) =>
  apiRequest("/notifications", {
    method: "POST",
    body: JSON.stringify(notificationData),
  });

// UPDATE NOTIFICATION
export const updateNotification = (notificationId, notificationData) =>
  apiRequest(`/notifications/${notificationId}`, {
    method: "PUT",
    body: JSON.stringify(notificationData),
  });

// MARK SINGLE NOTIFICATION AS READ
export const markNotificationAsRead = (notificationId) =>
  apiRequest(`/notifications/${notificationId}/read`, {
    method: "PUT",
  });

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = () =>
  apiRequest("/notifications/mark-all-read", {
    method: "PUT",
  });

// DELETE SINGLE NOTIFICATION
export const deleteNotification = (notificationId) =>
  apiRequest(`/notifications/${notificationId}`, {
    method: "DELETE",
  });

// DELETE ALL NOTIFICATIONS
export const deleteAllNotifications = () =>
  apiRequest("/notifications", {
    method: "DELETE",
  });

// ==========================================
// SETTINGS APIs
// ==========================================

// GET INCUBATOR SETTINGS
export const getSettings = () =>
  apiRequest("/settings");

// UPDATE INCUBATOR SETTINGS
export const updateSettings = (settingsData) =>
  apiRequest("/settings", {
    method: "PUT",
    body: JSON.stringify(settingsData),
  });
