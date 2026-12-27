
import React, { useEffect, useState } from "react";

import {
  Building2,
  Users,
  BriefcaseBusiness,
  CalendarDays,
  TrendingUp,
  Download,
  RefreshCw,
  BarChart3,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  getStatisticsOverview,
  getDetailedAnalytics,
  getStartups,
  getMentors,
  getInvestors,
  getPrograms,
} from "../services/api";

import "./StatisticsReports.css";

const COLORS = [
  "#2563eb",
  "#7c3aed",
  "#16a34a",
  "#ea580c",
  "#0891b2",
  "#db2777",
];

function StatisticsReports() {
  // ==========================================
  // STATE MANAGEMENT
  // ==========================================

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");

  const [statistics, setStatistics] = useState({
    startups: 0,
    mentors: 0,
    investors: 0,
    programs: 0,
  });

  const [analytics, setAnalytics] = useState(null);

  // ==========================================
  // FETCH STATISTICS AND ANALYTICS
  // ==========================================

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError("");

      const [overviewResponse, analyticsResponse] =
        await Promise.all([
          getStatisticsOverview(),
          getDetailedAnalytics(),
        ]);

      if (
        overviewResponse.status !== "success" ||
        !overviewResponse.statistics
      ) {
        throw new Error(
          "Unable to load overview statistics."
        );
      }

      if (
        analyticsResponse.status !== "success" ||
        !analyticsResponse.analytics
      ) {
        throw new Error(
          "Unable to load detailed analytics."
        );
      }

      setStatistics({
        startups:
          overviewResponse.statistics.startups ?? 0,

        mentors:
          overviewResponse.statistics.mentors ?? 0,

        investors:
          overviewResponse.statistics.investors ?? 0,

        programs:
          overviewResponse.statistics.programs ?? 0,
      });

      setAnalytics(analyticsResponse.analytics);

    } catch (err) {
      console.error("Statistics API error:", err);

      setError(
        err.message || "Unable to load statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD DATA WHEN PAGE OPENS
  // ==========================================

  useEffect(() => {
    fetchStatistics();
  }, []);

  // ==========================================
  // CONVERT DATA FOR CHARTS
  // ==========================================

  const toChartData = (data) => {
    return Object.entries(data || {}).map(
      ([name, value]) => ({
        name,
        value: Number(value) || 0,
      })
    );
  };

  // ==========================================
  // PIE CHART
  // ==========================================

  const renderPieChart = (data) => {
    const chartData = toChartData(data);

    if (!chartData.length) {
      return (
        <div className="analytics-no-data">
          No data available yet.
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label
          >
            {chartData.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  // ==========================================
  // BAR CHART
  // ==========================================

  const renderBarChart = (data) => {
    const chartData = toChartData(data);

    if (!chartData.length) {
      return (
        <div className="analytics-no-data">
          No data available yet.
        </div>
      );
    }

    return (
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis
            dataKey="name"
            tick={{ fontSize: 11 }}
            interval={0}
            angle={-15}
            textAnchor="end"
            height={65}
          />

          <YAxis allowDecimals={false} />

          <Tooltip />

          <Bar
            dataKey="value"
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  // ==========================================
  // CSV DOWNLOAD FUNCTION
  // ==========================================

  const downloadCSV = (records, filename) => {
    if (!Array.isArray(records) || records.length === 0) {
      alert("No records available to export.");
      return;
    }

    const columns = [
      ...new Set(
        records.flatMap((record) =>
          Object.keys(record)
        )
      ),
    ];

    const escapeCSV = (value) => {
      if (value === null || value === undefined) {
        return '""';
      }

      const text =
        typeof value === "object"
          ? JSON.stringify(value)
          : String(value);

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvRows = [
      columns.map(escapeCSV).join(","),

      ...records.map((record) =>
        columns
          .map((column) =>
            escapeCSV(record[column])
          )
          .join(",")
      ),
    ];

    const csvContent =
      "\uFEFF" + csvRows.join("\r\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };

  // ==========================================
  // EXTRACT API RECORDS
  // ==========================================

  const extractRecords = (response, key) => {
    const records = response?.[key];

    if (!Array.isArray(records)) {
      throw new Error(
        `Could not find ${key} in the API response.`
      );
    }

    return records;
  };

  // ==========================================
  // EXPORT REPORTS
  // ==========================================

  const exportReport = async (type) => {
    try {
      setExporting(type);

      let response;
      let records;
      let filename;

      switch (type) {
        case "startups":
          response = await getStartups();

          records = extractRecords(
            response,
            "startups"
          );

          filename = "Startup_Report.csv";
          break;

        case "mentors":
          response = await getMentors();

          records = extractRecords(
            response,
            "mentors"
          );

          filename = "Mentor_Report.csv";
          break;

        case "investors":
          response = await getInvestors();

          records = extractRecords(
            response,
            "investors"
          );

          filename = "Investor_Report.csv";
          break;

        case "programs":
          response = await getPrograms();

          records = extractRecords(
            response,
            "programs"
          );

          filename = "Programs_Report.csv";
          break;

        default:
          throw new Error("Invalid report type.");
      }

      downloadCSV(records, filename);

    } catch (err) {
      console.error("Report export error:", err);

      alert(
        err.message || "Unable to export report."
      );

    } finally {
      setExporting("");
    }
  };

  // ==========================================
  // ANALYTICS DATA
  // ==========================================

  const mentor =
    analytics?.mentor_engagement || {};

  const investor =
    analytics?.investor_activity || {};

  const progress =
    analytics?.startup_progress || {};

  // ==========================================
  // REPORT CARD CONFIGURATION
  // ==========================================

  const reportCards = [
    {
      type: "startups",
      icon: <Building2 size={25} />,
      title: "Startup Report",
      description:
        "Startup registration and progress information.",
    },
    {
      type: "mentors",
      icon: <Users size={25} />,
      title: "Mentor Report",
      description:
        "Mentor registration and engagement information.",
    },
    {
      type: "investors",
      icon: <BriefcaseBusiness size={25} />,
      title: "Investor Report",
      description:
        "Investor details and investment activity.",
    },
    {
      type: "programs",
      icon: <CalendarDays size={25} />,
      title: "Programs Report",
      description:
        "Program schedules and activity information.",
    },
  ];

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="statistics-page">

      {/* PAGE HEADER */}

      <div className="statistics-header">
        <div>
          <h1>Statistics & Reports</h1>

          <p>
            Monitor platform performance and generate
            comprehensive incubator reports.
          </p>
        </div>

        <button
          className="statistics-refresh-btn"
          onClick={fetchStatistics}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={
              loading ? "statistics-spinning" : ""
            }
          />

          {loading
            ? "Refreshing..."
            : "Refresh Data"}
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="statistics-error">
          <AlertCircle size={18} />

          <span>{error}</span>
        </div>
      )}

      {/* OVERVIEW CARDS */}

      <div className="statistics-cards">

        <div className="statistics-card">
          <div className="statistics-card-icon blue">
            <Building2 />
          </div>

          <div>
            <h3>
              {loading ? "..." : statistics.startups}
            </h3>

            <p>Total Startups</p>
          </div>
        </div>

        <div className="statistics-card">
          <div className="statistics-card-icon purple">
            <Users />
          </div>

          <div>
            <h3>
              {loading ? "..." : statistics.mentors}
            </h3>

            <p>Total Mentors</p>
          </div>
        </div>

        <div className="statistics-card">
          <div className="statistics-card-icon green">
            <BriefcaseBusiness />
          </div>

          <div>
            <h3>
              {loading ? "..." : statistics.investors}
            </h3>

            <p>Total Investors</p>
          </div>
        </div>

        <div className="statistics-card">
          <div className="statistics-card-icon orange">
            <CalendarDays />
          </div>

          <div>
            <h3>
              {loading ? "..." : statistics.programs}
            </h3>

            <p>Total Programs</p>
          </div>
        </div>

      </div>

      {/* PLATFORM ANALYTICS */}

      <div className="statistics-section">

        <div className="statistics-section-header">
          <div>
            <h2>Platform Analytics</h2>

            <p>
              Live analytics retrieved from the backend.
            </p>
          </div>

          <BarChart3 size={24} />
        </div>

        {loading ? (
          <div className="statistics-empty">
            Loading analytics...
          </div>
        ) : analytics ? (
          <>
            <div className="analytics-chart-grid">

              <div className="analytics-chart-card">
                <h3>Startup Status Distribution</h3>

                {renderPieChart(
                  analytics.startup_status
                )}
              </div>

              <div className="analytics-chart-card">
                <h3>Startup Sector Distribution</h3>

                {renderBarChart(
                  analytics.startup_sector
                )}
              </div>

              <div className="analytics-chart-card">
                <h3>Program Status Distribution</h3>

                {renderPieChart(
                  analytics.program_status
                )}
              </div>

              <div className="analytics-chart-card">
                <h3>Startup Progress Summary</h3>

                {renderBarChart({
                  Completed: progress.completed ?? 0,
                  "In Progress":
                    progress.in_progress ?? 0,
                  Delayed: progress.delayed ?? 0,
                })}
              </div>

            </div>

            {/* SUMMARY CARDS */}

            <div className="analytics-summary-grid">

              <div className="analytics-summary-card">
                <h3>Mentor Engagement</h3>

                <p>
                  Total Mentors:
                  <strong>
                    {mentor.total_mentors ?? 0}
                  </strong>
                </p>

                <p>
                  Verified Mentors:
                  <strong>
                    {mentor.verified_mentors ?? 0}
                  </strong>
                </p>

                <p>
                  Available Mentors:
                  <strong>
                    {mentor.available_mentors ?? 0}
                  </strong>
                </p>

                <p>
                  Total Sessions:
                  <strong>
                    {mentor.total_sessions ?? 0}
                  </strong>
                </p>

                <p>
                  Completed Sessions:
                  <strong>
                    {mentor.completed_sessions ?? 0}
                  </strong>
                </p>
              </div>

              <div className="analytics-summary-card">
                <h3>Investor Activity</h3>

                <p>
                  Total Investors:
                  <strong>
                    {investor.total_investors ?? 0}
                  </strong>
                </p>

                <p>
                  Verified Investors:
                  <strong>
                    {investor.verified_investors ?? 0}
                  </strong>
                </p>

                <p>
                  Total Applications:
                  <strong>
                    {investor.total_applications ?? 0}
                  </strong>
                </p>

                <p>
                  Committed Applications:
                  <strong>
                    {investor.committed_applications ?? 0}
                  </strong>
                </p>
              </div>

              <div className="analytics-summary-card">
                <h3>Startup Progress</h3>

                <p>
                  Total Records:
                  <strong>
                    {progress.total_records ?? 0}
                  </strong>
                </p>

                <p>
                  Average Progress:
                  <strong>
                    {progress.average_progress ?? 0}%
                  </strong>
                </p>

                <p>
                  Completed:
                  <strong>
                    {progress.completed ?? 0}
                  </strong>
                </p>

                <p>
                  In Progress:
                  <strong>
                    {progress.in_progress ?? 0}
                  </strong>
                </p>

                <p>
                  Delayed:
                  <strong>
                    {progress.delayed ?? 0}
                  </strong>
                </p>
              </div>

            </div>
          </>
        ) : (
          <div className="statistics-empty">
            Analytics data is not available.
          </div>
        )}

      </div>

      {/* GENERATE REPORTS */}

      <div className="statistics-section">

        <div className="statistics-section-header">
          <div>
            <h2>Generate Reports</h2>

            <p className="statistics-report-description">
              Export platform statistics and management
              reports in CSV format.
            </p>
          </div>

          <FileSpreadsheet size={24} />
        </div>

        <div className="statistics-report-grid">

          {reportCards.map((report) => (
            <div
              className="statistics-report-card"
              key={report.type}
            >
              {report.icon}

              <h3>{report.title}</h3>

              <p>{report.description}</p>

              <button
                onClick={() =>
                  exportReport(report.type)
                }
                disabled={exporting !== ""}
              >
                <Download size={16} />

                {exporting === report.type
                  ? "Exporting..."
                  : "Export Report"}
              </button>
            </div>
          ))}

        </div>

      </div>

    </div>
  );
}

export default StatisticsReports;
