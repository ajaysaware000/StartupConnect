
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

import "./IncubatorLayout.css";

function IncubatorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function closeSidebar() {
    setSidebarOpen(false);
  }

  function toggleSidebar() {
    setSidebarOpen((previous) => !previous);
  }

  return (
    <div className="incubator-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />

      <div className="incubator-main">
        <Topbar onMenuClick={toggleSidebar} />

        <main className="incubator-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default IncubatorLayout;
