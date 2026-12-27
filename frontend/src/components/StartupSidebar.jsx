
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  Rocket,
  Bot,
  Users,
  Handshake,
  BriefcaseBusiness,
  Landmark,
  Store,
  TrendingUp,
  CalendarDays,
  Folder,
  Bell,
  Settings,
  X,
  ChevronRight,
  ChevronDown,
  Layers3,
  Building2,
  FileText,
  Wallet,
} from "lucide-react";

import "./Sidebar.css";

const menuGroups = [
  {
    label: "OVERVIEW",
    items: [
      {
        title: "Dashboard",
        path: "/startup/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "STARTUP MANAGEMENT",
    items: [
      {
        title: "Startup Profile",
        path: "/startup/profile",
        icon: Rocket,
      },
      {
        title: "AI Startup Assistant",
        path: "/startup/ai-assistant",
        icon: Bot,
      },
      {
        title: "Progress & Growth Tracker",
        path: "/startup/progress",
        icon: TrendingUp,
      },
    ],
  },
  {
    label: "NETWORKING",
    items: [
      {
        title: "Mentor Connect",
        path: "/startup/mentor-connect",
        icon: Users,
      },
      {
        title: "Investor Connect",
        path: "/startup/investor-connect",
        icon: BriefcaseBusiness,
      },
      {
        title: "Market Connect",
        path: "/startup/market-connect",
        icon: Store,
      },
    ],
  },
  {
    label: "FUNDING & SUPPORT",
    items: [
      {
        title: "Government Schemes",
        path: "/startup/government-schemes",
        icon: Landmark,
      },
      {
        title: "Scheme Applications",
        path: "/startup/applications",
        icon: FileText,
      },
      {
        title: "Funding Tracker",
        path: "/startup/funding",
        icon: Wallet,
      },
    ],
  },
  {
    label: "ACTIVITIES",
    items: [
      {
        title: "Events & Programs",
        path: "/startup/events",
        icon: CalendarDays,
      },
      {
        title: "Documents & Resources",
        path: "/startup/documents",
        icon: Folder,
      },
    ],
  },
  {
    label: "ACCOUNT",
    items: [
      {
        title: "Notifications",
        path: "/startup/notifications",
        icon: Bell,
      },
      {
        title: "Settings",
        path: "/startup/settings",
        icon: Settings,
      },
    ],
  },
];

function StartupSidebar({ isOpen, onClose }) {
  const location = useLocation();

  function handleNavigation() {
    if (onClose) {
      onClose();
    }
  }

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={handleNavigation}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? "sidebar-open" : ""}`}
        aria-label="Startup navigation"
      >
        {/* BRAND HEADER */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <Rocket size={25} strokeWidth={2.2} />
            </div>

            <div className="sidebar-brand-text">
              <h2>StartupConnect</h2>
              <span>Startup Management</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={handleNavigation}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* PORTAL IDENTITY */}
        <div className="sidebar-portal-info">
          <div className="sidebar-portal-icon">
            <Layers3 size={16} />
          </div>

          <div>
            <span>STARTUP PORTAL</span>
            <strong>Startup Workspace</strong>
          </div>
        </div>

        {/* NAVIGATION GROUPS */}
        <nav className="sidebar-navigation">
          {menuGroups.map((group) => (
            <div
              className="sidebar-menu-group"
              key={group.label}
            >
              <div className="sidebar-section-label">
                {group.label}
              </div>

              <div className="sidebar-menu-items">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      onClick={handleNavigation}
                      title={item.title}
                      className={({ isActive }) =>
                        `sidebar-link ${
                          isActive ? "active" : ""
                        }`
                      }
                    >
                      <span className="sidebar-link-icon">
                        <Icon
                          size={18}
                          strokeWidth={1.9}
                        />
                      </span>

                      <span className="sidebar-link-text">
                        {item.title}
                      </span>

                      <ChevronRight
                        size={15}
                        className="sidebar-link-arrow"
                      />
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* FOOTER */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-brand">
            <div className="sidebar-footer-logo">
              <Building2 size={18} />
            </div>

            <div className="sidebar-footer-text">
              <p>StartupConnect</p>
              <span>Startup Facilitation Platform</span>
            </div>
          </div>

          <div className="sidebar-footer-bottom">
            <span>© 2026 StartupConnect</span>
            <span className="sidebar-version">
              Startup Portal
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default StartupSidebar;
