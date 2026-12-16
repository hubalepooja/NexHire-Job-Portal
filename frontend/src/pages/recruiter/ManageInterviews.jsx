
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  PlusCircle,
  Video,
  RefreshCw,
  MessageSquare,
  UserCheck
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

export default function ManageInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    application_id: "",
    interview_date: "",
    interview_type: "Technical",
    interview_mode: "Online",
    meeting_link: ""
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [interviewRes, applicationRes] = await Promise.all([
        api.get("/recruiter/interviews"),
        api.get("/recruiter/applications")
      ]);

      setInterviews(interviewRes.data.interviews || []);
      setApplications(applicationRes.data.data || []);
    } catch (err) {
      console.error("Interview loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load interview data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSchedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await api.post("/recruiter/interviews", form);
      setMessage(response.data.message || "Interview scheduled successfully!");

      setForm({
        application_id: "",
        interview_date: "",
        interview_type: "Technical",
        interview_mode: "Online",
        meeting_link: ""
      });

      await loadData();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Could not schedule interview."
      );
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const currentInterview = interviews.find(
        item => item.interview_id === id
      );

      await api.put("/recruiter/interviews/" + id, {
        interview_status: status,
        feedback: currentInterview?.feedback || ""
      });

      setMessage("Interview status updated!");
      await loadData();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Could not update interview status."
      );
    }
  };

  const updateFeedback = async (item) => {
    const feedback = window.prompt(
      "Enter interview feedback:",
      item.feedback || ""
    );

    if (feedback === null) return;

    try {
      await api.put("/recruiter/interviews/" + item.interview_id, {
        interview_status: item.interview_status,
        feedback
      });

      setMessage("Feedback saved!");
      await loadData();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Could not save interview feedback."
      );
    }
  };

  const scheduled = interviews.filter(
    item => item.interview_status?.toLowerCase() === "scheduled"
  ).length;

  const completed = interviews.filter(
    item => item.interview_status?.toLowerCase() === "completed"
  ).length;

  const getStatusClass = status => {
    const value = status?.toLowerCase();

    if (value === "completed") return "completed";
    if (value === "cancelled") return "cancelled";
    if (value === "rescheduled") return "rescheduled";

    return "scheduled";
  };

  return (
    <DashboardLayout role="Recruiter">
      <div className="nex-interviews-page">

        <div className="nex-page-heading">
          <div>
            <span className="nex-eyebrow">RECRUITER WORKSPACE</span>
            <h1>Interview Management</h1>
            <p>Schedule interviews and track candidate progress.</p>
          </div>
        </div>

        <section className="nex-interview-banner">
          <div>
            <span>
              <UserCheck size={15} /> TALENT SELECTION
            </span>
            <h2>Meet your future teammates.</h2>
            <p>
              Organize interviews and make confident hiring decisions.
            </p>
          </div>
          <CalendarDays size={65} />
        </section>

        <section className="nex-stats-grid nex-recruiter-three-stats">
          <div className="nex-stat-card">
            <div className="nex-stat-icon blue">
              <CalendarDays size={22} />
            </div>
            <div>
              <h2>{interviews.length}</h2>
              <p>Total Interviews</p>
            </div>
          </div>

          <div className="nex-stat-card">
            <div className="nex-stat-icon purple">
              <Clock size={22} />
            </div>
            <div>
              <h2>{scheduled}</h2>
              <p>Scheduled</p>
            </div>
          </div>

          <div className="nex-stat-card">
            <div className="nex-stat-icon green">
              <CheckCircle size={22} />
            </div>
            <div>
              <h2>{completed}</h2>
              <p>Completed</p>
            </div>
          </div>
        </section>

        {message && (
          <div className="nex-interview-message">
            {message}
          </div>
        )}

        <section className="nex-panel nex-interview-form-panel">
          <div className="nex-interview-heading">
            <div className="nex-interview-heading-icon">
              <PlusCircle size={22} />
            </div>
            <div>
              <h2>Schedule New Interview</h2>
              <p>
                Enter the details to arrange a candidate interview.
              </p>
            </div>
          </div>

          <form onSubmit={handleSchedule}>
            <div className="nex-interview-grid">

              <div className="nex-interview-field full">
                <label>Candidate Application *</label>
                <select
                  value={form.application_id}
                  onChange={e =>
                    setForm({
                      ...form,
                      application_id: e.target.value
                    })
                  }
                  required
                >
                  <option value="">Select an application</option>

                  {applications.map(app => (
                    <option
                      key={app.application_id}
                      value={app.application_id}
                    >
                      {app.job_title} — Application #{app.application_id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="nex-interview-field">
                <label>Interview Date & Time *</label>
                <input
                  type="datetime-local"
                  value={form.interview_date}
                  onChange={e =>
                    setForm({
                      ...form,
                      interview_date: e.target.value
                    })
                  }
                  min={new Date().toISOString().slice(0, 16)}
                  required
                />
              </div>

              <div className="nex-interview-field">
                <label>Interview Type</label>
                <select
                  value={form.interview_type}
                  onChange={e =>
                    setForm({
                      ...form,
                      interview_type: e.target.value
                    })
                  }
                >
                  <option>Technical</option>
                  <option>HR</option>
                  <option>Managerial</option>
                  <option>Final</option>
                </select>
              </div>

              <div className="nex-interview-field">
                <label>Interview Mode</label>
                <select
                  value={form.interview_mode}
                  onChange={e =>
                    setForm({
                      ...form,
                      interview_mode: e.target.value
                    })
                  }
                >
                  <option>Online</option>
                  <option>Offline</option>
                </select>
              </div>

              <div className="nex-interview-field">
                <label>Meeting Link</label>
                <input
                  type="url"
                  placeholder="https://meet.google.com/..."
                  value={form.meeting_link}
                  onChange={e =>
                    setForm({
                      ...form,
                      meeting_link: e.target.value
                    })
                  }
                />
              </div>

            </div>

            <div className="nex-interview-form-actions">
              <button
                type="submit"
                disabled={saving || applications.length === 0}
              >
                <CalendarDays size={17} />
                {saving ? "Scheduling..." : "Schedule Interview"}
              </button>
            </div>
          </form>
        </section>

        <section className="nex-panel nex-interview-list-panel">
          <div className="nex-interview-list-heading">
            <div className="nex-interview-heading">
              <div className="nex-interview-heading-icon">
                <Video size={22} />
              </div>
              <div>
                <h2>Scheduled Interviews</h2>
                <p>
                  View and update your candidate interviews.
                </p>
              </div>
            </div>

            <button
              className="nex-interview-refresh"
              type="button"
              onClick={loadData}
              disabled={loading}
            >
              <RefreshCw size={15} />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="nex-interview-empty">
              Loading interviews...
            </div>
          ) : error ? (
            <div className="nex-interview-empty">
              <p>{error}</p>
              <button
                className="nex-interview-refresh"
                type="button"
                onClick={loadData}
              >
                <RefreshCw size={15} /> Try Again
              </button>
            </div>
          ) : interviews.length === 0 ? (
            <div className="nex-interview-empty">
              <CalendarDays size={38} />
              <h3>No interviews scheduled</h3>
              <p>
                Schedule your first candidate interview above.
              </p>
            </div>
          ) : (
            <div className="nex-table-wrapper">
              <table className="nex-table nex-interview-table">
                <thead>
                  <tr>
                    <th>JOB</th>
                    <th>DATE & TIME</th>
                    <th>TYPE</th>
                    <th>MODE</th>
                    <th>MEETING</th>
                    <th>STATUS</th>
                    <th>FEEDBACK</th>
                  </tr>
                </thead>

                <tbody>
                  {interviews.map(item => (
                    <tr key={item.interview_id}>
                      <td>
                        <strong>
                          {item.job_title ||
                            "Application #" + item.application_id}
                        </strong>
                      </td>

                      <td>
                        {item.interview_date
                          ? new Date(item.interview_date).toLocaleString()
                          : "—"}
                      </td>

                      <td>{item.interview_type}</td>
                      <td>{item.interview_mode}</td>

                      <td>
                        {item.meeting_link ? (
                          <a
                            className="nex-interview-join"
                            href={item.meeting_link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Video size={15} /> Join
                          </a>
                        ) : "—"}
                      </td>

                      <td>
                        <span
                          className={`nex-interview-status ${getStatusClass(item.interview_status)}`}
                        >
                          {item.interview_status || "Scheduled"}
                        </span>

                        <select
                          className="nex-interview-status-select"
                          value={item.interview_status || "Scheduled"}
                          onChange={e =>
                            updateStatus(item.interview_id, e.target.value)
                          }
                        >
                          <option>Scheduled</option>
                          <option>Completed</option>
                          <option>Cancelled</option>
                          <option>Rescheduled</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="nex-interview-feedback"
                          type="button"
                          onClick={() => updateFeedback(item)}
                        >
                          <MessageSquare size={14} />
                          {item.feedback ? "Edit" : "Add"}
                        </button>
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
