
import React, { useEffect, useMemo, useState } from "react";

import {
  Bell,
  CheckCheck,
  Trash2,
  Search,
  AlertCircle,
  CalendarDays,
  Users,
  Building2,
  BriefcaseBusiness,
  Settings as SettingsIcon,
  Check,
  RefreshCw,
} from "lucide-react";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} from "../services/api";

import "./Notifications.css";

// ==========================================
// NOTIFICATIONS COMPONENT
// ==========================================

function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // ==========================================
  // FETCH NOTIFICATIONS
  // ==========================================

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getNotifications();

      if (response.status !== "success") {
        throw new Error(
          response.message || "Unable to fetch notifications."
        );
      }

      const records = response.notifications || [];

      setNotifications(
        records.map((item) => ({
          ...item,
          read: Boolean(item.is_read),
          time: item.created_at
            ? new Date(item.created_at).toLocaleString()
            : "Recently",
        }))
      );

    } catch (err) {
      console.error("Notification fetch error:", err);
      setError(err.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    fetchNotifications();
  }, []);

  // ==========================================
  // SUMMARY COUNTS
  // ==========================================

  const totalNotifications = notifications.length;

  const unreadNotifications = notifications.filter(
    (item) => !item.read
  ).length;

  const readNotifications =
    totalNotifications - unreadNotifications;

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (item.title || "").toLowerCase().includes(searchText) ||
        (item.message || "").toLowerCase().includes(searchText) ||
        (item.category || "").toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "All" ||
        (filter === "Unread" && !item.read) ||
        (filter === "Read" && item.read) ||
        item.category === filter;

      return matchesSearch && matchesFilter;
    });
  }, [notifications, search, filter]);

  // ==========================================
  // NOTIFICATION ICON
  // ==========================================

  const getNotificationIcon = (category) => {
    switch (category) {
      case "Startup":
        return <Building2 size={19} />;

      case "Mentor":
        return <Users size={19} />;

      case "Investor":
        return <BriefcaseBusiness size={19} />;

      case "Program":
        return <CalendarDays size={19} />;

      default:
        return <SettingsIcon size={19} />;
    }
  };

  // ==========================================
  // MARK SINGLE NOTIFICATION AS READ
  // ==========================================

  const handleMarkAsRead = async (id) => {
    try {
      setActionLoading(`read-${id}`);
      setError("");

      await markNotificationAsRead(id);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, is_read: true, read: true }
            : item
        )
      );

    } catch (err) {
      console.error("Mark as read error:", err);
      setError(err.message || "Unable to update notification.");
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // MARK ALL AS READ
  // ==========================================

  const handleMarkAllAsRead = async () => {
    if (unreadNotifications === 0) return;

    try {
      setActionLoading("all-read");
      setError("");

      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
          read: true,
        }))
      );

    } catch (err) {
      console.error("Mark all as read error:", err);
      setError(err.message || "Unable to update notifications.");
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // DELETE SINGLE NOTIFICATION
  // ==========================================

  const handleDeleteNotification = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(`delete-${id}`);
      setError("");

      await deleteNotification(id);

      setNotifications((previous) =>
        previous.filter((item) => item.id !== id)
      );

    } catch (err) {
      console.error("Delete notification error:", err);
      setError(err.message || "Unable to delete notification.");
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // DELETE ALL NOTIFICATIONS
  // ==========================================

  const handleClearAll = async () => {
    if (totalNotifications === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete all notifications?"
    );

    if (!confirmed) return;

    try {
      setActionLoading("clear-all");
      setError("");

      await deleteAllNotifications();

      setNotifications([]);

    } catch (err) {
      console.error("Clear notifications error:", err);
      setError(err.message || "Unable to clear notifications.");
    } finally {
      setActionLoading("");
    }
  };

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="notifications-page">

      {/* PAGE HEADER */}

      <div className="notifications-header">

        <div>
          <h1>Notifications</h1>

          <p>
            View and manage your incubator platform notifications.
          </p>
        </div>

        <div className="notifications-header-actions">

          <button
            className="notification-action-btn"
            onClick={fetchNotifications}
            disabled={loading || actionLoading !== ""}
          >
            <RefreshCw
              size={16}
              className={loading ? "statistics-spinning" : ""}
            />

            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            className="notification-action-btn notification-primary-btn"
            onClick={handleMarkAllAsRead}
            disabled={
              unreadNotifications === 0 ||
              actionLoading !== ""
            }
          >
            <CheckCheck size={16} />

            {actionLoading === "all-read"
              ? "Updating..."
              : "Mark All as Read"}
          </button>

        </div>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="notification-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="notification-summary-grid">

        <div className="notification-summary-card">
          <div className="notification-summary-icon blue">
            <Bell size={22} />
          </div>

          <div>
            <h3>{loading ? "..." : totalNotifications}</h3>
            <p>Total Notifications</p>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon orange">
            <AlertCircle size={22} />
          </div>

          <div>
            <h3>{loading ? "..." : unreadNotifications}</h3>
            <p>Unread Notifications</p>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon green">
            <CheckCheck size={22} />
          </div>

          <div>
            <h3>{loading ? "..." : readNotifications}</h3>
            <p>Read Notifications</p>
          </div>
        </div>

      </div>

      {/* NOTIFICATION LIST */}

      <div className="notifications-section">

        <div className="notifications-section-header">

          <div>
            <h2>All Notifications</h2>

            <p>
              Manage your latest platform activities and alerts.
            </p>
          </div>

          <button
            className="notification-action-btn"
            onClick={handleClearAll}
            disabled={
              totalNotifications === 0 ||
              actionLoading !== ""
            }
          >
            <Trash2 size={15} />

            {actionLoading === "clear-all"
              ? "Deleting..."
              : "Clear All"}
          </button>

        </div>

        {/* SEARCH AND FILTER */}

        <div className="notification-filters">

          <div className="notification-search">

            <Search
              size={17}
              className="notification-search-icon"
            />

            <input
              type="text"
              placeholder="Search notifications..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <select
            className="notification-filter-select"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
          >
            <option value="All">All Notifications</option>
            <option value="Unread">Unread</option>
            <option value="Read">Read</option>
            <option value="Startup">Startup</option>
            <option value="Mentor">Mentor</option>
            <option value="Investor">Investor</option>
            <option value="Program">Program</option>
            <option value="System">System</option>
          </select>

        </div>

        {/* NOTIFICATION ITEMS */}

        <div className="notification-list">

          {loading ? (

            <div className="notification-loading">
              <RefreshCw size={18} />
              Loading notifications...
            </div>

          ) : filteredNotifications.length > 0 ? (

            filteredNotifications.map((item) => (

              <div
                className={`notification-item ${
                  !item.read ? "unread" : ""
                }`}
                key={item.id}
              >

                <div className="notification-item-icon">
                  {getNotificationIcon(item.category)}
                </div>

                <div className="notification-item-content">

                  <h3>{item.title}</h3>

                  <p>{item.message}</p>

                  <span className="notification-time">
                    {item.category} · {item.time}
                  </span>

                  <div style={{ marginTop: "8px" }}>

                    <span
                      className={`notification-status ${
                        item.read ? "read" : "unread"
                      }`}
                    >
                      {item.read ? "Read" : "Unread"}
                    </span>

                  </div>

                </div>

                <div className="notification-item-actions">

                  {!item.read && (
                    <button
                      className="notification-icon-btn"
                      onClick={() => handleMarkAsRead(item.id)}
                      disabled={actionLoading !== ""}
                      title="Mark as read"
                      aria-label="Mark notification as read"
                    >
                      <Check size={17} />
                    </button>
                  )}

                  <button
                    className="notification-icon-btn delete"
                    onClick={() =>
                      handleDeleteNotification(item.id)
                    }
                    disabled={actionLoading !== ""}
                    title="Delete notification"
                    aria-label="Delete notification"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>

            ))

          ) : (

            <div className="notification-empty">

              <Bell size={42} />

              <h3>No Notifications Found</h3>

              <p>
                There are no notifications matching your search
                or selected filter.
              </p>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default Notifications;
