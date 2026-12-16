
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness, User, Mail, Phone, LockKeyhole,
  Eye, EyeOff, Sparkles, UserPlus
} from "lucide-react";
import api from "../../services/api";

function Register() {
  const [role, setRole] = useState("seeker");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError(false);

    const form = new FormData(e.currentTarget);

    const data = {
      username: form.get("username"),
      first_name: form.get("first_name"),
      last_name: form.get("last_name"),
      email: form.get("email"),
      phone: form.get("phone"),
      password: form.get("password"),
      role,
      date_of_birth: form.get("date_of_birth"),
      gender: form.get("gender"),
      address: form.get("address")
    };

    try {
      const response = await api.post("/auth/register", data);
      setMessage(response.data.message);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(true);
      setMessage(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-left">
        <div className="register-brand">
          <BriefcaseBusiness size={27} />
          <span>NexHire</span>
        </div>

        <div className="register-hero">
          <span className="register-tag">
            <Sparkles size={15} /> JOIN THE NEXHIRE COMMUNITY
          </span>
          <h1>Your future.<br /><span>Your opportunities.</span></h1>
          <p>Create your account and connect with opportunities, talented professionals and leading companies.</p>
          <div className="register-benefits">
            <p>✓ Discover exciting career opportunities</p>
            <p>✓ Connect with leading companies</p>
            <p>✓ Take control of your career journey</p>
          </div>
        </div>

        <p className="register-copyright">© 2026 NexHire. All rights reserved.</p>
      </div>

      <div className="register-right">
        <div className="register-box">
          <div className="register-mobile-brand">
            <BriefcaseBusiness size={24} /> NexHire
          </div>

          <div className="register-heading">
            <span>GET STARTED TODAY</span>
            <h2>Create Your Account</h2>
            <p>Fill in your details to join NexHire.</p>
          </div>

          <form onSubmit={handleRegister}>
            <div className="register-form-grid">
              <div className="register-field full">
                <label>Username</label>
                <div className="register-input">
                  <User size={17} />
                  <input name="username" type="text" placeholder="Enter username" required />
                </div>
              </div>

              <div className="register-field">
                <label>First Name</label>
                <input name="first_name" type="text" placeholder="First name" required />
              </div>

              <div className="register-field">
                <label>Last Name</label>
                <input name="last_name" type="text" placeholder="Last name" required />
              </div>

              <div className="register-field full">
                <label>Email Address</label>
                <div className="register-input">
                  <Mail size={17} />
                  <input name="email" type="email" placeholder="Enter email address" required />
                </div>
              </div>

              <div className="register-field full">
                <label>Phone Number</label>
                <div className="register-input">
                  <Phone size={17} />
                  <input name="phone" type="tel" placeholder="Enter phone number" required />
                </div>
              </div>

              <div className="register-field full">
                <label>Password</label>
                <div className="register-input">
                  <LockKeyhole size={17} />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create password (minimum 6 characters)"
                    minLength={6}
                    required
                  />
                  <button type="button" className="register-eye" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="register-field full">
                <label>Account Type</label>
                <select value={role} onChange={e => setRole(e.target.value)} required>
                  <option value="seeker">Job Seeker</option>
                  <option value="recruiter">Recruiter</option>
                </select>
              </div>

              {role === "seeker" && (
                <>
                  <div className="register-field">
                    <label>Date of Birth</label>
                    <input name="date_of_birth" type="date" required />
                  </div>

                  <div className="register-field">
                    <label>Gender</label>
                    <select name="gender" required defaultValue="">
                      <option value="" disabled>Select gender</option>
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="register-field full">
                    <label>Address</label>
                    <textarea name="address" placeholder="Enter your address" rows="3" required />
                  </div>
                </>
              )}
            </div>

            {message && (
              <p style={{ color: error ? "#dc3545" : "#15965b", marginTop: 12 }}>
                {message}
              </p>
            )}

            <button type="submit" className="register-submit" disabled={loading}>
              <UserPlus size={18} /> {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="register-login">
            Already have an account?
            <Link to="/login"> Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
