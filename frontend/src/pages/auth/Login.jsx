
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness, Mail, LockKeyhole, Eye, EyeOff,
  ArrowRight, Users, Building2, Sparkles
} from "lucide-react";
import api from "../../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
        role
      });

      const { token, user } = response.data;

      localStorage.setItem("nexhireToken", token);
      localStorage.setItem("nexhireUser", JSON.stringify(user));

      if (user.role === "seeker") {
        navigate("/seeker/dashboard");
      } else if (user.role === "recruiter") {
        navigate("/recruiter/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        setMessage("Unknown account role.");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="login-brand-icon">
            <BriefcaseBusiness size={25} />
          </div>
          <span>NexHire</span>
        </div>

        <div className="login-hero">
          <span className="login-tag">
            <Sparkles size={15} /> YOUR CAREER JOURNEY STARTS HERE
          </span>
          <h1>Discover opportunities.<br /><span>Build your future.</span></h1>
          <p>Connect with leading companies, discover exciting opportunities and take the next step in your career with NexHire.</p>

          <div className="login-features">
            <div><Users size={21} /><span>For Job Seekers</span></div>
            <div><Building2 size={21} /><span>For Recruiters</span></div>
          </div>
        </div>

        <p className="login-left-footer">© 2026 NexHire. All rights reserved.</p>
      </div>

      <div className="login-right">
        <div className="login-box">
          <div className="login-mobile-brand">
            <BriefcaseBusiness size={24} />
            <span>NexHire</span>
          </div>

          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h2>Sign in to NexHire</h2>
            <p>Enter your details to access your account.</p>
          </div>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <div className="login-input">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <label>Password</label>
            <div className="login-input">
              <LockKeyhole size={19} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <label>Select Your Role</label>
            <select className="login-role" value={role} onChange={e => setRole(e.target.value)} required>
              <option value="">Choose your account type</option>
              <option value="seeker">Job Seeker</option>
              <option value="recruiter">Recruiter</option>
              <option value="admin">Admin</option>
            </select>

            {message && (
              <p style={{ color: "#dc3545", fontSize: 13, marginTop: 12 }}>
                {message}
              </p>
            )}

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"} <ArrowRight size={19} />
            </button>
          </form>

          <div className="login-register">
            Don't have an account?
            <Link to="/register"> Create an account</Link>
          </div>

          <div className="login-security">
            <LockKeyhole size={14} />
            Your career journey, all in one place.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
