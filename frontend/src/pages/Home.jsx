import { useNavigate } from "react-router-dom";

const FEATURES = [
  {
    icon: "ti-alert-triangle",
    title: "Real-time Reporting",
    desc: "Report disasters instantly with location, severity, and full details.",
    color: "var(--color-background-warning)",
    textColor: "var(--color-text-warning)",
  },
  {
    icon: "ti-users",
    title: "Volunteer Coordination",
    desc: "Volunteers can browse active disasters and respond to those that need help.",
    color: "var(--color-background-info)",
    textColor: "var(--color-text-info)",
  },
  {
    icon: "ti-shield-check",
    title: "Admin Oversight",
    desc: "Admins can monitor all reports, resolve incidents, and manage the system.",
    color: "var(--color-background-success)",
    textColor: "var(--color-text-success)",
  },
];

const ROLES = [
  {
    icon: "🆘",
    label: "I'm a Victim",
    desc: "Report a disaster in your area and track your submissions.",
    path: "/victim",
    btn: "btn primary",
  },
  {
    icon: "🤝",
    label: "I'm a Volunteer",
    desc: "See active disasters near you and offer your help.",
    path: "/volunteer",
    btn: "btn primary",
  },
  {
    icon: "🛡️",
    label: "Admin Panel",
    desc: "Manage all disaster reports and oversee the platform.",
    path: "/admin",
    btn: "btn",
  },
];

function Home() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleQuickAccess = () => {
    if (!user) return navigate("/login");
    const role = user.role;
    if (role === "admin") navigate("/admin");
    else if (role === "volunteer") navigate("/volunteer");
    else navigate("/victim");
  };

  return (
    <div className="container">

      {/* ── HERO ── */}
      <div className="card glass" style={{ textAlign: "center", padding: "3rem 2rem", marginBottom: "1.5rem" }}>
        <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>⚡</div>
        <h1 style={{ margin: "0 0 0.75rem", fontSize: "2rem" }}>
          Disaster Management System
        </h1>
        <p className="muted" style={{ maxWidth: "520px", margin: "0 auto 2rem", lineHeight: 1.7, fontSize: "1rem" }}>
          A unified platform for victims to report emergencies, volunteers to respond, and admins to coordinate relief efforts across Pakistan.
        </p>

        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          {user ? (
            <button className="btn primary" onClick={handleQuickAccess}>
              Go to My Dashboard →
            </button>
          ) : (
            <>
              <button className="btn primary" onClick={() => navigate("/signup")}>
                🆕 Get Started
              </button>
              <button className="btn" onClick={() => navigate("/login")}>
                🔐 Login
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── FEATURES ── */}
      <p className="section-title">What this platform does</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginBottom: "1.5rem" }}>
        {FEATURES.map((f) => (
          <div key={f.title} className="card glass" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "8px",
              background: f.color, display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <i className={`ti ${f.icon}`} style={{ fontSize: "18px", color: f.textColor }} aria-hidden="true" />
            </div>
            <p style={{ margin: 0, fontWeight: 500, fontSize: "0.95rem" }}>{f.title}</p>
            <p className="muted" style={{ margin: 0, fontSize: "0.83rem", lineHeight: 1.5 }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* ── ROLE SHORTCUTS ── */}
      <p className="section-title">Quick Access</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginBottom: "1.5rem" }}>
        {ROLES.map((r) => (
          <div key={r.label} className="card glass" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div style={{ fontSize: "2rem" }}>{r.icon}</div>
            <p style={{ margin: 0, fontWeight: 500, fontSize: "0.95rem" }}>{r.label}</p>
            <p className="muted" style={{ margin: 0, fontSize: "0.83rem", lineHeight: 1.5, flexGrow: 1 }}>{r.desc}</p>
            <button
              className={r.btn}
              onClick={() => user ? navigate(r.path) : navigate("/login")}
              style={{ width: "100%" }}
            >
              Enter →
            </button>
          </div>
        ))}
      </div>

      {/* ── FOOTER NOTE ── */}
      <div style={{ textAlign: "center", paddingBottom: "2rem" }}>
        <p className="muted" style={{ fontSize: "0.8rem" }}>
          🇵🇰 Built for Pakistan &nbsp;·&nbsp; Covering {" "}
          <strong>30+ cities</strong> nationwide
        </p>
      </div>

    </div>
  );
}

export default Home;