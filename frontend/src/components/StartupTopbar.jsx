import { useState } from "react";
import {
  Search,
  Bell,
  UserCircle,
  ChevronDown,
  Menu,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Topbar.css";

function StartupTopbar({ onMenuClick }) {
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const navigate = useNavigate();

  function handleLogout() {
    setShowProfile(false);
    navigate("/login");
  }

  return (
    <header className="incubator-topbar">
      <div className="topbar-left">
        <button
          className="topbar-menu-button"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="topbar-heading">
          <h2>Startup Dashboard</h2>
          <p>Welcome to StartupConnect</p>
        </div>
      </div>

      <div className="topbar-right">
        {/* Search */}
        <div className="topbar-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search here..."
            aria-label="Search"
          />
        </div>

        {/* Notifications */}
        <div className="topbar-dropdown-wrapper">
          <button
            className="topbar-icon-button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          {showNotifications && (
            <div className="topbar-dropdown notification-dropdown">
              <h3>Notifications</h3>
              <p>No new notifications.</p>
            </div>
          )}
        </div>

        {/* Startup Profile */}
        <div className="topbar-dropdown-wrapper">
          <button
            className="topbar-profile"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
          >
            <UserCircle size={30} />

            <div className="profile-info">
              <strong>Startup User</strong>
              <span>Startup Account</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div className="topbar-dropdown profile-dropdown">
              <button onClick={() => setShowProfile(false)}>
                <UserCircle size={17} />
                My Profile
              </button>

              <button onClick={handleLogout}>
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default StartupTopbar;