import { useState } from "react";
import { Outlet } from "react-router-dom";

import StartupSidebar from "../components/StartupSidebar";
import StartupTopbar from "../components/StartupTopbar";

import "./StartupLayout.css";

function StartupLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  function toggleSidebar() {
    setSidebarOpen((previous) => !previous);
  }

  return (
    <div className="startup-layout">
      <StartupSidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="startup-main">
        <StartupTopbar onMenuClick={toggleSidebar} />

        <main className="startup-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default StartupLayout;