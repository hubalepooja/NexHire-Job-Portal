
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Briefcase, Bookmark, FileText, User, MapPin,
  Wallet, ArrowRight, Sparkles, CalendarDays
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { getJobs, getDashboardStats } from "../../services/jobService";

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({
    totalApplications: 0,
    savedJobs: 0,
    totalInterviews: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [jobsResponse, statsResponse] = await Promise.all([
          getJobs(),
          getDashboardStats(1)
        ]);

        setJobs(jobsResponse.data || []);
        setStats(statsResponse.data.data || statsResponse.data);
      } catch (err) {
        console.error("Dashboard API Error:", err);
        setError(err.response?.data?.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statsCards = [
    {
      title: "Total Applications",
      value: stats.totalApplications,
      note: "Applications submitted",
      icon: FileText,
      color: "purple",
      path: "/seeker/applications"
    },
    {
      title: "Saved Jobs",
      value: stats.savedJobs,
      note: "Jobs saved for later",
      icon: Bookmark,
      color: "blue",
      path: "/seeker/jobs"
    },
    {
      title: "Interviews",
      value: stats.totalInterviews,
      note: "Interview opportunities",
      icon: CalendarDays,
      color: "pink",
      path: "/seeker/applications"
    },
    {
      title: "Profile Completion",
      value: "75%",
      note: "Keep your profile updated",
      icon: User,
      color: "orange",
      path: "/seeker/resume"
    }
  ];

  return (
    <DashboardLayout role="Seeker">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <Sparkles size={14} /> YOUR CAREER JOURNEY
          </span>
          <h1>Welcome back, Job Seeker! 👋</h1>
          <p>
            Your next opportunity could be just around the corner.
            Explore jobs and track your progress.
          </p>
          <button
            className="recruiter-primary-btn"
            onClick={() => navigate("/seeker/jobs")}
          >
            Explore Jobs <ArrowRight size={18} />
          </button>
        </div>
        <Briefcase size={42} />
      </section>

      <section className="admin-stats-grid">
        {statsCards.map(item => {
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
                <ArrowRight size={18} />
              </div>

              <p>{item.title}</p>
              <h2>{loading ? "..." : item.value}</h2>
              <span className="admin-stat-note">{item.note}</span>
            </article>
          );
        })}
      </section>

      <section className="admin-panel" style={{ marginTop: 25 }}>
        <div className="admin-panel-heading">
          <div>
            <span className="admin-eyebrow">CAREER OPPORTUNITIES</span>
            <h2>Recommended Jobs</h2>
            <p style={{ color: "#8990a8", fontSize: 13 }}>
              Explore the latest opportunities available on NexHire.
            </p>
          </div>

          <Link to="/seeker/jobs" className="admin-view-all">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {loading && (
          <p style={{ padding: 25 }}>Loading recommended jobs...</p>
        )}

        {error && (
          <p style={{ padding: 25, color: "#d34b55" }}>{error}</p>
        )}

        {!loading && !error && jobs.length === 0 && (
          <p style={{ padding: 25 }}>No jobs available currently.</p>
        )}

        {!loading && !error && jobs.slice(0, 6).map(job => (
          <div className="seeker-job-card" key={job.job_id}>
            <div className="seeker-company-icon">
              <Briefcase size={23} />
            </div>

            <div className="seeker-job-details">
              <h3>{job.job_title}</h3>
              <p className="seeker-company-name">
                {job.company_name || "Company not specified"}
              </p>

              <div className="seeker-job-meta">
                <span>
                  <MapPin size={14} /> {job.location || "Location not specified"}
                </span>
                <span>
                  <Briefcase size={14} /> {job.job_type || "Job type not specified"}
                </span>
                {job.salary && (
                  <span>
                    <Wallet size={14} /> {job.salary}
                  </span>
                )}
              </div>
            </div>

            <button
              className="seeker-apply-btn"
              onClick={() => navigate("/seeker/jobs")}
            >
              View Job <ArrowRight size={16} />
            </button>
          </div>
        ))}
      </section>

      <footer className="admin-footer">
        © 2026 NexHire. Connecting talent with opportunity.
      </footer>
    </DashboardLayout>
  );
}

export default Dashboard;
