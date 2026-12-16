
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Users,
  CheckCircle,
  Clock,
  Search,
  Building2,
  UserCheck,
  RefreshCw
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function ManageApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchApplications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/recruiter/applications");
      setApplications(response.data.data || []);
    } catch (err) {
      console.error("Applications error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load applications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);

      await api.put(`/applications/${id}/status`, {
        application_status: status,
      });

      await fetchApplications();
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const shortlisted = applications.filter(
    a => a.application_status?.toLowerCase() === "shortlisted"
  ).length;

  const selected = applications.filter(
    a => a.application_status?.toLowerCase() === "selected"
  ).length;

  const getStatusClass = (status) => {
    const value = status?.toLowerCase();

    if (value === "selected") return "selected";
    if (value === "shortlisted") return "shortlisted";
    if (value === "rejected") return "rejected";
    if (value === "under review") return "review";

    return "pending";
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch =
      app.job_title?.toLowerCase().includes(search.toLowerCase()) ||
      app.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      String(app.seeker_id).includes(search);

    const matchesStatus =
      filter === "All" ||
      (app.application_status || "Pending").toLowerCase() === filter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout role="Recruiter">
      <div className="nex-applications-page">

        <div className="nex-page-heading">
          <div>
            <span className="nex-eyebrow">RECRUITER WORKSPACE</span>
            <h1>Manage Applications</h1>
            <p>Review candidates and manage their application progress.</p>
          </div>
        </div>

        <section className="nex-applications-banner">
          <div>
            <span><UserCheck size={15} /> CANDIDATE MANAGEMENT</span>
            <h2>Discover your next great teammate.</h2>
            <p>Review applications and move talented candidates forward.</p>
          </div>
          <Users size={65} />
        </section>

        <section className="nex-stats-grid nex-recruiter-three-stats">
          <div className="nex-stat-card">
            <div className="nex-stat-icon blue">
              <BriefcaseBusiness size={22} />
            </div>
            <div>
              <h2>{applications.length}</h2>
              <p>Total Applications</p>
            </div>
          </div>

          <div className="nex-stat-card">
            <div className="nex-stat-icon purple">
              <Clock size={22} />
            </div>
            <div>
              <h2>{shortlisted}</h2>
              <p>Shortlisted Candidates</p>
            </div>
          </div>

          <div className="nex-stat-card">
            <div className="nex-stat-icon green">
              <CheckCircle size={22} />
            </div>
            <div>
              <h2>{selected}</h2>
              <p>Selected Candidates</p>
            </div>
          </div>
        </section>

        <section className="nex-panel nex-applications-panel">
          <div className="nex-applications-heading">
            <div>
              <h2>Candidate Applications</h2>
              <p>Review and update candidate application statuses.</p>
            </div>

            <button
              className="nex-refresh-btn"
              onClick={fetchApplications}
              disabled={loading}
              type="button"
            >
              <RefreshCw
                size={16}
                className={loading ? "nex-spinning" : ""}
              />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="nex-toolbar">
            <div className="nex-search">
              <Search size={18} />
              <input
                placeholder="Search job, company or candidate ID..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              className="nex-filter"
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Applied">Applied</option>
              <option value="Under Review">Under Review</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <div className="nex-applications-empty">
              Loading applications...
            </div>
          ) : error ? (
            <div className="nex-applications-empty">
              <p>{error}</p>
              <button
                className="nex-refresh-btn"
                onClick={fetchApplications}
                type="button"
              >
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="nex-applications-empty">
              <Users size={38} />
              <h3>No applications found</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          ) : (
            <div className="nex-table-wrapper">
              <table className="nex-table nex-applications-table">
                <thead>
                  <tr>
                    <th>CANDIDATE</th>
                    <th>JOB TITLE</th>
                    <th>COMPANY</th>
                    <th>STATUS</th>
                    <th>UPDATE STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map(app => (
                    <tr key={app.application_id}>
                      <td>
                        <div className="nex-application-candidate">
                          <div className="nex-application-avatar">
                            <Users size={17} />
                          </div>
                          <strong>Candidate #{app.seeker_id}</strong>
                        </div>
                      </td>

                      <td>
                        <strong>{app.job_title}</strong>
                      </td>

                      <td>
                        <span className="nex-application-company">
                          <Building2 size={15} />
                          {app.company_name || "Not specified"}
                        </span>
                      </td>

                      <td>
                        <span className={`nex-application-status ${getStatusClass(app.application_status)}`}>
                          {app.application_status || "Pending"}
                        </span>
                      </td>

                      <td>
                        <select
                          className="nex-application-status-select"
                          value={app.application_status || "Pending"}
                          disabled={updatingId === app.application_id}
                          onChange={e =>
                            updateStatus(app.application_id, e.target.value)
                          }
                        >
                          <option>Pending</option>
                          <option>Applied</option>
                          <option>Under Review</option>
                          <option>Shortlisted</option>
                          <option>Selected</option>
                          <option>Rejected</option>
                        </select>

                        {updatingId === app.application_id && (
                          <small className="nex-application-updating">
                            Updating...
                          </small>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default ManageApplications;
