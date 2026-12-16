
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase, Users, ClipboardList, CheckCircle,
  MapPin, ArrowRight, Building2, PlusCircle,
  Sparkles
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [jobRes, appRes] = await Promise.all([
          api.get("/jobs"),
          api.get("/recruiter/applications")
        ]);
        setJobs(jobRes.data.data || []);
        setApplications(appRes.data.data || []);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const shortlisted = applications.filter(
    a => a.application_status?.toLowerCase() === "shortlisted"
  ).length;

  const stats = [
    { icon: Briefcase, value: jobs.length, label: "Total Jobs Posted", note: "Job listings", color: "purple" },
    { icon: ClipboardList, value: jobs.length, label: "Active Jobs", note: "Currently available", color: "blue" },
    { icon: Users, value: applications.length, label: "Total Applicants", note: "Received applications", color: "pink" },
    { icon: CheckCircle, value: shortlisted, label: "Shortlisted", note: "Selected candidates", color: "orange" }
  ];

  return (
    <DashboardLayout role="Recruiter">
      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <Sparkles size={14} /> RECRUITMENT WORKSPACE
          </span>
          <h1>Welcome back, Recruiter! 👋</h1>
          <p>Manage job postings, discover talented candidates and build your dream team.</p>
          <Link to="/recruiter/post-job" className="recruiter-primary-btn">
            <PlusCircle size={18} /> Post a New Job
          </Link>
        </div>
        <Users size={42} />
      </section>

      <section className="admin-stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <article
  className="admin-stat-card"
  key={item.label}
  onClick={() => {
    const paths = {
      "Total Jobs Posted": "/recruiter/jobs",
      "Active Jobs": "/recruiter/jobs",
      "Total Applicants": "/recruiter/applications",
      "Shortlisted": "/recruiter/applications"
    };
    window.location.href = paths[item.label];
  }}
  style={{ cursor: "pointer" }}
>
              <div className="admin-stat-top">
                <div className={`admin-stat-icon ${item.color}`}>
                  <Icon size={22} />
                </div>
                <ArrowRight size={18} />
              </div>
              <p>{item.label}</p>
              <h2>{loading ? "..." : item.value}</h2>
              <span className="admin-stat-note">{item.note}</span>
            </article>
          );
        })}
      </section>

      <section className="admin-panel" style={{ marginTop: 25 }}>
        <div className="admin-panel-heading">
          <div>
            <span className="admin-eyebrow">YOUR RECRUITMENT ACTIVITY</span>
            <h2>Recent Job Postings</h2>
            <p style={{ color: "#8990a8", fontSize: 13 }}>
              Keep track of your latest job opportunities.
            </p>
          </div>
          <Link to="/recruiter/jobs" className="admin-view-all">
            Manage Jobs <ArrowRight size={16} />
          </Link>
        </div>

        {loading && <p style={{ padding: 25 }}>Loading recruitment data...</p>}

        {!loading && jobs.length === 0 && (
          <div style={{ textAlign: "center", padding: 35 }}>
            <Briefcase size={35} />
            <h3>No jobs posted yet</h3>
            <Link to="/recruiter/post-job">Post your first job</Link>
          </div>
        )}

        {!loading && jobs.slice(0, 6).map(job => {
          const applicantCount = applications.filter(
            a => a.job_title === job.job_title
          ).length;

          return (
            <div className="recruiter-job-card" key={job.job_id}>
              <div className="recruiter-company-icon">
                <Building2 size={23} />
              </div>
              <div className="recruiter-job-details">
                <h3>{job.job_title}</h3>
                <p>{job.company_name || "Company"}</p>
                <div className="recruiter-job-meta">
                  <span><MapPin size={14} /> {job.location || "Location not specified"}</span>
                  <span><Briefcase size={14} /> {job.job_type || "Job"}</span>
                  <span><Users size={14} /> {applicantCount} Applicants</span>
                </div>
              </div>
              <Link to="/recruiter/applications" className="recruiter-applicants-btn">
                View Applicants <ArrowRight size={15} />
              </Link>
            </div>
          );
        })}
      </section>

      <footer className="admin-footer">
        © 2026 NexHire. Connecting talent with opportunity.
      </footer>
    </DashboardLayout>
  );
}

export default Dashboard;
