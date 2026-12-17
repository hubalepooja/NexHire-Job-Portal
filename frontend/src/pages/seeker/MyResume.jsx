
import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  FileCheck,
  RefreshCw
} from "lucide-react";

export default function MyResume() {
  const [file, setFile] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resumeLoading, setResumeLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resumeError, setResumeError] = useState("");

  const loadResume = async () => {
    setResumeLoading(true);
    setResumeError("");

    try {
      const response = await api.get("/resumes/my-resume");
      setResume(response.data.data || null);
    } catch (err) {
      console.error(err);
      setResumeError(
        err.response?.data?.message || "Unable to load resume."
      );
    } finally {
      setResumeLoading(false);
    }
  };

  useEffect(() => {
    loadResume();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.post("/resumes/upload", formData);

      setMessage(response.data.message || "Resume uploaded successfully!");
      setFile(null);

      const input = document.getElementById("resumeFile");
      if (input) input.value = "";

      await loadResume();
    } catch (err) {
      setError(
        err.response?.data?.message || "Resume upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="Seeker">
      <div style={{ maxWidth: "1050px", margin: "0 auto" }}>

        <div className="page-header" style={{ marginBottom: "30px" }}>
          <div>
            <h1>My Resume</h1>
            <p>Upload and manage your professional resume.</p>
          </div>
        </div>

        {/* Upload Section */}
        <section
          className="content-card"
          style={{
            padding: "30px",
            marginBottom: "28px",
            borderRadius: "16px"
          }}
        >
          <div style={{ marginBottom: "25px" }}>
            <h2 style={{ marginBottom: "8px" }}>Upload Resume</h2>
            <p style={{ color: "#8990a8", margin: 0 }}>
              Keep your professional resume updated to improve your job opportunities.
            </p>
          </div>

          <form onSubmit={handleUpload}>
            <div
              style={{
                border: "2px dashed #c7ccef",
                borderRadius: "14px",
                padding: "45px 25px",
                textAlign: "center",
                background: "#fafaff"
              }}
            >
              <div
                style={{
                  width: "65px",
                  height: "65px",
                  borderRadius: "16px",
                  background: "#eeedff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 18px"
                }}
              >
                <Upload size={30} color="#6366f1" />
              </div>

              <h3 style={{ marginBottom: "8px" }}>
                Select your resume
              </h3>

              <p style={{ color: "#8990a8", marginBottom: "22px" }}>
                Choose a PDF file from your device (maximum 5 MB).
              </p>

              <input
                id="resumeFile"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  setFile(e.target.files[0] || null);
                  setError("");
                  setMessage("");
                }}
                style={{
                  display: "block",
                  maxWidth: "100%",
                  margin: "0 auto 20px"
                }}
              />

              {file && (
                <p style={{ color: "#4f46e5", marginBottom: "18px" }}>
                  <FileCheck size={17} style={{ verticalAlign: "middle" }} />
                  {" "}{file.name}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !file}
                className="primary-btn"
                style={{
                  padding: "12px 28px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "9px",
                  justifyContent: "center"
                }}
              >
                {loading ? (
                  <>
                    <RefreshCw size={17} className="nex-spinning" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={17} /> Upload Resume
                  </>
                )}
              </button>
            </div>
          </form>

          {message && (
            <p style={{ color: "green", marginTop: "20px" }}>
              <CheckCircle size={17} style={{ verticalAlign: "middle" }} />
              {" "}{message}
            </p>
          )}

          {error && (
            <p style={{ color: "#d34b55", marginTop: "20px" }}>
              <AlertCircle size={17} style={{ verticalAlign: "middle" }} />
              {" "}{error}
            </p>
          )}
        </section>

        {/* Current Resume Section */}
        <section
          className="content-card"
          style={{
            padding: "30px",
            borderRadius: "16px"
          }}
        >
          <div style={{
            marginBottom: "22px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap"
          }}>
            <div>
              <h2 style={{ marginBottom: "8px" }}>Current Resume</h2>
              <p style={{ color: "#8990a8", margin: 0 }}>
                Your currently uploaded professional document.
              </p>
            </div>

            <button
              type="button"
              className="nex-action-btn"
              onClick={loadResume}
              disabled={resumeLoading}
            >
              <RefreshCw
                size={16}
                className={resumeLoading ? "nex-spinning" : ""}
              />
              {resumeLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {resumeLoading ? (
            <p style={{ textAlign: "center", padding: "30px", color: "#8990a8" }}>
              Loading resume...
            </p>
          ) : resumeError ? (
            <div style={{ textAlign: "center", padding: "30px" }}>
              <p style={{ color: "#d34b55" }}>{resumeError}</p>
              <button
                type="button"
                className="nex-action-btn"
                onClick={loadResume}
              >
                <RefreshCw size={16} /> Try Again
              </button>
            </div>
          ) : resume ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "20px",
                padding: "22px",
                background: "#f8f9ff",
                border: "1px solid #e5e7f5",
                borderRadius: "12px"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div
                  style={{
                    width: "52px",
                    height: "52px",
                    background: "#eeedff",
                    borderRadius: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <FileText size={27} color="#6366f1" />
                </div>

                <div>
                  <strong>{resume.resume_title}</strong>
                  <p style={{ color: "#8990a8", margin: "6px 0 0" }}>
                    Uploaded: {new Date(resume.uploaded_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <a
                href={`https://nexhire-backend.vercel.app${resume.file_path}`}
                target="_blank"
                rel="noreferrer"
                className="primary-btn"
                style={{
                  textDecoration: "none",
                  padding: "10px 20px"
                }}
              >
                View Resume
              </a>
            </div>
          ) : (
            <div
              style={{
                padding: "35px 20px",
                textAlign: "center",
                background: "#f8f9ff",
                borderRadius: "12px"
              }}
            >
              <FileText size={35} color="#a5a9bb" />
              <p style={{ color: "#8990a8", marginTop: "12px" }}>
                No resume uploaded yet. Upload your resume above.
              </p>
            </div>
          )}
        </section>
      </div>

      <footer className="admin-footer">
        © 2026 NexHire. Connecting talent with opportunity.
      </footer>
    </DashboardLayout>
  );
}
