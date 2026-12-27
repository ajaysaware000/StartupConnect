
import React, { useState, useEffect } from "react";

import {
  User,
  Lock,
  Bell,
  Shield,
  Palette,
  Globe,
  Save,
  Mail,
  Settings as SettingsIcon,
  CheckCircle,
  AlertCircle,
  Monitor,
  Moon,
  Sun,
} from "lucide-react";

import {
  getSettings,
  updateSettings,
} from "../services/api";

import "./Settings.css";

// ==========================================
// SETTINGS COMPONENT
// ==========================================

function Settings() {
  // ACTIVE SETTINGS SECTION
  const [activeSection, setActiveSection] = useState("profile");

  // PROFILE STATE
  const [profile, setProfile] = useState({
    fullName: "Incubator Administrator",
    email: "admin@smartdpi.gov.in",
    phone: "",
    organization: "StartupConnect Incubator",
    designation: "Administrator",
  });

  // PASSWORD STATE
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // NOTIFICATION PREFERENCES
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    startupNotifications: true,
    mentorNotifications: true,
    investorNotifications: true,
    programNotifications: true,
    systemNotifications: true,
  });

  // APPEARANCE STATE
  const [theme, setTheme] = useState("light");

  // LANGUAGE STATE
  const [language, setLanguage] = useState("English");

  // LOADING AND SAVING STATES
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // MESSAGE STATE
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // ==========================================
  // SETTINGS MENU
  // ==========================================

  const settingsMenu = [
    {
      id: "profile",
      label: "Profile Settings",
      icon: User,
    },
    {
      id: "account",
      label: "Account Settings",
      icon: SettingsIcon,
    },
    {
      id: "password",
      label: "Change Password",
      icon: Lock,
    },
    {
      id: "notifications",
      label: "Notification Preferences",
      icon: Bell,
    },
    {
      id: "appearance",
      label: "Appearance",
      icon: Palette,
    },
    {
      id: "language",
      label: "Language Settings",
      icon: Globe,
    },
    {
      id: "security",
      label: "Security Settings",
      icon: Shield,
    },
  ];

  // ==========================================
  // DISPLAY MESSAGE
  // ==========================================

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // ==========================================
  // LOAD SETTINGS FROM BACKEND
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      try {
        setLoading(true);

        const response = await getSettings();

        if (!response || !response.settings) {
          throw new Error("Settings data was not returned by the backend.");
        }

        const data = response.settings;

        if (!isMounted) return;

        setProfile({
          fullName: data.full_name || "",
          email: data.email || "",
          phone: data.phone || "",
          organization: data.organization || "",
          designation: data.designation || "",
        });

        setPreferences({
          emailNotifications: data.email_notifications ?? true,
          startupNotifications: data.startup_notifications ?? true,
          mentorNotifications: data.mentor_notifications ?? true,
          investorNotifications: data.investor_notifications ?? true,
          programNotifications: data.program_notifications ?? true,
          systemNotifications: data.system_notifications ?? true,
        });

        setTheme(data.theme || "light");
        setLanguage(data.language || "English");

      } catch (error) {
        if (isMounted) {
          showMessage(
            error.message || "Unable to load settings.",
            "error"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // PROFILE INPUT HANDLER
  // ==========================================

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // PASSWORD INPUT HANDLER
  // ==========================================

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // PREFERENCE TOGGLE HANDLER
  // ==========================================

  const handlePreferenceChange = (name) => {
    setPreferences((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================

  const saveProfile = async (event) => {
    event.preventDefault();

    if (!profile.fullName.trim() || !profile.email.trim()) {
      showMessage("Name and email are required.", "error");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await updateSettings({
        full_name: profile.fullName.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        organization: profile.organization.trim(),
        designation: profile.designation.trim(),
      });

      showMessage("Profile settings saved successfully.");

    } catch (error) {
      showMessage(
        error.message || "Unable to save profile settings.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // CHANGE PASSWORD VALIDATION
  // ==========================================

  const handlePasswordSubmit = (event) => {
    event.preventDefault();

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      showMessage(
        "Please complete all password fields.",
        "error"
      );
      return;
    }

    if (password.newPassword.length < 8) {
      showMessage(
        "New password must contain at least 8 characters.",
        "error"
      );
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      showMessage(
        "New password and confirmation do not match.",
        "error"
      );
      return;
    }

    showMessage(
      "Password validation successful. Actual password update requires authentication integration.",
      "error"
    );

    setPassword({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  // ==========================================
  // SAVE NOTIFICATION PREFERENCES
  // ==========================================

  const savePreferences = async () => {
    try {
      setSaving(true);
      setMessage("");

      await updateSettings({
        email_notifications: preferences.emailNotifications,
        startup_notifications: preferences.startupNotifications,
        mentor_notifications: preferences.mentorNotifications,
        investor_notifications: preferences.investorNotifications,
        program_notifications: preferences.programNotifications,
        system_notifications: preferences.systemNotifications,
      });

      showMessage("Notification preferences saved successfully.");

    } catch (error) {
      showMessage(
        error.message || "Unable to save notification preferences.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // SAVE APPEARANCE
  // ==========================================

  const saveAppearance = async () => {
    try {
      setSaving(true);
      setMessage("");

      await updateSettings({
        theme,
      });

      showMessage("Appearance settings saved successfully.");

    } catch (error) {
      showMessage(
        error.message || "Unable to save appearance settings.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // SAVE LANGUAGE
  // ==========================================

  const saveLanguage = async () => {
    try {
      setSaving(true);
      setMessage("");

      await updateSettings({
        language,
      });

      showMessage("Language preference saved successfully.");

    } catch (error) {
      showMessage(
        error.message || "Unable to save language preference.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // SETTINGS TOGGLE COMPONENT
  // ==========================================

  const Toggle = ({ checked, onChange }) => (
    <label className="settings-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
      />

      <span className="settings-toggle-slider" />
    </label>
  );

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="settings-page">
        <div className="settings-card">
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="settings-page">

      {/* PAGE HEADER */}

      <div className="settings-header">
        <h1>Settings</h1>

        <p>
          Manage your account, preferences and platform settings.
        </p>
      </div>

      {/* SUCCESS / ERROR MESSAGE */}

      {message && (
        <div className={`settings-message ${messageType}`}>
          {messageType === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle size={18} />
          )}

          <span>{message}</span>
        </div>
      )}

      {/* SETTINGS LAYOUT */}

      <div className="settings-layout">

        {/* SETTINGS NAVIGATION */}

        <div className="settings-navigation">

          <div className="settings-navigation-heading">
            SETTINGS MENU
          </div>

          {settingsMenu.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.id}
                className={`settings-nav-item ${
                  activeSection === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveSection(item.id);
                  setMessage("");
                }}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}

        </div>

        {/* SETTINGS CONTENT */}

        <div className="settings-content">

          {/* =====================================
              PROFILE SETTINGS
          ===================================== */}

          {activeSection === "profile" && (
            <div className="settings-card">

              <div className="settings-card-header">
                <h2>Profile Settings</h2>

                <p>
                  Manage your incubator administrator profile.
                </p>
              </div>

              <div className="settings-profile">

                <div className="settings-avatar">
                  {profile.fullName.charAt(0).toUpperCase() || "A"}
                </div>

                <div className="settings-profile-info">
                  <h3>{profile.fullName}</h3>
                  <p>{profile.designation}</p>
                </div>

              </div>

              <form onSubmit={saveProfile}>

                <div className="settings-form-grid">

                  <div className="settings-form-group">
                    <label>Full Name</label>

                    <input
                      type="text"
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleProfileChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>Email Address</label>

                    <input
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={handleProfileChange}
                      placeholder="Enter email"
                      required
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>Phone Number</label>

                    <input
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>Designation</label>

                    <input
                      type="text"
                      name="designation"
                      value={profile.designation}
                      onChange={handleProfileChange}
                      placeholder="Enter designation"
                    />
                  </div>

                  <div className="settings-form-group full-width">
                    <label>Organization</label>

                    <input
                      type="text"
                      name="organization"
                      value={profile.organization}
                      onChange={handleProfileChange}
                      placeholder="Enter organization"
                    />
                  </div>

                </div>

                <div className="settings-actions">
                  <button
                    type="submit"
                    className="settings-btn primary"
                    disabled={saving}
                  >
                    <Save size={16} />
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </div>

              </form>

            </div>
          )}

          {/* =====================================
              ACCOUNT SETTINGS
          ===================================== */}

          {activeSection === "account" && (
            <div className="settings-card">

              <div className="settings-card-header">
                <h2>Account Settings</h2>

                <p>
                  View your account information.
                </p>
              </div>

              <div className="settings-preference-list">

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Account Email</h3>
                    <p>{profile.email}</p>
                  </div>

                  <Mail size={20} color="#2563eb" />
                </div>

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Account Role</h3>
                    <p>Incubator Administrator</p>
                  </div>

                  <User size={20} color="#2563eb" />
                </div>

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Organization</h3>
                    <p>{profile.organization}</p>
                  </div>

                  <SettingsIcon size={20} color="#2563eb" />
                </div>

              </div>

            </div>
          )}

          {/* =====================================
              CHANGE PASSWORD
          ===================================== */}

          {activeSection === "password" && (
            <div className="settings-card">

              <div className="settings-card-header">
                <h2>Change Password</h2>

                <p>
                  Enter your current password and choose a new password.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit}>

                <div className="settings-form-grid">

                  <div className="settings-form-group full-width">
                    <label>Current Password</label>

                    <input
                      type="password"
                      name="currentPassword"
                      value={password.currentPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>New Password</label>

                    <input
                      type="password"
                      name="newPassword"
                      value={password.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="settings-form-group">
                    <label>Confirm New Password</label>

                    <input
                      type="password"
                      name="confirmPassword"
                      value={password.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      required
                    />
                  </div>

                </div>

                <div className="settings-actions">
                  <button
                    type="submit"
                    className="settings-btn primary"
                  >
                    <Lock size={16} />
                    Validate Password
                  </button>
                </div>

              </form>

            </div>
          )}

          {/* =====================================
              NOTIFICATION PREFERENCES
          ===================================== */}

          {activeSection === "notifications" && (
            <div className="settings-card">

              <div className="settings-card-header">
                <h2>Notification Preferences</h2>

                <p>
                  Choose which platform notifications you want to receive.
                </p>
              </div>

              <div className="settings-preference-list">

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Email Notifications</h3>
                    <p>
                      Enable or disable email notification preferences.
                    </p>
                  </div>

                  <Toggle
                    checked={preferences.emailNotifications}
                    onChange={() =>
                      handlePreferenceChange("emailNotifications")
                    }
                  />
                </div>

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Startup Notifications</h3>
                    <p>
                      Receive startup registration and status alerts.
                    </p>
                  </div>

                  <Toggle
                    checked={preferences.startupNotifications}
                    onChange={() =>
                      handlePreferenceChange("startupNotifications")
                    }
                  />
                </div>

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Mentor Notifications</h3>
                    <p>
                      Receive mentor registration and request alerts.
                    </p>
                  </div>

                  <Toggle
                    checked={preferences.mentorNotifications}
                    onChange={() =>
                      handlePreferenceChange("mentorNotifications")
                    }
                  />
                </div>

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Investor Notifications</h3>
                    <p>
                      Receive investor registration and activity alerts.
                    </p>
                  </div>

                  <Toggle
                    checked={preferences.investorNotifications}
                    onChange={() =>
                      handlePreferenceChange("investorNotifications")
                    }
                  />
                </div>

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Program Notifications</h3>
                    <p>
                      Receive program schedule and activity alerts.
                    </p>
                  </div>

                  <Toggle
                    checked={preferences.programNotifications}
                    onChange={() =>
                      handlePreferenceChange("programNotifications")
                    }
                  />
                </div>

                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>System Notifications</h3>
                    <p>
                      Receive important platform system alerts.
                    </p>
                  </div>

                  <Toggle
                    checked={preferences.systemNotifications}
                    onChange={() =>
                      handlePreferenceChange("systemNotifications")
                    }
                  />
                </div>

              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-btn primary"
                  onClick={savePreferences}
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Preferences"}
                </button>
              </div>

            </div>
          )}

          {/* =====================================
              APPEARANCE SETTINGS
          ===================================== */}

          {activeSection === "appearance" && (
            <div className="settings-card">

              <div className="settings-card-header">
                <h2>Appearance Settings</h2>

                <p>
                  Select your preferred dashboard appearance.
                </p>
              </div>

              <div className="settings-preference-list">
                <div className="settings-preference-item">
                  <div className="settings-preference-info">
                    <h3>Theme Preference</h3>
                    <p>
                      Choose light, dark or system appearance.
                    </p>
                  </div>
                </div>
              </div>

              <div className="settings-theme-options">

                <button
                  type="button"
                  className={`settings-theme-option ${
                    theme === "light" ? "active" : ""
                  }`}
                  onClick={() => setTheme("light")}
                >
                  <Sun size={22} />
                  <p>Light Mode</p>
                </button>

                <button
                  type="button"
                  className={`settings-theme-option ${
                    theme === "dark" ? "active" : ""
                  }`}
                  onClick={() => setTheme("dark")}
                >
                  <Moon size={22} />
                  <p>Dark Mode</p>
                </button>

                <button
                  type="button"
                  className={`settings-theme-option ${
                    theme === "system" ? "active" : ""
                  }`}
                  onClick={() => setTheme("system")}
                >
                  <Monitor size={22} />
                  <p>System Default</p>
                </button>

              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-btn primary"
                  onClick={saveAppearance}
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Appearance"}
                </button>
              </div>

            </div>
          )}

          {/* =====================================
              LANGUAGE SETTINGS
          ===================================== */}

          {activeSection === "language" && (
            <div className="settings-card">

              <div className="settings-card-header">
                <h2>Language Settings</h2>

                <p>
                  Select your preferred platform language.
                </p>
              </div>

              <div className="settings-form-group">
                <label>Choose Language</label>

                <select
                  value={language}
                  onChange={(event) =>
                    setLanguage(event.target.value)
                  }
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Marathi">Marathi</option>
                </select>
              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-btn primary"
                  onClick={saveLanguage}
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Language"}
                </button>
              </div>

            </div>
          )}

          {/* =====================================
              SECURITY SETTINGS
          ===================================== */}

          {activeSection === "security" && (
            <div className="settings-card">

              <div className="settings-card-header">
                <h2>Security Settings</h2>

                <p>
                  Review your account security preferences.
                </p>
              </div>

              <div className="settings-preference-list">

                <div className="settings-security-item">
                  <div>
                    <h3>Password Protection</h3>
                    <p>
                      Use a strong and unique account password.
                    </p>
                  </div>

                  <Lock size={20} color="#16a34a" />
                </div>

                <div className="settings-security-item">
                  <div>
                    <h3>Account Verification</h3>
                    <p>
                      Account verification depends on your authentication provider.
                    </p>
                  </div>

                  <Shield size={20} color="#2563eb" />
                </div>

                <div className="settings-security-item">
                  <div>
                    <h3>Session Management</h3>
                    <p>
                      Session listing and remote logout are not yet connected.
                    </p>
                  </div>

                  <Monitor size={20} color="#2563eb" />
                </div>

              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Settings;
