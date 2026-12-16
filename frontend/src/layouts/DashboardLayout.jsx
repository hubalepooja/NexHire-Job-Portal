
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  BriefcaseBusiness,
  Tags,
  FileText,
  CalendarDays,
  Search,
  LogOut
} from "lucide-react";

const DashboardLayout = ({ children, role = "Admin" }) => {
  const navigate = useNavigate();

  const menus = {
    Admin: [
      { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Manage Users", path: "/admin/users", icon: Users },
      { name: "Companies", path: "/admin/companies", icon: Building2 },
      { name: "Manage Jobs", path: "/admin/jobs", icon: Briefcase },
      { name: "Categories", path: "/admin/categories", icon: Tags },
    ],
    Recruiter: [
      { name: "Dashboard", path: "/recruiter/dashboard", icon: LayoutDashboard },
      { name: "Post Job", path: "/recruiter/post-job", icon: Briefcase },
      { name: "Manage Jobs", path: "/recruiter/jobs", icon: Search },
      { name: "Applications", path: "/recruiter/applications", icon: FileText },
      { name: "Interviews", path: "/recruiter/interviews", icon: CalendarDays },
    ],
    Seeker: [
      { name: "Dashboard", path: "/seeker/dashboard", icon: LayoutDashboard },
      { name: "Find Jobs", path: "/seeker/jobs", icon: Search },
      { name: "My Applications", path: "/seeker/applications", icon: FileText },
      { name: "My Resume", path: "/seeker/resume", icon: FileText },
    ],
  };

  return (
    <div className="nex-layout">
      <aside className="nex-sidebar">

        <div className="nex-logo">
          <div className="nex-logo-icon">
            <BriefcaseBusiness size={25} />
          </div>
          <span>NexHire</span>
        </div>

        <p className="nex-menu-label">{role} MENU</p>

        <nav>
          {menus[role]?.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "nex-nav-link active" : "nex-nav-link"
                }
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <button className="nex-logout" onClick={() => navigate("/login")}>
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <main className="nex-main">
        <header className="nex-topbar">
          <div>
            <h3>Welcome to NexHire</h3>
            <p>Your career and recruitment workspace</p>
          </div>

          <span className="nex-role">{role}</span>
        </header>

        <section className="nex-content">{children}</section>
      </main>
    </div>
  );
};

export default DashboardLayout;
