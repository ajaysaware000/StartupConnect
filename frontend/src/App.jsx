
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Layouts
import AuthLayout from "./layouts/AuthLayout";
import IncubatorLayout from "./layouts/IncubatorLayout";
import StartupLayout from "./layouts/StartupLayout";

// Authentication Pages
import Login from "./pages/Login";
import Register from "./pages/Register";

// Incubator Pages
import IncubatorDashboard from "./pages/IncubatorDashboard";
import StartupManagement from "./pages/StartupManagement";

// Mentor Management
import MentorManagement from "./pages/MentorManagement";
import MentorOnboarding from "./pages/MentorOnboarding";
import MentorApplications from "./pages/MentorApplications";
import MentorDirectory from "./pages/MentorDirectory";

// Mentor Connect & Tracker
import MentorConnect from "./pages/MentorConnect";
import MentorStartupMatching from "./pages/MentorStartupMatching";
import MentorActivityTracker from "./pages/MentorActivityTracker";

// Investor Management & Connect
import InvestorManagement from "./pages/InvestorManagement";
import InvestorConnect from "./pages/InvestorConnect";

// Operations
import ProgramsActivities from "./pages/ProgramsActivities";
import StartupProgress from "./pages/StartupProgress";
import StatisticsReports from "./pages/StatisticsReports";

// Notifications & Settings
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";

// Startup Portal Pages
import StartupDashboard from "./pages/startup/StartupDashboard";
import StartupProfile from "./pages/startup/StartupProfile";
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Incubator Portal Routes */}
        <Route path="/incubator" element={<IncubatorLayout />}>

          <Route path="dashboard" element={<IncubatorDashboard />} />
          <Route path="startups" element={<StartupManagement />} />

          {/* Mentor Management */}
          <Route path="mentors" element={<MentorManagement />} />
          <Route path="mentors/onboarding" element={<MentorOnboarding />} />
          <Route path="mentors/applications" element={<MentorApplications />} />
          <Route path="mentors/directory" element={<MentorDirectory />} />

          {/* Mentor Connect & Tracker */}
          <Route path="mentor-connect" element={<MentorConnect />} />
          <Route
            path="mentor-connect/matching"
            element={<MentorStartupMatching />}
          />
          <Route path="mentor-connect/sessions" element={<MentorConnect />} />
          <Route
            path="mentor-connect/tracker"
            element={<MentorActivityTracker />}
          />

          {/* Investor Management & Connect */}
          <Route path="investors" element={<InvestorManagement />} />
          <Route path="investor-connect" element={<InvestorConnect />} />

          {/* Market & Industry Connect */}
          <Route path="market-connect" element={<div>Market Connect</div>} />
          <Route
            path="industry-connect"
            element={<div>Industrial Association & Industry Connect</div>}
          />

          {/* Operations */}
          <Route path="programs" element={<ProgramsActivities />} />
          <Route path="progress" element={<StartupProgress />} />
          <Route path="reports" element={<StatisticsReports />} />

          {/* Notifications & Settings */}
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<Settings />} />

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

        </Route>

        {/* Startup Portal Routes */}
        <Route path="/startup" element={<StartupLayout />}>

          <Route path="dashboard" element={<StartupDashboard />} />
          <Route path="profile" element={<StartupProfile />} />

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

        </Route>

        {/* Default Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
