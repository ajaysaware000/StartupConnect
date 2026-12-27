
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Users,
  GraduationCap,
  BriefcaseBusiness,
  CalendarDays,
  Handshake,
  TrendingUp,
  Clock,
  Factory,
  ArrowUpRight,
  RefreshCw,
  Activity,
  CheckCircle2,
  ClipboardList,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  getStartups,
  getMentors,
  getInvestors,
  getMentorRequests,
  getMentorSessions,
  getInvestmentApplications,
} from "../services/api";

import "./IncubatorDashboard.css";

const demoData = {
  startups: [
    { id: 1, name: "TechNova Solutions", sector: "Information Technology", status: "Active", created_at: "2026-12-24" },
    { id: 2, name: "Green Energy Labs", sector: "Clean Energy", status: "Pending", created_at: "2026-12-23" },
    { id: 3, name: "AgriSmart Technologies", sector: "Agriculture", status: "Active", created_at: "2026-12-22" },
    { id: 4, name: "HealthBridge AI", sector: "Healthcare", status: "Active", created_at: "2026-12-21" },
  ],
  mentors: Array.from({ length: 48 }, (_, i) => ({ id: i + 1 })),
  investors: Array.from({ length: 32 }, (_, i) => ({ id: i + 1 })),
  mentorRequests: Array.from({ length: 18 }, (_, i) => ({
    id: i + 1,
    status: i < 6 ? "Pending" : "Approved",
  })),
  mentorSessions: Array.from({ length: 86 }, (_, i) => ({ id: i + 1 })),
  investmentApplications: Array.from({ length: 14 }, (_, i) => ({
    id: i + 1,
    status: i < 4 ? "Pending" : "Approved",
  })),
};

const demoStageData = [
  { name: "Ideation", value: 30 },
  { name: "Validation", value: 25 },
  { name: "Early Stage", value: 28 },
  { name: "Growth", value: 17 },
];

const stageColors = ["#2563eb", "#16a34a", "#f59e0b", "#9333ea"];

function getArray(response, possibleKeys = []) {
  if (Array.isArray(response)) return response;

  for (const key of possibleKeys) {
    if (Array.isArray(response?.[key])) return response[key];
  }

  if (Array.isArray(response?.data)) return response.data;

  return [];
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatus(item) {
  return (
    item?.status ||
    item?.verification_status ||
    item?.approval_status ||
    "Active"
  );
}

function IncubatorDashboard() {
  const [dashboardData, setDashboardData] = useState(demoData);
  const [loading, setLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      getStartups(),
      getMentors(),
      getInvestors(),
      getMentorRequests(),
      getMentorSessions(),
      getInvestmentApplications(),
    ]);

    const [
      startupsResult,
      mentorsResult,
      investorsResult,
      mentorRequestsResult,
      mentorSessionsResult,
      investmentApplicationsResult,
    ] = results;

    const live = {
      startups:
        startupsResult.status === "fulfilled"
          ? getArray(startupsResult.value, ["startups"])
          : [],
      mentors:
        mentorsResult.status === "fulfilled"
          ? getArray(mentorsResult.value, ["mentors"])
          : [],
      investors:
        investorsResult.status === "fulfilled"
          ? getArray(investorsResult.value, ["investors"])
          : [],
      mentorRequests:
        mentorRequestsResult.status === "fulfilled"
          ? getArray(mentorRequestsResult.value, ["mentor_requests", "requests"])
          : [],
      mentorSessions:
        mentorSessionsResult.status === "fulfilled"
          ? getArray(mentorSessionsResult.value, ["mentor_sessions", "sessions"])
          : [],
      investmentApplications:
        investmentApplicationsResult.status === "fulfilled"
          ? getArray(investmentApplicationsResult.value, [
              "investment_applications",
              "applications",
            ])
          : [],
    };

    const anyLiveData = Object.values(live).some(
      (items) => items.length > 0
    );

    if (anyLiveData) {
      setDashboardData({
        startups: live.startups.length ? live.startups : demoData.startups,
        mentors: live.mentors.length ? live.mentors : demoData.mentors,
        investors: live.investors.length ? live.investors : demoData.investors,
        mentorRequests: live.mentorRequests.length
          ? live.mentorRequests
          : demoData.mentorRequests,
        mentorSessions: live.mentorSessions.length
          ? live.mentorSessions
          : demoData.mentorSessions,
        investmentApplications: live.investmentApplications.length
          ? live.investmentApplications
          : demoData.investmentApplications,
      });

      const allSucceeded = results.every(
        (result) => result.status === "fulfilled"
      );

      setUsingDemoData(!allSucceeded);
      if (!allSucceeded) {
        setError("Some dashboard sections are showing sample data because one or more API requests failed.");
      }
    } else {
      setDashboardData(demoData);
      setUsingDemoData(true);
      setError("Backend data is not available. Showing sample dashboard data.");
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const pendingMentorRequests = dashboardData.mentorRequests.filter(
    (item) => (item.status || "").toLowerCase() === "pending"
  ).length;

  const pendingInvestorRequests = dashboardData.investmentApplications.filter(
    (item) => (item.status || "").toLowerCase() === "pending"
  ).length;

  const statistics = [
    {
      title: "Total Startups",
      value: dashboardData.startups.length,
      description: "Registered startups",
      icon: Building2,
      color: "blue",
      link: "/incubator/startups",
    },
    {
      title: "Total Mentors",
      value: dashboardData.mentors.length,
      description: "Registered mentors",
      icon: GraduationCap,
      color: "purple",
      link: "/incubator/mentors",
    },
    {
      title: "Total Investors",
      value: dashboardData.investors.length,
      description: "Registered investors",
      icon: BriefcaseBusiness,
      color: "orange",
      link: "/incubator/investors",
    },
    {
      title: "Mentor Requests",
      value: dashboardData.mentorRequests.length,
      description: `${pendingMentorRequests} pending`,
      icon: Handshake,
      color: "green",
      link: "/incubator/mentor-connect",
    },
    {
      title: "Investor Applications",
      value: dashboardData.investmentApplications.length,
      description: `${pendingInvestorRequests} pending`,
      icon: Users,
      color: "cyan",
      link: "/incubator/investor-connect",
    },
    {
      title: "Mentor Sessions",
      value: dashboardData.mentorSessions.length,
      description: "Recorded sessions",
      icon: CalendarDays,
      color: "pink",
      link: "/incubator/mentor-connect",
    },
    {
      title: "Programs & Activities",
      value: "—",
      description: "Open programs module",
      icon: ClipboardList,
      color: "yellow",
      link: "/incubator/programs",
    },
    {
      title: "Startup Progress",
      value: "—",
      description: "Track startup milestones",
      icon: TrendingUp,
      color: "indigo",
      link: "/incubator/progress",
    },
  ];

  const stageData = useMemo(() => {
    const counts = {
      Ideation: 0,
      Validation: 0,
      "Early Stage": 0,
      Growth: 0,
    };

    dashboardData.startups.forEach((startup) => {
      const stage = String(
        startup.stage || startup.development_stage || ""
      ).toLowerCase();

      if (stage.includes("ideation")) counts.Ideation += 1;
      else if (stage.includes("validation")) counts.Validation += 1;
      else if (stage.includes("growth")) counts.Growth += 1;
      else if (stage) counts["Early Stage"] += 1;
    });

    const total = Object.values(counts).reduce((sum, value) => sum + value, 0);

    if (!total) return demoStageData;

    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({
        name,
        value: Math.round((value / total) * 100),
      }));
  }, [dashboardData.startups]);

  const recentStartups = [...dashboardData.startups]
    .sort((a, b) => {
      const dateA = new Date(a.created_at || a.registration_date || 0).getTime();
      const dateB = new Date(b.created_at || b.registration_date || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 5);

  const registrationData = [
    { month: "Jan", startups: 12 },
    { month: "Feb", startups: 18 },
    { month: "Mar", startups: 15 },
    { month: "Apr", startups: 24 },
    { month: "May", startups: 20 },
    { month: "Jun", startups: 32 },
    { month: "Jul", startups: 28 },
  ];

  const activities = [
    ...dashboardData.mentorRequests.slice(0, 2).map((item) => ({
      title: "Mentor connection request",
      detail: `Request #${item.id ?? "—"} · ${getStatus(item)}`,
      date: item.created_at,
    })),
    ...dashboardData.investmentApplications.slice(0, 2).map((item) => ({
      title: "Investor application update",
      detail: `Application #${item.id ?? "—"} · ${getStatus(item)}`,
      date: item.created_at,
    })),
    ...dashboardData.startups.slice(0, 2).map((item) => ({
      title: "Startup registered",
      detail: item.name || item.startup_name || "Startup record",
      date: item.created_at || item.registration_date,
    })),
  ]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 5);

  return (
    <div className="dashboard-overview">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">INCUBATOR ADMINISTRATION</span>
          <h1>Dashboard Overview</h1>
          <p>
            Monitor startups, mentors, investors and incubation activities
            from one place.
          </p>
        </div>

        <div className="dashboard-welcome-actions">
          <span className="dashboard-date">
            <CalendarDays size={17} />
            {new Date().toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </span>

          <button
            className="dashboard-refresh"
            type="button"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "refresh-spin" : ""} />
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <div className="dashboard-data-message" role="status">
          <Activity size={17} />
          <span>{error}</span>
        </div>
      )}

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Platform at a glance</h2>
            <p>Key figures across your incubator ecosystem</p>
          </div>
          <span className={`dashboard-data-status ${usingDemoData ? "demo" : "live"}`}>
            {usingDemoData ? "Sample / fallback data" : "Live API data"}
          </span>
        </div>

        <div className="statistics-grid">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <Link to={item.link} className="stat-card" key={item.title}>
                <div className={`stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>

                <div className="stat-details">
                  <p>{item.title}</p>
                  <h3>{loading ? "…" : item.value}</h3>
                  <span>{item.description}</span>
                </div>

                <ArrowUpRight className="stat-arrow" size={18} />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Incubator analytics</h2>
            <p>Registration and startup development overview</p>
          </div>
        </div>

        <div className="dashboard-charts">
          <div className="dashboard-panel registration-panel">
            <div className="panel-heading">
              <div>
                <h3>Startup Registration Trend</h3>
                <p>Illustrative monthly registration trend</p>
              </div>
              <ChartNoAxesCombined size={20} />
            </div>

            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={registrationData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="startupFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e8edf4" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="startups"
                    stroke="#2563eb"
                    fill="url(#startupFill)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="dashboard-panel stage-panel">
            <div className="panel-heading">
              <div>
                <h3>Startup Development Stage</h3>
                <p>Distribution by startup stage</p>
              </div>
            </div>

            <div className="pie-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stageData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    innerRadius={49}
                    paddingAngle={3}
                  >
                    {stageData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={stageColors[index % stageColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="stage-legend">
              {stageData.map((stage, index) => (
                <div key={stage.name}>
                  <span>
                    <i style={{ background: stageColors[index % stageColors.length] }} />
                    {stage.name}
                  </span>
                  <strong>{stage.value}%</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Platform management</h2>
            <p>Quick access to your core StartupConnect modules</p>
          </div>
        </div>

        <div className="module-shortcuts">
          <Link to="/incubator/startups" className="module-shortcut">
            <Building2 />
            <span><strong>Startup Management</strong><small>Profiles and registrations</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/mentors" className="module-shortcut">
            <GraduationCap />
            <span><strong>Mentor Management</strong><small>Mentor profiles and records</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/mentor-connect" className="module-shortcut">
            <Handshake />
            <span><strong>Mentor Connect & Tracker</strong><small>Requests, sessions and feedback</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/investors" className="module-shortcut">
            <BriefcaseBusiness />
            <span><strong>Investor Management</strong><small>Investor profiles and records</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/investor-connect" className="module-shortcut">
            <Users />
            <span><strong>Investor Connect & Tracker</strong><small>Applications and connections</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/programs" className="module-shortcut">
            <CalendarDays />
            <span><strong>Programs & Activities</strong><small>Programs and events</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/progress" className="module-shortcut">
            <TrendingUp />
            <span><strong>Startup Progress & Tracker</strong><small>Milestones and achievements</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/reports" className="module-shortcut">
            <ChartNoAxesCombined />
            <span><strong>Statistics & Reports</strong><small>Analytics and reporting</small></span>
            <ArrowUpRight />
          </Link>
        </div>
      </section>

      <section className="dashboard-bottom">
        <div className="dashboard-panel startup-panel">
          <div className="panel-heading">
            <div>
              <h3>Recently Registered Startups</h3>
              <p>Latest available startup records</p>
            </div>
            <Link to="/incubator/startups" className="view-all-button">View All</Link>
          </div>

          <div className="startup-table-wrapper">
            <table className="startup-table">
              <thead>
                <tr>
                  <th>Startup Name</th>
                  <th>Sector</th>
                  <th>Registration Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStartups.map((startup, index) => {
                  const status = getStatus(startup);
                  return (
                    <tr key={startup.id || startup.name || index}>
                      <td>{startup.name || startup.startup_name || "Unnamed startup"}</td>
                      <td>{startup.sector || startup.industry || "—"}</td>
                      <td>{formatDate(startup.created_at || startup.registration_date)}</td>
                      <td>
                        <span className={`status-badge ${String(status).toLowerCase().replace(/\s+/g, "-")}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {!recentStartups.length && (
                  <tr><td colSpan="4" className="dashboard-empty">No startup records available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Platform Activities</h3>
              <p>Latest available records</p>
            </div>
            <Activity size={20} />
          </div>

          <div className="activity-list">
            {activities.map((activity, index) => (
              <div className="activity-item" key={`${activity.title}-${index}`}>
                <div className="activity-marker" />
                <div className="activity-content">
                  <h4>{activity.title}</h4>
                  <p>{activity.detail}</p>
                  <span>{activity.date ? formatDate(activity.date) : "Recent record"}</span>
                </div>
              </div>
            ))}
            {!activities.length && (
              <p className="dashboard-empty">No recent activities available.</p>
            )}
          </div>
        </div>
      </section>

      <section className="dashboard-panel pending-panel">
        <div className="panel-heading">
          <div>
            <h3>Pending Actions</h3>
            <p>Items that may need administrator attention</p>
          </div>
          <Clock size={20} />
        </div>

        <div className="pending-actions-grid">
          <Link to="/incubator/mentor-connect" className="pending-action">
            <span className="pending-action-icon mentor"><Handshake /></span>
            <span><strong>{pendingMentorRequests}</strong><small>Pending mentor requests</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/investor-connect" className="pending-action">
            <span className="pending-action-icon investor"><BriefcaseBusiness /></span>
            <span><strong>{pendingInvestorRequests}</strong><small>Pending investor applications</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/startups" className="pending-action">
            <span className="pending-action-icon startup"><CheckCircle2 /></span>
            <span><strong>{dashboardData.startups.filter((item) => String(getStatus(item)).toLowerCase() === "pending").length}</strong><small>Startups marked pending</small></span>
            <ArrowUpRight />
          </Link>
          <Link to="/incubator/notifications" className="pending-action">
            <span className="pending-action-icon notification"><Activity /></span>
            <span><strong>View</strong><small>Notifications centre</small></span>
            <ArrowUpRight />
          </Link>
        </div>
      </section>

      <section className="dashboard-quick-links">
        <Link to="/incubator/programs"><CalendarDays size={17} /> Manage Programs</Link>
        <Link to="/incubator/progress"><TrendingUp size={17} /> Track Startup Progress</Link>
        <Link to="/incubator/reports"><ChartNoAxesCombined size={17} /> View Reports</Link>
        <Link to="/incubator/settings"><Factory size={17} /> Incubator Settings</Link>
      </section>
    </div>
  );
}

export default IncubatorDashboard;
