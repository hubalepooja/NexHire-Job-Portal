
import { useEffect, useState } from "react";
import {
  Pencil, Search, RefreshCw, BriefcaseBusiness,
  X, MapPin, Building2, IndianRupee, Briefcase,
  CheckCircle, TrendingUp, Plus
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  const emptyJob = {
    job_title: "",
    job_description: "",
    location: "",
    salary: "",
    job_type: "Full-time"
  };

  const [newJob, setNewJob] = useState(emptyJob);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get("/jobs");
      setJobs(res.data.data || []);
    } catch {
      alert("Unable to load jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const addJob = async (e) => {
    e.preventDefault();

    try {
      await api.post("/recruiter/jobs", newJob);
      alert("Job added successfully!");
      setNewJob(emptyJob);
      setShowAdd(false);
      fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to add job. Check the backend route.");
    }
  };

  const saveJob = async (e) => {
    e.preventDefault();

    try {
      await api.put(`/recruiter/jobs/${editing.job_id}`, editing);
      alert("Job updated!");
      setEditing(null);
      fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Update failed.");
    }
  };

  const deactivateJob = async (id) => {
    if (!window.confirm("Deactivate this job?")) return;

    try {
      await api.delete(`/recruiter/jobs/${id}`);
      alert("Job deactivated!");
      fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Deactivation failed.");
    }
  };

  const filtered = jobs.filter(job =>
    `${job.job_title || ""} ${job.company_name || ""}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const fieldStyle = {
    width: "100%",
    padding: "12px 14px",
    margin: "8px 0 18px",
    border: "1px solid #e0e4ef",
    borderRadius: "10px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "14px",
    background: "#fafbff"
  };

  const stats = [
    { title: "Total Active Jobs", value: jobs.length, icon: BriefcaseBusiness, color: "blue" },
    { title: "Matching Results", value: filtered.length, icon: Search, color: "purple" },
    { title: "Job Categories", value: new Set(jobs.map(j => j.job_type).filter(Boolean)).size, icon: TrendingUp, color: "pink" }
  ];

  const renderJobForm = (isEditing) => {
    const data = isEditing ? editing : newJob;
    const setData = isEditing ? setEditing : setNewJob;

    return (
      <form onSubmit={isEditing ? saveJob : addJob} style={{
        background: "white",
        padding: 28,
        borderRadius: 18,
        width: "100%",
        maxWidth: 520,
        maxHeight: "90vh",
        overflowY: "auto",
        boxShadow: "0 20px 60px #0003"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 22
        }}>
          <div>
            <span className="admin-eyebrow">JOB MANAGEMENT</span>
            <h2 style={{ margin: "5px 0" }}>
              {isEditing ? "Edit Job Details" : "Add New Job"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowAdd(false);
            }}
            style={{
              border: 0,
              background: "#f1f2f8",
              padding: 9,
              borderRadius: 9,
              cursor: "pointer"
            }}
          >
            <X size={19} />
          </button>
        </div>

        <label>Job Title</label>
        <input
          required
          style={fieldStyle}
          value={data.job_title}
          onChange={e => setData({ ...data, job_title: e.target.value })}
        />

        <label>Description</label>
        <textarea
          required
          rows="4"
          style={fieldStyle}
          value={data.job_description}
          onChange={e => setData({ ...data, job_description: e.target.value })}
        />

        <label>Location</label>
        <input
          required
          style={fieldStyle}
          value={data.location}
          onChange={e => setData({ ...data, location: e.target.value })}
        />

        <label>Salary</label>
        <input
          type="number"
          min="0"
          style={fieldStyle}
          value={data.salary}
          onChange={e => setData({ ...data, salary: e.target.value })}
        />

        <label>Job Type</label>
        <select
          style={fieldStyle}
          value={data.job_type}
          onChange={e => setData({ ...data, job_type: e.target.value })}
        >
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Internship</option>
          <option>Contract</option>
          <option>Remote</option>
        </select>

        <button type="submit" style={{
          width: "100%",
          padding: 14,
          border: 0,
          borderRadius: 10,
          color: "white",
          background: "linear-gradient(110deg,#6557df,#8877f5)",
          fontWeight: 700,
          cursor: "pointer"
        }}>
          {isEditing ? "Save Changes" : "Add Job"}
        </button>
      </form>
    );
  };

  return (
    <DashboardLayout role="Admin">
      <div className="admin-welcome">
        <div>
          <span className="admin-eyebrow">ADMINISTRATION</span>
          <h1>Manage Jobs</h1>
          <p>Monitor, update and manage all job listings on NexHire.</p>
        </div>
        <BriefcaseBusiness size={38} />
      </div>

      <div className="admin-stats-grid">
        {stats.map(item => {
          const Icon = item.icon;
          return (
            <div className="admin-stat-card" key={item.title}>
              <div className="admin-stat-top">
                <div className={`admin-stat-icon ${item.color}`}>
                  <Icon size={22} />
                </div>
              </div>
              <p>{item.title}</p>
              <h2>{loading ? "..." : item.value}</h2>
              <span className="admin-stat-note">NexHire job overview</span>
            </div>
          );
        })}
      </div>

      <div className="admin-panel" style={{ marginTop: 25 }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 15,
          flexWrap: "wrap",
          marginBottom: 22
        }}>
          <div>
            <span className="admin-eyebrow">JOB DIRECTORY</span>
            <h2 style={{ margin: "7px 0" }}>All Job Listings</h2>
            <p style={{ color: "#8990a8", margin: 0, fontSize: 13 }}>
              Search and manage platform job postings.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={fetchJobs} style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "11px 17px",
              border: 0,
              borderRadius: 9,
              background: "#eeeaff",
              color: "#6555d8",
              fontWeight: 600,
              cursor: "pointer"
            }}>
              <RefreshCw size={16} /> Refresh
            </button>

            <button onClick={() => setShowAdd(true)} style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "11px 17px",
              border: 0,
              borderRadius: 9,
              background: "linear-gradient(110deg,#6557df,#8877f5)",
              color: "white",
              fontWeight: 600,
              cursor: "pointer"
            }}>
              <Plus size={17} /> Add Job
            </button>
          </div>
        </div>

        <div style={{ position: "relative", marginBottom: 22 }}>
          <Search size={19} style={{
            position: "absolute",
            left: 15,
            top: 14,
            color: "#9299ad"
          }} />
          <input
            placeholder="Search by job title or company..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              ...fieldStyle,
              paddingLeft: 45,
              margin: 0,
              background: "#f8f9fd"
            }}
          />
        </div>

        {loading ? (
          <p style={{ textAlign: "center", padding: 35 }}>Loading jobs...</p>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 45, color: "#8990a8" }}>
            <BriefcaseBusiness size={40} />
            <h3>No jobs found</h3>
            <p>Try another search term.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 15 }}>
            {filtered.map(job => (
              <article key={job.job_id} style={{
                border: "1px solid #e9ebf3",
                borderRadius: 14,
                padding: 20,
                background: "white",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 18,
                flexWrap: "wrap",
                boxShadow: "0 3px 12px #1c245008"
              }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 12
                  }}>
                    <div className="admin-action-icon purple">
                      <BriefcaseBusiness size={21} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: "#252c50" }}>
                        {job.job_title}
                      </h3>
                      <span style={{ color: "#8b91a6", fontSize: 12 }}>
                        Job ID: #{job.job_id}
                      </span>
                    </div>
                  </div>

                  <div style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 16,
                    color: "#737b93",
                    fontSize: 13
                  }}>
                    <span><Building2 size={14} style={{ verticalAlign: "middle" }} /> {job.company_name || "Company not specified"}</span>
                    <span><MapPin size={14} style={{ verticalAlign: "middle" }} /> {job.location || "Location not specified"}</span>
                    <span><Briefcase size={14} style={{ verticalAlign: "middle" }} /> {job.job_type || "Not specified"}</span>
                    <span><IndianRupee size={14} style={{ verticalAlign: "middle" }} /> {job.salary || "Not specified"}</span>
                  </div>

                  <div style={{ marginTop: 13 }}>
                    <span style={{
                      background: "#e8f8ef",
                      color: "#16834c",
                      borderRadius: 20,
                      padding: "5px 11px",
                      fontSize: 11,
                      fontWeight: 700
                    }}>
                      <CheckCircle size={12} style={{ verticalAlign: "middle" }} /> ACTIVE
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 9 }}>
                  <button onClick={() => setEditing({
                    job_id: job.job_id,
                    job_title: job.job_title || "",
                    job_description: job.job_description || "",
                    location: job.location || "",
                    salary: job.salary || "",
                    job_type: job.job_type || "Full-time"
                  })} style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "10px 15px",
                    border: 0,
                    borderRadius: 9,
                    background: "#eeeaff",
                    color: "#6555d8",
                    cursor: "pointer",
                    fontWeight: 600
                  }}>
                    <Pencil size={15} /> Edit
                  </button>

                  <button onClick={() => deactivateJob(job.job_id)} style={{
                    padding: "10px 15px",
                    border: 0,
                    borderRadius: 9,
                    background: "#fff0f0",
                    color: "#d34b55",
                    cursor: "pointer",
                    fontWeight: 600
                  }}>
                    Deactivate
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {(editing || showAdd) && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 1000,
          background: "#151a35a8",
          display: "grid",
          placeItems: "center",
          padding: 15
        }}>
          {renderJobForm(Boolean(editing))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default ManageJobs;
