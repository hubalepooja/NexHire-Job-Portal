
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness, MapPin, Wallet, Building2,
  Trash2, RefreshCw, Pencil, X, Search
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await api.get("/jobs");
      setJobs(response.data.data || []);
    } catch (error) {
      alert("Unable to load jobs.");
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
    setSaving(true);
    try {
      await api.put(`/recruiter/jobs/${editingJob.job_id}`, editingJob);
      alert("Job updated successfully!");
      setEditingJob(null);
      await fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update job.");
    } finally {
      setSaving(false);
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      await api.delete(`/recruiter/jobs/${id}`);
      setJobs(prev => prev.filter(job => job.job_id !== id));
      alert("Job deleted successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Unable to delete job.");
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.job_title?.toLowerCase().includes(search.toLowerCase()) ||
    job.company_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout role="Recruiter">
      <div className="nex-page-heading">
        <div>
          <span className="nex-role">JOB POSTING MANAGEMENT</span>
          <h1>Manage Jobs</h1>
          <p>View, update and manage your published opportunities.</p>
        </div>
        <button className="nex-action-btn" onClick={fetchJobs} disabled={loading}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <div className="nex-stats-grid">
        <div className="nex-stat-card">
          <BriefcaseBusiness size={25} />
          <span>Total Job Listings</span>
          <h2>{jobs.length}</h2>
        </div>
        <div className="nex-stat-card">
          <Search size={25} />
          <span>Matching Results</span>
          <h2>{filteredJobs.length}</h2>
        </div>
      </div>

      <div className="nex-panel">
        <div className="nex-panel-heading">
          <div>
            <h2>Your Job Listings</h2>
            <p>Keep your opportunities accurate and up to date.</p>
          </div>
        </div>

        <div className="nex-toolbar">
          <div className="nex-search">
            <Search size={18} />
            <input
              placeholder="Search job title or company..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p>Loading jobs...</p>
        ) : filteredJobs.length === 0 ? (
          <div className="nex-empty">
            <BriefcaseBusiness size={35} />
            <h3>No jobs found</h3>
            <p>Try another search or publish a new job.</p>
          </div>
        ) : (
          <div className="nex-job-list">
            {filteredJobs.map(job => (
              <article className="nex-job-card" key={job.job_id}>
                <div className="nex-job-info">
                  <div className="nex-job-icon">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <h3>{job.job_title}</h3>
                    <p>{job.company_name || "Company not specified"}</p>
                    <div className="nex-job-details">
                      <span><MapPin size={14} /> {job.location || "Location not specified"}</span>
                      <span><Wallet size={14} /> {job.salary ? `₹${job.salary}` : "Salary not specified"}</span>
                      <span><BriefcaseBusiness size={14} /> {job.job_type || "Not specified"}</span>
                    </div>
                  </div>
                </div>

                <div className="nex-job-actions">
                  <button className="nex-action-btn" onClick={() => handleEdit(job)}>
                    <Pencil size={15} /> Edit
                  </button>
                  <button className="nex-delete-btn" onClick={() => deleteJob(job.job_id)}>
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {editingJob && (
        <div className="nex-modal-overlay">
          <form className="nex-modal" onSubmit={handleSave}>
            <div className="nex-company-heading">
              <div>
                <span className="nex-role">UPDATE LISTING</span>
                <h2>Edit Job</h2>
              </div>
              <button type="button" className="nex-close-btn"
                onClick={() => setEditingJob(null)}>
                <X />
              </button>
            </div>

            <label>Job Title
              <input required value={editingJob.job_title}
                onChange={e => setEditingJob({...editingJob, job_title:e.target.value})} />
            </label>

            <label>Job Description
              <textarea required rows="4" value={editingJob.job_description}
                onChange={e => setEditingJob({...editingJob, job_description:e.target.value})} />
            </label>

            <label>Location
              <input required value={editingJob.location}
                onChange={e => setEditingJob({...editingJob, location:e.target.value})} />
            </label>

            <label>Salary
              <input type="number" min="0" value={editingJob.salary}
                onChange={e => setEditingJob({...editingJob, salary:e.target.value})} />
            </label>

            <label>Job Type
              <select value={editingJob.job_type}
                onChange={e => setEditingJob({...editingJob, job_type:e.target.value})}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
                <option>Contract</option>
                <option>Remote</option>
              </select>
            </label>

            <div className="nex-modal-actions">
              <button type="button" className="nex-action-btn"
                onClick={() => setEditingJob(null)}>Cancel</button>
              <button type="submit" className="nex-primary-btn" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
