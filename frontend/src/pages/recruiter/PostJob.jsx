
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  Wallet,
  FileText,
  Building2,
  Send,
  Tag,
  ArrowLeft
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

function PostJob() {
  const navigate = useNavigate();

  const initialForm = {
    job_title: "",
    company_id: "1",
    category_id: "1",
    job_description: "",
    location: "",
    job_type: "Full-time",
    salary_min: "",
    salary_max: "",
    experience_required: "",
  };

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      form.salary_min &&
      form.salary_max &&
      Number(form.salary_max) < Number(form.salary_min)
    ) {
      setError("Maximum salary cannot be lower than minimum salary.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/recruiter/jobs", form);
      alert(response.data.message || "Job posted successfully!");
      setForm(initialForm);
      navigate("/recruiter/jobs");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to post job. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="Recruiter">
      <div className="nex-postjob-page">

        <div className="nex-page-heading">
          <div>
            <span className="nex-eyebrow">RECRUITER WORKSPACE</span>
            <h1>Post a New Job</h1>
            <p>Create an opportunity and connect with talented candidates.</p>
          </div>
        </div>

        <section className="nex-postjob-banner">
          <div>
            <span>
              <Send size={15} /> FIND YOUR NEXT GREAT CANDIDATE
            </span>
            <h2>Build your team with NexHire.</h2>
            <p>Share your vacancy and attract the right talent.</p>
          </div>
          <BriefcaseBusiness size={65} />
        </section>

        <section className="nex-panel nex-postjob-panel">
          <div className="nex-postjob-heading">
            <div className="nex-postjob-icon">
              <FileText size={23} />
            </div>
            <div>
              <h2>Job Information</h2>
              <p>Enter the details of the position you want to publish.</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                padding: "12px 15px",
                marginBottom: "20px",
                borderRadius: "9px",
                background: "#fff1f2",
                color: "#be123c",
                fontSize: "13px",
                border: "1px solid #fecdd3"
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="nex-postjob-grid">

              <div className="nex-postjob-field full">
                <label htmlFor="job_title">Job Title *</label>
                <input
                  id="job_title"
                  name="job_title"
                  value={form.job_title}
                  onChange={handleChange}
                  placeholder="e.g. Frontend Developer"
                  required
                />
              </div>

              <div className="nex-postjob-field">
                <label htmlFor="company_id">Company ID *</label>
                <div className="nex-postjob-input-icon">
                  <Building2 size={17} />
                  <input
                    id="company_id"
                    type="number"
                    name="company_id"
                    value={form.company_id}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="nex-postjob-field">
                <label htmlFor="category_id">Category ID *</label>
                <div className="nex-postjob-input-icon">
                  <Tag size={17} />
                  <input
                    id="category_id"
                    type="number"
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="nex-postjob-field">
                <label htmlFor="location">Job Location *</label>
                <div className="nex-postjob-input-icon">
                  <MapPin size={17} />
                  <input
                    id="location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Mumbai"
                    required
                  />
                </div>
              </div>

              <div className="nex-postjob-field">
                <label htmlFor="job_type">Job Type *</label>
                <select
                  id="job_type"
                  name="job_type"
                  value={form.job_type}
                  onChange={handleChange}
                  required
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
              </div>

              <div className="nex-postjob-field">
                <label htmlFor="salary_min">Minimum Salary</label>
                <div className="nex-postjob-input-icon">
                  <Wallet size={17} />
                  <input
                    id="salary_min"
                    type="number"
                    name="salary_min"
                    value={form.salary_min}
                    onChange={handleChange}
                    placeholder="e.g. 30000"
                    min="0"
                  />
                </div>
              </div>

              <div className="nex-postjob-field">
                <label htmlFor="salary_max">Maximum Salary</label>
                <div className="nex-postjob-input-icon">
                  <Wallet size={17} />
                  <input
                    id="salary_max"
                    type="number"
                    name="salary_max"
                    value={form.salary_max}
                    onChange={handleChange}
                    placeholder="e.g. 60000"
                    min="0"
                  />
                </div>
              </div>

              <div className="nex-postjob-field full">
                <label htmlFor="experience_required">
                  Experience Required
                </label>
                <input
                  id="experience_required"
                  name="experience_required"
                  value={form.experience_required}
                  onChange={handleChange}
                  placeholder="e.g. 0-2 years"
                />
              </div>

              <div className="nex-postjob-field full">
                <label htmlFor="job_description">Job Description *</label>
                <textarea
                  id="job_description"
                  name="job_description"
                  value={form.job_description}
                  onChange={handleChange}
                  placeholder="Describe the responsibilities, requirements and skills needed..."
                  rows={6}
                  required
                />
              </div>

            </div>

            <div className="nex-postjob-actions">
              <button
                type="button"
                className="nex-postjob-cancel"
                onClick={() => navigate("/recruiter/dashboard")}
                disabled={loading}
              >
                <ArrowLeft size={16} />
                Cancel
              </button>

              <button
                type="submit"
                className="nex-postjob-submit"
                disabled={loading}
              >
                <Send size={17} />
                {loading ? "Publishing..." : "Publish Job"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default PostJob;
