
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Users, Briefcase, Building2, FolderOpen,
  ArrowUpRight, ShieldCheck,
  Activity, UserCheck, Settings
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalCompanies: 0,
    totalCategories: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await api.get("/admin/stats");
        setStats(response.data.stats);
      } catch (error) {
        console.error("Admin dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "blue",
      note: "Registered platform users",
      path: "/admin/users"
    },
    {
      title: "Total Jobs",
      value: stats.totalJobs,
      icon: Briefcase,
      color: "purple",
      note: "Jobs in the platform",
      path: "/admin/jobs"
    },
    {
      title: "Companies",
      value: stats.totalCompanies,
      icon: Building2,
      color: "pink",
      note: "Registered companies",
      path: "/admin/companies"
    },
    {
      title: "Categories",
      value: stats.totalCategories,
      icon: FolderOpen,
      color: "orange",
      note: "Available job categories",
      path: "/admin/categories"
    }
  ];

  const quickLinks = [
    {
      path: "/admin/users",
      title: "User Management",
      desc: "Manage seekers and recruiters",
      icon: UserCheck,
      color: "blue"
    },
    {
      path: "/admin/jobs",
      title: "Job Management",
      desc: "Monitor job postings",
      icon: Briefcase,
      color: "purple"
    },
    {
      path: "/admin/companies",
      title: "Company Management",
      desc: "Manage registered companies",
      icon: Building2,
      color: "pink"
    },
    {
      path: "/admin/categories",
      title: "Job Categories",
      desc: "Organize job categories",
      icon: FolderOpen,
      color: "orange"
    }
  ];

  return (
    <DashboardLayout role="Admin">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">OVERVIEW</span>
          <h1>Welcome back, Admin ✦</h1>
          <p>Here's what's happening across your NexHire platform today.</p>
        </div>
        <ShieldCheck size={38} />
      </section>

      <section className="admin-stats-grid">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <article
              className="admin-stat-card"
              key={item.title}
              onClick={() => navigate(item.path)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  navigate(item.path);
                }
              }}
              role="button"
              tabIndex={0}
              style={{ cursor: "pointer" }}
              title={`Open ${item.title}`}
            >
              <div className="admin-stat-top">
                <div className={`admin-stat-icon ${item.color}`}>
                  <Icon size={22} />
                </div>
                <ArrowUpRight size={18} />
              </div>

              <p>{item.title}</p>
              <h2>{loading ? "..." : item.value}</h2>
              <span className="admin-stat-note">{item.note}</span>
            </article>
          );
        })}
      </section>

      <section className="admin-content-grid">
        <div className="admin-panel admin-quick-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-eyebrow">QUICK ACCESS</span>
              <h2>Platform Management</h2>
            </div>
            <Activity size={21} />
          </div>

          <div className="admin-action-list">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  className="admin-action-card"
                  key={item.path}
                >
                  <div className={`admin-action-icon ${item.color}`}>
                    <Icon size={21} />
                  </div>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.desc}</span>
                  </div>
                  <ArrowUpRight size={18} />
                </NavLink>
              );
            })}
          </div>
        </div>

        <div className="admin-panel admin-status-panel">
          <span className="admin-eyebrow">SYSTEM STATUS</span>
          <h2>Your platform at a glance</h2>

          <div className="admin-status-indicator">
            <span className="admin-status-dot" />
            Platform dashboard <strong>Connected</strong>
          </div>

          <div className="admin-status-item">
            <Users size={19} />
            <div>
              <strong>{loading ? "..." : stats.totalUsers} users</strong>
              <span>Platform accounts</span>
            </div>
          </div>

          <div className="admin-status-item">
            <Briefcase size={19} />
            <div>
              <strong>{loading ? "..." : stats.totalJobs} jobs</strong>
              <span>Job records</span>
            </div>
          </div>

          <div className="admin-security-note">
            <ShieldCheck size={20} />
            <p>Manage your recruitment platform from one central dashboard.</p>
          </div>
        </div>
      </section>

      <footer className="admin-footer">
        <span>© 2026 NexHire. All rights reserved.</span>
        <span><Settings size={14} /> Admin workspace</span>
      </footer>
    </DashboardLayout>
  );
}

export default Dashboard;
