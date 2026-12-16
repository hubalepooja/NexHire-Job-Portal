
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ClipboardList,
  RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchApplications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/applications/1");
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

  const shortlisted = applications.filter(
    a => a.application_status?.toLowerCase() === "shortlisted"
  ).length;

  const selected = applications.filter(
    a => a.application_status?.toLowerCase() === "selected"
  ).length;

  const rejected = applications.filter(
    a => a.application_status?.toLowerCase() === "rejected"
  ).length;

  const getStatusClass = status => {
    const s = status?.toLowerCase();

    if (s === "applied") return "applied";
    if (s === "selected") return "selected";
    if (s === "shortlisted") return "shortlisted";
    if (s === "rejected") return "rejected";
    if (s === "under review") return "review";

    return "pending";
  };

  const filteredApplications = applications.filter(app => {
    if (filter === "All") return true;

    return (app.application_status || "Pending").toLowerCase() ===
      filter.toLowerCase();
  });

  const stats = [
    {
      label: "Total Applications",
      value: applications.length,
      icon: FileText,
      color: "blue"
    },
    {
      label: "Shortlisted",
      value: shortlisted,
      icon: Clock,
      color: "purple"
    },
    {
      label: "Selected",
      value: selected,
      icon: CheckCircle,
      color: "green"
    },
    {
      label: "Rejected",
      value: rejected,
      icon: XCircle,
      color: "red"
    }
  ];

  return (
    <DashboardLayout role="Seeker">
      <div className="nex-myapplications-page">

        <div className="nex-page-heading">
          <div>
            <span className="nex-eyebrow">CAREER TRACKER</span>
            <h1>My Applications</h1>
            <p>Track your applications and stay updated on your progress.</p>
          </div>
        </div>

        <section className="nex-myapplications-banner">
          <div>
            <span>
              <ClipboardList size={15} /> APPLICATION OVERVIEW
            </span>
            <h2>Your career journey, all in one place.</h2>
            <p>Keep track of every opportunity you've applied for.</p>
          </div>
          <BriefcaseBusiness size={65} />
        </section>

        <section className="nex-stats-grid nex-application-stats">
          {stats.map(item => {
            const Icon = item.icon;

            return (
              <div className="nex-stat-card" key={item.label}>
                <div className={`nex-stat-icon ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <h2>{loading ? "..." : item.value}</h2>
                  <p>{item.label}</p>
                </div>
              </div>
            );
          })}
        </section>

        <section className="nex-panel nex-application-history">
          <div className="nex-application-heading">
            <div>
              <h2>Application History</h2>
              <p>View and monitor your submitted applications.</p>
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap"
            }}>
              <button
                type="button"
                className="nex-action-btn"
                onClick={fetchApplications}
                disabled={loading}
              >
                <RefreshCw
                  size={16}
                  className={loading ? "nex-spinning" : ""}
                />
                {loading ? "Refreshing..." : "Refresh"}
              </button>

              <select
                className="nex-filter"
                value={filter}
                onChange={e => setFilter(e.target.value)}
              >
                <option value="All">All Applications</option>
                <option value="Pending">Pending</option>
                <option value="Applied">Applied</option>
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Selected">Selected</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="nex-application-empty">
              Loading your applications...
            </div>
          ) : error ? (
            <div className="nex-application-empty">
              <p>{error}</p>
              <button
                type="button"
                className="nex-action-btn"
                onClick={fetchApplications}
              >
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="nex-application-empty">
              <FileText size={40} />
              <h3>No applications found</h3>
              <p>
                {applications.length === 0
                  ? "You haven't applied for any jobs yet."
                  : "No applications match this status filter."}
              </p>
              <Link to="/seeker/jobs" className="nex-explore-jobs">
                Explore Jobs
              </Link>
            </div>
          ) : (
            <div className="nex-table-wrapper">
              <table className="nex-table nex-myapplications-table">
                <thead>
                  <tr>
                    <th>JOB DETAILS</th>
                    <th>COMPANY</th>
                    <th>APPLIED DATE</th>
                    <th>APPLICATION STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map(app => (
                    <tr key={app.application_id}>
                      <td>
                        <div className="nex-application-job">
                          <div className="nex-application-job-icon">
                            <BriefcaseBusiness size={18} />
                          </div>
                          <div>
                            <strong>{app.job_title}</strong>
                            <small>Application #{app.application_id}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="nex-application-company">
                          <Building2 size={15} />
                          {app.company_name || "Not specified"}
                        </span>
                      </td>

                      <td>
                        <span className="nex-application-date">
                          <CalendarDays size={15} />
                          {app.applied_at
                            ? new Date(app.applied_at).toLocaleDateString()
                            : "-"}
                        </span>
                      </td>

                      <td>
                        <span className={`nex-application-status ${getStatusClass(app.application_status)}`}>
                          {app.application_status || "Pending"}
                        </span>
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

export default MyApplications;
