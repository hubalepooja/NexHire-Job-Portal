
import { useEffect, useState } from "react";
import { getJobs, applyForJob } from "../../services/jobService";
import {
  Search,
  Briefcase,
  MapPin,
  SlidersHorizontal,
  Building2,
  Wallet,
  Sparkles,
  RefreshCw
} from "lucide-react";
import DashboardLayout from "../../layouts/DashboardLayout";

function FindJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applyingJobId, setApplyingJobId] = useState(null);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getJobs();
      setJobs(response.data || []);
    } catch (err) {
      console.error("Error loading jobs:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.job_title?.toLowerCase().includes(search.toLowerCase()) ||
      job.company_name?.toLowerCase().includes(search.toLowerCase());

    const matchesLocation =
      job.location?.toLowerCase().includes(location.toLowerCase());

    const matchesType = !jobType || job.job_type === jobType;

    return matchesSearch && matchesLocation && matchesType;
  });

  const handleApply = async (jobId) => {
    try {
      setApplyingJobId(jobId);
      const response = await applyForJob(jobId, 1);
      alert(response.message || "Application submitted!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to apply. Please try again."
      );
    } finally {
      setApplyingJobId(null);
    }
  };

  return (
    <DashboardLayout role="Seeker">
      <div className="nex-findjobs-page">

        <div className="nex-page-heading">
          <div>
            <span className="nex-eyebrow">CAREER OPPORTUNITIES</span>
            <h1>Find Your Next Job</h1>
            <p>Explore opportunities and take the next step in your career.</p>
          </div>
        </div>

        <section className="nex-findjobs-banner">
          <div>
            <span>
              <Sparkles size={15} /> YOUR NEXT OPPORTUNITY STARTS HERE
            </span>
            <h2>Discover a career you'll love.</h2>
            <p>
              Search opportunities from companies looking for talent like you.
            </p>
          </div>
          <Briefcase size={65} />
        </section>

        <section className="nex-panel nex-findjobs-search">
          <div className="nex-findjobs-section-heading">
            <div>
              <h2>Search Opportunities</h2>
              <p>Use filters to find your perfect match.</p>
            </div>
            <SlidersHorizontal size={22} />
          </div>

          <div className="nex-findjobs-filters">
            <div className="nex-findjobs-input">
              <Search size={18} />
              <input
                placeholder="Job title or company..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="nex-findjobs-input">
              <MapPin size={18} />
              <input
                placeholder="Location..."
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </div>

            <select
              value={jobType}
              onChange={e => setJobType(e.target.value)}
            >
              <option value="">All Job Types</option>
              {[...new Set(jobs.map(job => job.job_type).filter(Boolean))].map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="nex-findjobs-results">
          <div className="nex-findjobs-results-heading">
            <div>
              <h2>Available Jobs</h2>
              <p>Explore the latest opportunities.</p>
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap"
            }}>
              <span>{filteredJobs.length} jobs found</span>

              <button
                type="button"
                className="nex-action-btn"
                onClick={fetchJobs}
                disabled={loading}
              >
                <RefreshCw
                  size={16}
                  className={loading ? "nex-spinning" : ""}
                />
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="nex-findjobs-empty">
              Loading jobs...
            </div>
          ) : error ? (
            <div className="nex-findjobs-empty">
              <p>{error}</p>
              <button
                type="button"
                className="nex-action-btn"
                onClick={fetchJobs}
              >
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="nex-findjobs-empty">
              <Search size={35} />
              <h3>No matching jobs found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          ) : (
            filteredJobs.map(job => (
              <article className="nex-findjob-card" key={job.job_id}>
                <div className="nex-findjob-top">
                  <div className="nex-findjob-company-icon">
                    <Building2 size={24} />
                  </div>

                  <div className="nex-findjob-title">
                    <h3>{job.job_title}</h3>
                    <p>{job.company_name || "Company not specified"}</p>
                  </div>

                  <span className="nex-findjob-type">
                    {job.job_type || "Job"}
                  </span>
                </div>

                <div className="nex-findjob-details">
                  <span>
                    <MapPin size={15} />
                    {job.location || "Location not specified"}
                  </span>

                  {job.salary && (
                    <span>
                      <Wallet size={15} /> ₹{job.salary}
                    </span>
                  )}
                </div>

                <div className="nex-findjob-bottom">
                  <span>Job ID: #{job.job_id}</span>
                  <button
                    type="button"
                    onClick={() => handleApply(job.job_id)}
                    disabled={applyingJobId === job.job_id}
                  >
                    {applyingJobId === job.job_id ? "Applying..." : "Apply Now"}
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default FindJobs;
