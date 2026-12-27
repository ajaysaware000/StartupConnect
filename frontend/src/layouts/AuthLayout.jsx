
import { Outlet } from "react-router-dom";
import { Network, Lightbulb, Users } from "lucide-react";
import "./AuthLayout.css";

function AuthLayout() {
  return (
    <div className="auth-layout">
      <section className="auth-brand">
        <div className="brand-logo">
          <Network size={34} />
          <h1>StartupConnect</h1>
        </div>

        <h2>Empowering Startups.<br />Connecting Opportunities.</h2>

        <p>
          An AI-Enabled Digital Facilitation Platform
          connecting startups, mentors, investors,
          industries and government.
        </p>

        <div className="brand-features">
          <div><Users size={20} /> Connect with industry experts</div>
          <div><Lightbulb size={20} /> Discover new opportunities</div>
          <div><Network size={20} /> Build startup collaborations</div>
        </div>
      </section>

      <section className="auth-content">
        <Outlet />
      </section>
    </div>
  );
}

export default AuthLayout;
