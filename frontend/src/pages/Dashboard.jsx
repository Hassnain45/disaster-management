import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const CITIES = [
  "Karachi","Lahore","Islamabad","Rawalpindi","Faisalabad",
  "Multan","Peshawar","Quetta","Sialkot","Gujranwala",
  "Hyderabad","Bahawalpur","Sargodha","Sukkur","Larkana"
];

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const role = user?.role || "user";

  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  const [form, setForm] = useState({
    title: "",
    location: "",
    severity: "low",
    description: ""
  });

  // Force system theme application instantly on state change
  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    document.body.className = theme;
  }, [darkMode]);

  // Fetch disasters
  const load = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/disasters");
      setDisasters(res.data);
    } catch {
      alert("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/api/disasters", form);
      setForm({ title: "", location: "", severity: "low", description: "" });
      load();
    } catch {
      alert("Failed to report disaster");
    }
  };

  const toggleStatus = async (id, status) => {
    const newStatus = status === "active" ? "resolved" : "active";
    await API.put(`/api/disasters/${id}/status`, { status: newStatus });
    load();
  };

  const remove = async (id) => {
    await API.delete(`/api/disasters/${id}`);
    load();
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="container">

      {/* ── HEADER ── */}
      <div className="header">
        <h2>⚡ Disaster Dashboard <span style={{ opacity: 0.6, fontWeight: 400, fontSize: "0.85rem" }}>({role})</span></h2>

        <div className="header-actions">
          <button
            type="button"
            className="btn theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            title="Toggle theme"
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>

          <button type="button" className="btn danger" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {/* ── REPORT FORM ── */}
      <div className="card glass">
        <h3>🚨 Report a Disaster</h3>

        <form onSubmit={submit}>
          <input
            className="input"
            name="title"
            placeholder="Disaster title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <select
            className="input"
            name="location"
            value={form.location}
            onChange={handleChange}
            required
          >
            <option value="">📍 Select City</option>
            {CITIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            className="input"
            name="severity"
            value={form.severity}
            onChange={handleChange}
          >
            <option value="low">🟢 Low Severity</option>
            <option value="medium">🟡 Medium Severity</option>
            <option value="high">🔴 High Severity</option>
          </select>

          <textarea
            className="input"
            name="description"
            placeholder="Describe the disaster..."
            value={form.description}
            onChange={handleChange}
          />

          <button className="btn primary action-submit" type="submit">
            Submit Report
          </button>
        </form>
      </div>

      {/* ── REPORTS LIST ── */}
      <p className="section-title">Active Reports</p>

      {loading && <p className="loading-text">Loading reports...</p>}

      {!loading && disasters.length === 0 && (
        <p className="loading-text">No disaster reports found.</p>
      )}

      {disasters.map((d, i) => (
        <div
          className="card glass"
          key={d.id || i}
          style={{ animationDelay: `${i * 0.06}s` }}
        >
          <h3>{d.title}</h3>

          <div className="card-meta">
            <span className={`badge ${d.severity}`}>{d.severity}</span>
            <span className={`badge ${d.status}`}>{d.status}</span>
          </div>

          <p className="location-text">📍 {d.location}</p>

          {d.description && (
            <p className="desc-text">{d.description}</p>
          )}

          <p className="muted">
            🕒 {d.created_at ? new Date(d.created_at).toLocaleString() : new Date().toLocaleString()}
          </p>

          {role === "admin" && (
            <div className="card-actions">
              <button
                type="button"
                className="btn primary"
                onClick={() => toggleStatus(d.id, d.status)}
              >
                {d.status === "active" ? "✅ Resolve" : "🔄 Re-activate"}
              </button>

              <button
                type="button"
                className="btn danger"
                onClick={() => remove(d.id)}
              >
                🗑 Delete
              </button>
            </div>
          )}
        </div>
      ))}

    </div>
  );
}