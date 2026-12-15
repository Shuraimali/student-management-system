import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const ROUTE_META = {
  "/dashboard": {
    title: "Dashboard Overview",
    subtitle: "Enrollment statistics, department distribution, and recent activity",
  },
  "/students": {
    title: "Student Management",
    subtitle: "Register, search, filter, and maintain student records",
  },
  "/departments": {
    title: "Department Management",
    subtitle: "Organize academic departments and monitor enrollment capacity",
  },
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const meta = ROUTE_META[location.pathname] || {
    title: "Student Management System",
    subtitle: "Administrative Console",
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        admin={admin}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          admin={admin}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
