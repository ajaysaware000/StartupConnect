
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Building2,
  Rocket,
  UserRound,
  BriefcaseBusiness,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import "./Login.css";

const demoAccounts = {
  incubator: {
    email: "admin@smartdpi.gov.in",
    password: "admin123",
    label: "Incubator Admin",
  },
  startup: {
    email: "startup@smartdpi.gov.in",
    password: "startup123",
    label: "Startup Login",
  },
  mentor: {
    email: "mentor@smartdpi.gov.in",
    password: "mentor123",
    label: "Mentor Login",
  },
  investor: {
    email: "investor@smartdpi.gov.in",
    password: "investor123",
    label: "Investor Login",
  },
};

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("incubator");
  const [email, setEmail] = useState(demoAccounts.incubator.email);
  const [password, setPassword] = useState(
    demoAccounts.incubator.password
  );
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // CHANGE STAKEHOLDER ROLE
  function handleRoleChange(selectedRole) {
    setRole(selectedRole);
    setEmail(demoAccounts[selectedRole].email);
    setPassword(demoAccounts[selectedRole].password);
    setError("");
  }

  // LOGIN FUNCTION
  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const account = demoAccounts[role];

    if (
      email.trim().toLowerCase() !== account.email.toLowerCase() ||
      password !== account.password
    ) {
      setError("Invalid email or password. Please try again.");
      return;
    }

    // ROLE-BASED DASHBOARD REDIRECTION
    switch (role) {
      case "incubator":
        navigate("/incubator/dashboard");
        break;

      case "startup":
        navigate("/startup/dashboard");
        break;

      case "mentor":
        setError("Mentor dashboard is not available yet.");
        break;

      case "investor":
        setError("Investor dashboard is not available yet.");
        break;

      default:
        setError("Invalid stakeholder role.");
    }
  }

  return (
    <div className="login-page">
      <div className="portal-login">

        {/* BRAND HEADER */}
        <div className="login-brand">
          <div className="login-brand-icon">
            <Rocket size={27} />
          </div>

          <div>
            <h1>StartupConnect</h1>
            <p>Startup Facilitation Platform</p>
          </div>
        </div>

        {/* LOGIN HEADING */}
        <div className="login-heading">
          <h2>Sign in to Portal</h2>

          <p className="login-description">
            Choose your stakeholder role to access your workspace.
          </p>
        </div>

        {/* ROLE SELECTION */}
        <div className="role-section">
          <label className="role-section-label">
            Select Your Role
          </label>

          <div className="role-buttons">

            <button
              type="button"
              className={
                role === "incubator"
                  ? "role-button active"
                  : "role-button"
              }
              onClick={() => handleRoleChange("incubator")}
            >
              <Building2 size={19} />
              <span>Incubator</span>
            </button>

            <button
              type="button"
              className={
                role === "startup"
                  ? "role-button active"
                  : "role-button"
              }
              onClick={() => handleRoleChange("startup")}
            >
              <Rocket size={19} />
              <span>Startup</span>
            </button>

            <button
              type="button"
              className={
                role === "mentor"
                  ? "role-button active"
                  : "role-button"
              }
              onClick={() => handleRoleChange("mentor")}
            >
              <UserRound size={19} />
              <span>Mentor</span>
            </button>

            <button
              type="button"
              className={
                role === "investor"
                  ? "role-button active"
                  : "role-button"
              }
              onClick={() => handleRoleChange("investor")}
            >
              <BriefcaseBusiness size={19} />
              <span>Investor</span>
            </button>

          </div>
        </div>

        {/* LOGIN FORM */}
        <form onSubmit={handleSubmit}>

          {/* EMAIL */}
          <div className="login-form-group">
            <label htmlFor="login-email">
              Email Address
            </label>

            <div className="login-input-wrapper">
              <Mail size={18} />

              <input
                id="login-email"
                className="portal-input"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="login-form-group">
            <label htmlFor="login-password">
              Password
            </label>

            <div className="login-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="login-password"
                className="portal-input"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* FORGOT PASSWORD */}
          <div className="portal-forgot">
            <Link to="/forgot-password">
              Forgot password?
            </Link>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            className="portal-submit"
          >
            <span>Access Portal</span>
            <ArrowRight size={18} />
          </button>

        </form>

        {/* DEMO CREDENTIALS */}
        <div className="demo-credentials">

          <div className="demo-credentials-heading">
            <ShieldCheck size={18} />
            <strong>Demo Credentials</strong>
          </div>

          <div className="demo-account">
            <span>Incubator</span>
            <p>admin@smartdpi.gov.in / admin123</p>
          </div>

          <div className="demo-account">
            <span>Startup</span>
            <p>startup@smartdpi.gov.in / startup123</p>
          </div>

          <div className="demo-account">
            <span>Mentor</span>
            <p>mentor@smartdpi.gov.in / mentor123</p>
          </div>

          <div className="demo-account">
            <span>Investor</span>
            <p>investor@smartdpi.gov.in / investor123</p>
          </div>

        </div>

        {/* REGISTER LINK */}
        <div className="portal-register">
          <p>
            New to StartupConnect?{" "}
            <Link to="/register">
              Create Account
            </Link>
          </p>
        </div>

        {/* FOOTER */}
        <div className="login-footer">
          © 2026 StartupConnect. All rights reserved.
        </div>

      </div>
    </div>
  );
}

export default Login;
