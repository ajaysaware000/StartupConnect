
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  Rocket,
  Users,
  Handshake,
  UserRound,
  BriefcaseBusiness,
  Store,
  Factory,
  CalendarDays,
  TrendingUp,
  BarChart3,
  Settings,
  Bell,
  X,
  Building2,
  ChevronRight,
  ChevronDown,
  Layers3,
  UserPlus,
  ClipboardList,
  Contact,
  UserSearch,
  CalendarCheck,
  Activity,
} from "lucide-react";

import "./Sidebar.css";

const menuGroups = [
  {
    label: "OVERVIEW",
    items: [
      {
        title: "Dashboard Overview",
        path: "/incubator/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "STARTUP ECOSYSTEM",
    items: [
      {
        title: "Startup Management",
        path: "/incubator/startups",
        icon: Rocket,
      },
      {
        title: "Mentor Management",
        path: "/incubator/mentors",
        icon: Users,
        expandable: true,
        children: [
          {
            title: "Mentor Onboarding",
            path: "/incubator/mentors/onboarding",
            icon: UserPlus,
          },
          {
            title: "Mentor Applications",
            path: "/incubator/mentors/applications",
            icon: ClipboardList,
          },
          {
            title: "Mentor Directory",
            path: "/incubator/mentors/directory",
            icon: Contact,
          },
        ],
      },
      {
        title: "Mentor Connect & Tracker",
        path: "/incubator/mentor-connect",
        icon: Handshake,
        expandable: true,
        children: [
          {
            title: "Mentor–Startup Matching",
            path: "/incubator/mentor-connect/matching",
            icon: UserSearch,
          },
          {
            title: "Mentor Connect & Sessions",
            path: "/incubator/mentor-connect/sessions",
            icon: CalendarCheck,
          },
          {
            title: "Mentor Activity & Performance Tracker",
            path: "/incubator/mentor-connect/tracker",
            icon: Activity,
          },
        ],
      },
      {
        title: "Investor Management",
        path: "/incubator/investors",
        icon: UserRound,
      },
      {
        title: "Investor Connect & Tracker",
        path: "/incubator/investor-connect",
        icon: BriefcaseBusiness,
      },
    ],
  },
  {
    label: "INDUSTRY & MARKET",
    items: [
      {
        title: "Market Connect",
        path: "/incubator/market-connect",
        icon: Store,
      },
      {
        title: "Industrial Association & Industry Connect",
        path: "/incubator/industry-connect",
        icon: Factory,
      },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      {
        title: "Programs & Activities",
        path: "/incubator/programs",
        icon: CalendarDays,
      },
      {
        title: "Startup Progress & Tracker",
        path: "/incubator/progress",
        icon: TrendingUp,
      },
      {
        title: "Statistics & Reports",
        path: "/incubator/reports",
        icon: BarChart3,
      },
    ],
  },
  {
    label: "ADMINISTRATION",
    items: [
      {
        title: "Notifications",
        path: "/incubator/notifications",
        icon: Bell,
      },
      {
        title: "Settings",
        path: "/incubator/settings",
        icon: Settings,
      },
    ],
  },
];

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  const [expandedMenus, setExpandedMenus] = useState({
    "/incubator/mentors": location.pathname.startsWith(
      "/incubator/mentors"
    ),
    "/incubator/mentor-connect": location.pathname.startsWith(
      "/incubator/mentor-connect"
    ),
  });

  function handleNavigation() {
    if (onClose) {
      onClose();
    }
  }

  function toggleMenu(path) {
    setExpandedMenus((previous) => ({
      ...previous,
      [path]: !previous[path],
    }));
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
        aria-label="Main navigation"
      >
        {/* BRAND HEADER */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <Building2 size={25} strokeWidth={2.2} />
            </div>

            <div className="sidebar-brand-text">
              <h2>StartupConnect</h2>
              <span>Incubator Management</span>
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
            <span>MANAGEMENT PORTAL</span>
            <strong>Incubator Workspace</strong>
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

                  if (item.expandable) {
                    const isExpanded =
                      !!expandedMenus[item.path];

                    const isParentActive =
                      location.pathname.startsWith(item.path);

                    return (
                      <div
                        className="sidebar-expandable-group"
                        key={item.path}
                      >
                        <div
                          className={`sidebar-link sidebar-parent-link ${
                            isParentActive ? "active" : ""
                          }`}
                        >
                          <NavLink
                            to={item.path}
                            end
                            onClick={handleNavigation}
                            className="sidebar-parent-main"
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
                          </NavLink>

                          <button
                            type="button"
                            className="sidebar-expand-button"
                            onClick={() => toggleMenu(item.path)}
                            aria-label={
                              isExpanded
                                ? `Collapse ${item.title}`
                                : `Expand ${item.title}`
                            }
                            aria-expanded={isExpanded}
                          >
                            {isExpanded ? (
                              <ChevronDown size={16} />
                            ) : (
                              <ChevronRight size={16} />
                            )}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="sidebar-submenu">
                            {item.children.map((child) => {
                              const ChildIcon = child.icon;

                              return (
                                <NavLink
                                  key={child.path}
                                  to={child.path}
                                  onClick={handleNavigation}
                                  className={({ isActive }) =>
                                    `sidebar-submenu-link ${
                                      isActive ? "active" : ""
                                    }`
                                  }
                                >
                                  <ChildIcon size={15} />
                                  <span>{child.title}</span>
                                </NavLink>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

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
              Admin Portal
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
