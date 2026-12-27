import {
  Rocket,
  Users,
  Wallet,
  TrendingUp,
  CalendarDays,
  ClipboardList,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import "./StartupDashboard.css";

function StartupDashboard() {
  const statistics = [
    {
      title: "Profile Completion",
      value: "75%",
      description: "Complete your startup profile",
      icon: Rocket,
      color: "blue",
    },
    {
      title: "Mentor Connections",
      value: "04",
      description: "Your connected mentors",
      icon: Users,
      color: "purple",
    },
    {
      title: "Funding Opportunities",
      value: "08",
      description: "Available opportunities",
      icon: Wallet,
      color: "green",
    },
    {
      title: "Growth Progress",
      value: "68%",
      description: "Overall startup progress",
      icon: TrendingUp,
      color: "orange",
    },
  ];

  const quickActions = [
    "Update Startup Profile",
    "Find a Mentor",
    "Explore Investors",
    "Discover Government Schemes",
  ];

  return (
    <div className="startup-dashboard">

      <div className="startup-welcome">
        <div>
          <span className="startup-eyebrow">STARTUP PORTAL</span>
          <h1>Welcome to Your Startup Dashboard</h1>
          <p>
            Manage your startup journey, connect with mentors and investors,
            and discover new growth opportunities.
          </p>
        </div>

        <div className="welcome-icon">
          <Rocket size={42} />
        </div>
      </div>

      <div className="startup-stats-grid">
        {statistics.map((item, index) => {
          const Icon = item.icon;

          return (
            <div className="startup-stat-card" key={index}>
              <div className={`startup-stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>

              <div>
                <p>{item.title}</p>
                <h2>{item.value}</h2>
                <span>{item.description}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="startup-dashboard-grid">

        <section className="startup-panel">
          <div className="startup-panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Access your important startup services.</p>
            </div>
            <ArrowUpRight size={20} />
          </div>

          <div className="startup-quick-actions">
            {quickActions.map((action, index) => (
              <button className="startup-action-button" key={index}>
                <span>{action}</span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
        </section>

        <section className="startup-panel">
          <div className="startup-panel-heading">
            <div>
              <h2>Upcoming Activities</h2>
              <p>Stay updated with your startup activities.</p>
            </div>
            <CalendarDays size={20} />
          </div>

          <div className="startup-empty-state">
            <Clock size={30} />
            <h3>No Upcoming Activities</h3>
            <p>Your scheduled activities will appear here.</p>
          </div>
        </section>

      </div>

      <section className="startup-panel startup-overview-panel">
        <div className="startup-panel-heading">
          <div>
            <h2>Startup Journey</h2>
            <p>Track your important startup activities.</p>
          </div>
          <ClipboardList size={21} />
        </div>

        <div className="startup-journey-list">
          <div>
            <span className="journey-dot completed"></span>
            <span>Startup Registration</span>
            <strong>Completed</strong>
          </div>

          <div>
            <span className="journey-dot active"></span>
            <span>Startup Profile Setup</span>
            <strong>In Progress</strong>
          </div>

          <div>
            <span className="journey-dot pending"></span>
            <span>Mentor Connection</span>
            <strong>Pending</strong>
          </div>

          <div>
            <span className="journey-dot pending"></span>
            <span>Funding & Investor Connect</span>
            <strong>Pending</strong>
          </div>
        </div>
      </section>

    </div>
  );
}

export default StartupDashboard;