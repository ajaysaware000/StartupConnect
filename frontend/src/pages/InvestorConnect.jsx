
import { useEffect, useState } from "react";

import {
  FileText,
  Handshake,
  CalendarDays,
  TrendingUp,
  IndianRupee,
  Clock,
} from "lucide-react";

import {
  getInvestmentApplications,
  getInvestmentProposals,
} from "../services/api";

import InvestmentApplications from "./InvestmentApplications";
import InvestmentProposals from "./InvestmentProposals";
import InvestorMeetings from "./InvestorMeetings";
import InvestmentUpdates from "./InvestmentUpdates";

import "./InvestorConnect.css";

function InvestorConnect() {
  const [activeTab, setActiveTab] = useState("Applications");

  const [applications, setApplications] = useState([]);
  const [proposals, setProposals] = useState([]);

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // NORMALIZE STATUS VALUES
  const normalizeStatus = (status) =>
    String(status || "").trim().toLowerCase();

  // EXTRACT ARRAY FROM API RESPONSE
  function extractArray(response, keys = []) {
    if (Array.isArray(response)) {
      return response;
    }

    for (const key of keys) {
      if (Array.isArray(response?.[key])) {
        return response[key];
      }
    }

    return [];
  }

  // LOAD DASHBOARD DATA
  async function loadDashboardStats() {
    try {
      setStatsLoading(true);
      setStatsError("");

      const [applicationResponse, proposalResponse] =
        await Promise.all([
          getInvestmentApplications(),
          getInvestmentProposals(),
        ]);

      const applicationRecords = extractArray(
        applicationResponse,
        ["applications", "data"]
      );

      const proposalRecords = extractArray(
        proposalResponse,
        ["proposals", "data"]
      );

      setApplications(applicationRecords);
      setProposals(proposalRecords);

    } catch (error) {
      console.error(
        "Investor dashboard statistics error:",
        error
      );

      setStatsError(
        error.message || "Unable to load dashboard statistics."
      );
    } finally {
      setStatsLoading(false);
    }
  }

  // LOAD DATA WHEN PAGE OPENS
  useEffect(() => {
    loadDashboardStats();
  }, []);

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================

  // 1. TOTAL APPLICATIONS
  const totalApplications = applications.length;

  // 2. PENDING REVIEW
  const pendingReview = applications.filter(
    (application) =>
      ["submitted", "under review"].includes(
        normalizeStatus(application.status)
      )
  ).length;

  // 3. INTERESTED INVESTORS
  // Count unique investors with Interested applications.
  const interestedInvestors = new Set(
    applications
      .filter(
        (application) =>
          normalizeStatus(application.status) === "interested"
      )
      .map((application) => application.investor_id)
      .filter(
        (investorId) =>
          investorId !== null &&
          investorId !== undefined
      )
    .map(String)
  ).size;

  // 4. COMMITTED FUNDING
  // Accepted proposals are treated as committed funding.
  const acceptedProposals = proposals.filter(
    (proposal) =>
      normalizeStatus(proposal.status) === "accepted"
  );

  const committedFromProposals = acceptedProposals.reduce(
    (total, proposal) =>
      total + Number(proposal.proposed_amount || 0),
    0
  );

  // Fallback to committed application funding when no
  // accepted investment proposals exist.
  const committedFromApplications = applications
    .filter(
      (application) =>
        normalizeStatus(application.status) === "committed"
    )
    .reduce(
      (total, application) =>
        total + Number(application.funding_amount || 0),
      0
    );

  const committedFunding =
    acceptedProposals.length > 0
      ? committedFromProposals
      : committedFromApplications;

  // FORMAT INDIAN CURRENCY
  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  // DASHBOARD CARDS
  const stats = [
    {
      title: "Total Applications",
      value: statsLoading ? "..." : totalApplications,
      icon: FileText,
      color: "blue",
    },
    {
      title: "Pending Review",
      value: statsLoading ? "..." : pendingReview,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Interested Investors",
      value: statsLoading ? "..." : interestedInvestors,
      icon: Handshake,
      color: "purple",
    },
    {
      title: "Committed Funding",
      value: statsLoading
        ? "..."
        : formatCurrency(committedFunding),
      icon: IndianRupee,
      color: "green",
    },
  ];

  // =====================================
  // INVESTOR CONNECT MODULES
  // =====================================

  const modules = [
    {
      title: "Investment Applications",
      description:
        "Manage and track startup funding applications.",
      icon: FileText,
      color: "blue",
      tab: "Applications",
    },
    {
      title: "Investment Proposals",
      description:
        "Create and manage investor funding proposals.",
      icon: Handshake,
      color: "purple",
      tab: "Proposals",
    },
    {
      title: "Investor Meetings",
      description:
        "Schedule and manage investor meetings.",
      icon: CalendarDays,
      color: "orange",
      tab: "Meetings",
    },
    {
      title: "Investment Updates",
      description:
        "Monitor investment application status and progress.",
      icon: TrendingUp,
      color: "green",
      tab: "Updates",
    },
  ];

  const moduleDescriptions = {
    Applications:
      "View and manage startup investment applications.",
    Proposals:
      "Create, edit and track investor funding proposals.",
    Meetings:
      "Schedule, manage and track investor meetings.",
    Updates:
      "Review investment application status history.",
  };

  // =====================================
  // RENDER PAGE
  // =====================================

  return (
    <div className="investor-connect-page">

      {/* PAGE HEADER */}

      <div className="ic-page-header">
        <div>
          <h1>Investor Connect &amp; Tracker</h1>

          <p>
            Manage investment applications, proposals,
            investor meetings and investment updates.
          </p>
        </div>
      </div>

      {/* DASHBOARD STATISTICS */}

      <div className="ic-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className="ic-stat-card"
              key={item.title}
            >
              <div
                className={`ic-stat-icon ${item.color}`}
              >
                <Icon size={23} />
              </div>

              <div>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* STATISTICS ERROR */}

      {statsError && (
        <div className="ic-stats-error">
          <span>{statsError}</span>

          <button
            type="button"
            onClick={loadDashboardStats}
          >
            Retry
          </button>
        </div>
      )}

      {/* INVESTOR CONNECT MODULES */}

      <div className="ic-section-heading">
        <div>
          <h2>Investor Connect Modules</h2>

          <p>
            Select a module to manage its activities.
          </p>
        </div>
      </div>

      {/* MODULE CARDS */}

      <div className="ic-modules-grid">
        {modules.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.tab}
              className={`ic-module-card ${
                activeTab === item.tab
                  ? "selected"
                  : ""
              }`}
              onClick={() => setActiveTab(item.tab)}
            >
              <div
                className={`ic-module-icon ${item.color}`}
              >
                <Icon size={25} />
              </div>

              <div className="ic-module-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <span className="ic-module-arrow">
                →
              </span>
            </button>
          );
        })}
      </div>

      {/* MODULE WORKSPACE */}

      <div className="ic-workspace">

        <div className="ic-workspace-header">
          <div>
            <h2>{activeTab}</h2>

            <p>
              {moduleDescriptions[activeTab]}
            </p>
          </div>
        </div>

        {/* INVESTMENT APPLICATIONS */}

        {activeTab === "Applications" && (
          <InvestmentApplications />
        )}

        {/* INVESTMENT PROPOSALS */}

        {activeTab === "Proposals" && (
          <InvestmentProposals />
        )}

        {/* INVESTOR MEETINGS */}

        {activeTab === "Meetings" && (
          <InvestorMeetings />
        )}

        {/* INVESTMENT UPDATES */}

        {activeTab === "Updates" && (
          <InvestmentUpdates />
        )}

      </div>
    </div>
  );
}

export default InvestorConnect;
