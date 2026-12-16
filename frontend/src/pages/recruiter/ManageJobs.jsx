
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  MapPin,
  Wallet,
  Building2,
  Trash2,
  RefreshCw,
  Pencil,
  X,
  Search,
  PlusCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchJobs = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/jobs");
      setJobs(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleEdit = (job) => {
    setEditingJob({
      job_id: job.job_id,
      job_title: job.job_title || "",
      job_description: job.job_description || "",
      location: job.location || "",
      salary: job.salary || "",
      job_type: job.job_type || "Full-time"
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!editingJob) return;

    setSaving(true);

    try {
      await api.put(
        `/recruiter/jobs/${editingJob.job_id}`,
        editingJob
      );

      alert("Job updated successfully!");
      setEditingJob(null);
      await fetchJobs();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update job.");
    } finally {
      setSaving(false);
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    setDeletingId(id);

    try {
      await api.delete(`/recruiter/jobs/${id}`);

      setJobs(prev =>
        prev.filter(job => job.job_id !== id)
      );

      alert("Job deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete job.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.job_title?.toLowerCase().includes(search.toLowerCase()) ||
    job.company_name?.toLowerCase().includes(search.toLowerCase()) ||
    job.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout role="Recruiter">
      <div className="nex-manage-jobs-page">

        {/* PAGE HEADER */}
        <div className="nex-page-heading">
          <div>
            <span className="nex-eyebrow">
              RECRUITER WORKSPACE
            </span>
            <h1>Manage Jobs</h1>
            <p>
              View, update and manage your published opportunities.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              className="nex-action-btn"
              onClick={fetchJobs}
              disabled={loading}
            >
              <RefreshCw size={17} />
              {loading ? "Refreshing..." : "Refresh"}
            </button>

            <Link
              to="/recruiter/post-job"
              className="nex-primary-btn"
              style={{ textDecoration: "none" }}
            >
              <PlusCircle size={17} /> Post a Job
            </Link>
          </div>
        </div>

        {/* FULL-WIDTH HERO BANNER */}
        <section className="nex-postjob-banner">
          <div>
            <span>
              <BriefcaseBusiness size={15} />
              RECRUITMENT WORKSPACE
            </span>
            <h2>Manage your opportunities with confidence.</h2>
            <p>
              Keep your job listings organized, updated and ready
              to attract the right candidates.
            </p>
          </div>
          <BriefcaseBusiness size={65} />
        </section>

        {/* TWO STAT CARDS */}
        <section className="nex-stats-grid nex-manage-jobs-stats">

          <div className="nex-stat-card">
            <div className="nex-stat-icon purple">
              <BriefcaseBusiness size={22} />
            </div>
            <div>
              <h2>{loading ? "..." : jobs.length}</h2>
              <p>Total Job Listings</p>
            </div>
          </div>

          <div className="nex-stat-card">
            <div className="nex-stat-icon blue">
              <Search size={22} />
            </div>
            <div>
              <h2>{filteredJobs.length}</h2>
              <p>Matching Results</p>
            </div>
          </div>

        </section>

        {/* JOB LISTINGS */}
        <section className="nex-panel">
          <div className="nex-panel-heading">
            <div>
              <h2>Your Job Listings</h2>
              <p>
                Keep your opportunities accurate and up to date.
              </p>
            </div>
          </div>

          <div className="nex-toolbar">
            <div className="nex-search">
              <Search size={18} />
              <input
                placeholder="Search by job title, company or location..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  style={{
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    color: "#8589a2"
                  }}
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="nex-empty">
              <p style={{ color: "#be123c" }}>{error}</p>
              <button
                className="nex-action-btn"
                onClick={fetchJobs}
              >
                Try Again
              </button>
            </div>
          )}

          {loading ? (
            <div className="nex-empty">
              <RefreshCw size={30} />
              <p>Loading your job listings...</p>
            </div>
          ) : !error && filteredJobs.length === 0 ? (
            <div className="nex-empty">
              <BriefcaseBusiness size={40} />
              <h3>
                {jobs.length === 0
                  ? "No jobs posted yet"
                  : "No jobs found"}
              </h3>
              <p>
                {jobs.length === 0
                  ? "Create your first job opportunity to attract candidates."
                  : "Try another search term."}
              </p>

              {jobs.length === 0 && (
                <Link
                  to="/recruiter/post-job"
                  className="nex-primary-btn"
                  style={{ textDecoration: "none" }}
                >
                  <PlusCircle size={17} />
                  Post Your First Job
                </Link>
              )}
            </div>
          ) : !error && (
            <div className="nex-job-list">
              {filteredJobs.map(job => (
                <article
                  className="nex-job-card"
                  key={job.job_id}
                >
                  <div className="nex-job-info">
                    <div className="nex-job-icon">
                      <Building2 size={24} />
                    </div>

                    <div className="nex-job-text">
                      <h3>{job.job_title}</h3>

                      <p>
                        {job.company_name || "Company not specified"}
                      </p>

                      <div className="nex-job-details">
                        <span>
                          <MapPin size={14} />
                          {job.location || "Location not specified"}
                        </span>

                        <span>
                          <Wallet size={14} />
                          {job.salary
                            ? `₹${job.salary}`
                            : "Salary not specified"}
                        </span>

                        <span>
                          <BriefcaseBusiness size={14} />
                          {job.job_type || "Not specified"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="nex-job-actions">
                    <button
                      className="nex-action-btn"
                      onClick={() => handleEdit(job)}
                    >
                      <Pencil size={15} /> Edit
                    </button>

                    <button
                      className="nex-delete-btn"
                      onClick={() => deleteJob(job.job_id)}
                      disabled={deletingId === job.job_id}
                    >
                      <Trash2 size={15} />
                      {deletingId === job.job_id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* EDIT JOB MODAL */}
        {editingJob && (
          <div className="nex-modal-overlay">
            <form
              className="nex-modal"
              onSubmit={handleSave}
            >
              <div className="nex-company-heading">
                <div>
                  <span className="nex-eyebrow">
                    UPDATE LISTING
                  </span>
                  <h2>Edit Job</h2>
                  <p>
                    Update the details of your job opportunity.
                  </p>
                </div>

                <button
                  type="button"
                  className="nex-close-btn"
                  onClick={() => setEditingJob(null)}
                  disabled={saving}
                  aria-label="Close edit form"
                >
                  <X size={20} />
                </button>
              </div>

              <label>
                Job Title *
                <input
                  required
                  value={editingJob.job_title}
                  onChange={e =>
                    setEditingJob({
                      ...editingJob,
                      job_title: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Job Description *
                <textarea
                  required
                  rows={5}
                  value={editingJob.job_description}
                  onChange={e =>
                    setEditingJob({
                      ...editingJob,
                      job_description: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Location *
                <input
                  required
                  value={editingJob.location}
                  onChange={e =>
                    setEditingJob({
                      ...editingJob,
                      location: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Salary
                <input
                  type="number"
                  min="0"
                  value={editingJob.salary}
                  onChange={e =>
                    setEditingJob({
                      ...editingJob,
                      salary: e.target.value
                    })
                  }
                />
              </label>

              <label>
                Job Type
                <select
                  value={editingJob.job_type}
                  onChange={e =>
                    setEditingJob({
                      ...editingJob,
                      job_type: e.target.value
                    })
                  }
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
              </label>

              <div className="nex-modal-actions">
                <button
                  type="button"
                  className="nex-action-btn"
                  onClick={() => setEditingJob(null)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="nex-primary-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
