import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const PAKISTAN_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
  "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala",
  "Hyderabad", "Bahawalpur", "Sargodha", "Sukkur", "Larkana",
  "Sheikhupura", "Jhang", "Rahim Yar Khan", "Gujrat", "Kasur",
  "Mardan", "Mingora", "Nawabshah", "Mirpur Khas", "Abbottabad",
  "Muzaffarabad", "Gilgit", "Turbat", "Khuzdar", "Chaman",
];

const EMERGENCY_CATEGORIES = [
  { value: "food", label: "🍲 Food Supply" },
  { value: "medicine", label: "💊 Medical Assistance" },
  { value: "shelter", label: "⛺ Temporary Shelter" },
  { value: "rescue", label: "🛶 Evacuation / Rescue" },
  { value: "water", label: "🚰 Clean Drinking Water" },
  { value: "other", label: "📦 Other Essential Supplies" }
];

function VictimDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    title: "",
    location: "",
    severity: "low",
    category: "", // Added Feature
    affectedPeople: "1", // Added Feature
    description: "",
  });
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [dateTime, setDateTime] = useState(new Date());

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchMyDisasters = () => {
    setLoading(true);
    setError(null);
    API.get("/api/disasters/my")
      .then((res) => {
        setDisasters(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load your disasters. Please refresh.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMyDisasters();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (form.title.trim().length < 3) return "Title must be at least 3 characters.";
    if (!form.location) return "Please select a city.";
    if (!form.category) return "Please select an emergency category."; // Added Feature Validation
    if (parseInt(form.affectedPeople, 10) < 1) return "Number of affected people must be at least 1."; // Added Feature Validation
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const validationError = validate();
    if (validationError) return setFormError(validationError);

    setSubmitting(true);
    try {
      const res = await API.post("/api/disasters", form);
      setFormSuccess(res.data.message || "Disaster reported successfully.");
      setForm({ title: "", location: "", severity: "low", category: "", affectedPeople: "1", description: "" }); // Clean reset
      fetchMyDisasters();
    } catch (err) {
      setFormError(err?.response?.data?.message || "Failed to report disaster.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const severityCount = (level) => disasters.filter((d) => d.severity === level).length;
  const activeCount = disasters.filter((d) => d.status === "active").length;
  const resolvedCount = disasters.filter((d) => d.status === "resolved").length;

  return (
    <div className="container">

      {/* ── HEADER ── */}
      <div className="header">
        <div>
          <h2>🆘 Victim Dashboard</h2>
          {user && (
            <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>
              Welcome, <strong>{user.name}</strong> &nbsp;·&nbsp; {user.email}
            </p>
          )}
        </div>
        <button className="btn danger" onClick={handleLogout}>Logout</button>
      </div>

      {/* ── DATE / TIME BAR ── */}
      <div className="card glass" style={{ padding: "0.6rem 1rem", marginBottom: "1rem", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
        <span className="muted" style={{ fontSize: "0.85rem" }}>
          📅 {dateTime.toLocaleDateString("en-PK", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </span>
        <span className="muted" style={{ fontSize: "0.85rem" }}>
          🕐 {dateTime.toLocaleTimeString("en-PK")}
        </span>
      </div>

      {/* ── STATS ROW ── */}
      {!loading && disasters.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "0.75rem", marginBottom: "1.5rem" }}>
          {[
            { label: "Total Reports", value: disasters.length, icon: "📋" },
            { label: "Active", value: activeCount, icon: "🔴" },
            { label: "Resolved", value: resolvedCount, icon: "✅" },
            { label: "High Severity", value: severityCount("high"), icon: "⚠️" },
          ].map((stat) => (
            <div key={stat.label} className="card glass" style={{ textAlign: "center", padding: "0.75rem" }}>
              <div style={{ fontSize: "1.4rem" }}>{stat.icon}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{stat.value}</div>
              <div className="muted" style={{ fontSize: "0.75rem" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── REPORT FORM ── */}
      <div className="card glass">
        <h3>🚨 Report a Disaster</h3>

        {formError && (
          <div className="badge high" style={{ display: "block", marginBottom: "1rem", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.9rem" }}>
            ⚠️ {formError}
          </div>
        )}
        {formSuccess && (
          <div className="badge low" style={{ display: "block", marginBottom: "1rem", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.9rem" }}>
            ✅ {formSuccess}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Disaster Title</label>
            <input
              className="input"
              type="text"
              name="title"
              placeholder="e.g. Flash flood in riverside area"
              value={form.title}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          {/* ADDED FEATURE: EMERGENCY CATEGORY SELECTION */}
          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Required Assistance Category</label>
            <select className="input" name="category" value={form.category} onChange={handleChange} required>
              <option value="">🆘 Select what resource you need most</option>
              {EMERGENCY_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          {/* ADDED FEATURE: NUMBER OF AFFECTED PEOPLE */}
          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Estimated Number of Affected People</label>
            <input
              className="input"
              type="number"
              name="affectedPeople"
              min="1"
              max="100000"
              placeholder="e.g. 5"
              value={form.affectedPeople}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Location</label>
            <select className="input" name="location" value={form.location} onChange={handleChange} required>
              <option value="">📍 Select City</option>
              {PAKISTAN_CITIES.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Severity</label>
            <select className="input" name="severity" value={form.severity} onChange={handleChange}>
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label className="muted" style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>
              Description <span className="muted" style={{ fontSize: "0.78rem" }}>(optional)</span>
            </label>
            <textarea
              className="input"
              name="description"
              placeholder="Describe what happened, how many affected, what help is needed..."
              value={form.description}
              onChange={handleChange}
              rows={3}
              maxLength={500}
            />
            <span className="muted" style={{ fontSize: "0.75rem" }}>{form.description.length}/500</span>
          </div>

          <button className="btn primary action-submit" type="submit" disabled={submitting} style={{ width: "100%" }}>
            {submitting ? "Submitting..." : "🚨 Submit Report"}
          </button>

        </form>
      </div>

      {/* ── MY REPORTS ── */}
      <p className="section-title">My Reported Disasters</p>

      {loading && <p className="loading-text">Loading your reports...</p>}

      {error && (
        <div className="badge high" style={{ display: "block", marginBottom: "1rem", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.9rem" }}>
          ⚠️ {error}
        </div>
      )}

      {!loading && disasters.length === 0 && !error && (
        <p className="loading-text">You have not reported any disasters yet.</p>
      )}

      {disasters.map((d, i) => (
        <div className="card glass" key={d.id || i} style={{ animationDelay: `${i * 0.06}s` }}>

          <h3>{d.title}</h3>

          <div className="card-meta">
            <span className={`badge ${d.severity}`}>{d.severity}</span>
            <span className={`badge ${d.status}`}>{d.status}</span>
            {/* Added Meta Badge for Emergency Category */}
            {d.category && (
              <span className="badge active" style={{ background: "rgba(147, 51, 234, 0.15)", color: "#a855f7", border: "1px solid rgba(147, 51, 234, 0.3)" }}>
                📦 Need: {d.category}
              </span>
            )}
          </div>

          <p className="location-text">📍 {d.location}</p>
          
          {/* Added Readout for Affected Count */}
          {d.affectedPeople && (
            <p className="desc-text" style={{ fontWeight: 500, color: "var(--text-primary)" }}>
              👥 Affected Count: <strong style={{ color: "var(--accent-2)" }}>{d.affectedPeople}</strong> people
            </p>
          )}

          {d.description && <p className="desc-text">{d.description}</p>}

          <p className="muted" style={{ fontSize: "0.8rem" }}>
            🕒 Reported: {new Date(d.created_at).toLocaleString("en-PK", {
              weekday: "short", year: "numeric", month: "short",
              day: "numeric", hour: "2-digit", minute: "2-digit"
            })}
          </p>

        </div>
      ))}

    </div>
  );
}

export default VictimDashboard;