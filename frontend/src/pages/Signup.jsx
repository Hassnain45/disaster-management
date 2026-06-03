import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", role: "victim" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");

  const getPasswordStrength = (pwd) => {
    if (pwd.length === 0) return "";
    if (pwd.length < 6) return "weak";
    if (pwd.length < 10 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd)) return "medium";
    return "strong";
  };

  const strengthColor = { weak: "#ef4444", medium: "#f59e0b", strong: "#22c55e" };
  const strengthLabel = { weak: "🔴 Weak", medium: "🟡 Medium", strong: "🟢 Strong" };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === "password") setPasswordStrength(getPasswordStrength(value));
  };

  const validate = () => {
    if (form.name.trim().length < 2) return "Name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Enter a valid email address.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) return setError(validationError);

    setLoading(true);
    try {
      const { confirmPassword, ...payload } = form;
      const res = await API.post("/api/auth/signup", payload);
      alert(res.data.message);
      navigate("/login");
    } catch (err) {
      setError(err?.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <div className="card glass" style={{ width: "100%", maxWidth: "420px" }}>

        <h2 style={{ marginBottom: "1.5rem" }}>🆕 Create Account</h2>

        {error && (
          <div className="badge high" style={{ display: "block", marginBottom: "1rem", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.9rem" }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Name */}
          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Full Name</label>
            <input
              className="input"
              type="text"
              name="name"
              placeholder="e.g. Ahmed Khan"
              value={form.name}
              onChange={handleChange}
              maxLength={60}
              required
            />
          </div>

          {/* Email */}
          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Email Address</label>
            <input
              className="input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: "0.4rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                className="input"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange}
                required
                style={{ paddingRight: "3rem" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: "1rem" }}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Password strength indicator */}
          {passwordStrength && (
            <p style={{ marginBottom: "1rem", fontSize: "0.8rem", color: strengthColor[passwordStrength] }}>
              Password strength: {strengthLabel[passwordStrength]}
            </p>
          )}

          {/* Confirm Password */}
          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Confirm Password</label>
            <input
              className="input"
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
            {form.confirmPassword && (
              <p style={{ fontSize: "0.8rem", marginTop: "4px", color: form.password === form.confirmPassword ? "#22c55e" : "#ef4444" }}>
                {form.password === form.confirmPassword ? "✅ Passwords match" : "❌ Passwords do not match"}
              </p>
            )}
          </div>

          {/* Role */}
          <div style={{ marginBottom: "1.5rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Role</label>
            <select
              className="input"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="victim">🆘 Victim</option>
              <option value="volunteer">🤝 Volunteer</option>
            </select>
          </div>

          <button
            className="btn primary action-submit"
            type="submit"
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading ? "Creating account..." : "✅ Sign Up"}
          </button>

        </form>

        <p className="muted" style={{ marginTop: "1.2rem", textAlign: "center", fontSize: "0.9rem" }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  );
}

export default Signup;