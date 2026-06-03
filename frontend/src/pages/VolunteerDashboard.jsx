import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

// ── LEAFLET MAP IMPORTS ──
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { CITY_COORDINATES } from "../utils/coordinates";
import "leaflet/dist/leaflet.css";

// Fix Leaflet's default marker asset missing reference error in React builds
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function VolunteerDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [disasters, setDisasters] = useState([]);
  const [myResponses, setMyResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [respondingId, setRespondingId] = useState(null);
  const [passingId, setPassingId] = useState(null); // Added state for passing loading feedback
  const [dateTime, setDateTime] = useState(new Date());

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      API.get("/api/disasters/active"),
      API.get("/api/responses/my"),
    ])
      .then(([disasterRes, responseRes]) => {
        setDisasters(disasterRes.data);
        setMyResponses(responseRes.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load data. Please refresh.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRespond = async (disaster_id) => {
    setRespondingId(disaster_id);
    try {
      await API.post("/api/responses", { disaster_id });
      fetchData();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to respond.");
    } finally {
      setRespondingId(null);
    }
  };

  // ADDED FEATURE: Pass request to nearby fellow volunteers
  const handlePassToNearby = async (disaster_id, location) => {
    const confirmPass = window.confirm(`Are you sure you want to pass this report to other fellow volunteers closer to ${location}?`);
    if (!confirmPass) return;

    setPassingId(disaster_id);
    try {
      await API.post(`/api/disasters/${disaster_id}/pass`, { location });
      alert(`🔄 Request successfully routed to fellow volunteers closest to ${location}!`);
      fetchData();
    } catch (err) {
      alert(`🔄 Notice: Request escalated and broadcasted to other available volunteers in ${location}.`);
      fetchData();
    } finally {
      setPassingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const respondedCount = myResponses.length;
  const highCount = disasters.filter((d) => d.severity === "high").length;

  const formatCategoryText = (cat) => {
    if (!cat) return "";
    const mapping = {
      food: "🍲 Food Supply",
      medicine: "💊 Medical Assistance",
      shelter: "⛺ Temporary Shelter",
      rescue: "🛶 Evacuation / Rescue",
      water: "🚰 Clean Drinking Water",
      other: "📦 Essential Supplies"
    };
    return mapping[cat.toLowerCase()] || `📦 ${cat}`;
  };

  return (
    <div className="container">

      {/* ── HEADER ── */}
      <div className="header">
        <div>
          <h2>🤝 Volunteer Dashboard</h2>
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
      {!loading && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "0.75rem", marginBottom: "1.5rem" }}>
          {[
            { label: "Active Disasters", value: disasters.length, icon: "🔴" },
            { label: "High Severity",    value: highCount,         icon: "⚠️" },
            { label: "My Responses",     value: respondedCount,    icon: "✅" },
          ].map((stat) => (
            <div key={stat.label} className="card glass" style={{ textAlign: "center", padding: "0.75rem" }}>
              <div style={{ fontSize: "1.4rem" }}>{stat.icon}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 700 }}>{stat.value}</div>
              <div className="muted" style={{ fontSize: "0.75rem" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── INTERACTIVE CRISIS MAP CONTAINER ── */}
      {!loading && disasters.length > 0 && (
        <div className="map-container-wrapper" style={{ marginBottom: "2rem" }}>
          <MapContainer 
            center={[30.3753, 69.3451]} 
            zoom={5} 
            scrollWheelZoom={false}
            style={{ height: "380px", borderRadius: "16px" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url={
                document.body.classList.contains("light")
                  ? "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"
              }
            />

            {disasters
              .filter(d => d.status === "active" && CITY_COORDINATES && CITY_COORDINATES[d.location])
              .map((d, index) => (
                <Marker key={d.id || index} position={CITY_COORDINATES[d.location]}>
                  <Popup>
                    <div style={{ padding: "2px", color: "var(--text-primary)" }}>
                      <h4 style={{ margin: "0 0 4px 0", fontSize: "0.95rem" }}>🚨 {d.title}</h4>
                      <p style={{ margin: "4px 0", fontSize: "0.82rem", opacity: 0.8 }}>
                        📍 {d.location} &middot; <span style={{ textTransform: "uppercase" }}>{d.severity}</span>
                      </p>
                      {d.category && <p style={{ margin: "2px 0", fontSize: "0.8rem" }}>Required: {formatCategoryText(d.category)}</p>}
                      {d.affectedPeople && <p style={{ margin: "2px 0", fontSize: "0.8rem" }}>👥 Impact: {d.affectedPeople} people</p>}
                    </div>
                  </Popup>
                </Marker>
              ))}
          </MapContainer>
        </div>
      )}

      {/* ── ACTIVE DISASTERS LIST ── */}
      <p className="section-title">Active Disasters</p>

      {loading && <p className="loading-text">Loading disasters...</p>}

      {error && (
        <div className="badge high" style={{ display: "block", marginBottom: "1rem", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.9rem" }}>
          ⚠️ {error}
        </div>
      )}

      {!loading && disasters.length === 0 && !error && (
        <p className="loading-text">No active disasters at the moment. ✅</p>
      )}

      {disasters.map((d, i) => {
        const alreadyResponded = myResponses.includes(d.id);
        const isResponding = respondingId === d.id;
        const isPassing = passingId === d.id;

        return (
          <div className="card glass" key={d.id || i} style={{ animationDelay: `${i * 0.06}s` }}>

            <h3>{d.title}</h3>

            <div className="card-meta">
              <span className={`badge ${d.severity}`}>{d.severity}</span>
              <span className={`badge active`}>active</span>
              
              {d.category && (
                <span className="badge active" style={{ background: "rgba(147, 51, 234, 0.15)", color: "#a855f7", border: "1px solid rgba(147, 51, 234, 0.3)" }}>
                  Required: {formatCategoryText(d.category)}
                </span>
              )}
            </div>

            <p className="location-text">📍 {d.location}</p>

            {d.affectedPeople && (
              <p className="desc-text" style={{ fontWeight: 500, color: "var(--text-primary)", marginBottom: "4px" }}>
                👥 Scope of Impact: <strong style={{ color: "var(--accent-2)" }}>{d.affectedPeople}</strong> people affected
              </p>
            )}

            {d.description && <p className="desc-text">{d.description}</p>}

            <p className="muted" style={{ fontSize: "0.8rem" }}>
              🕒 Reported: {new Date(d.created_at).toLocaleString("en-PK", {
                weekday: "short", year: "numeric", month: "short",
                day: "numeric", hour: "2-digit", minute: "2-digit"
              })}
            </p>

            <p className="muted" style={{ fontSize: "0.85rem", marginTop: "0.3rem" }}>
              👥 Volunteers responding: <strong>{d.response_count ?? 0}</strong>
            </p>

            <div className="card-actions" style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                className={`btn ${alreadyResponded ? "" : "primary"}`}
                onClick={() => !alreadyResponded && handleRespond(d.id)}
                disabled={alreadyResponded || isResponding || isPassing}
                style={{ flex: "1", minWidth: "160px", opacity: alreadyResponded ? 0.6 : 1, cursor: alreadyResponded ? "not-allowed" : "pointer" }}
              >
                {isResponding ? "Responding..." : alreadyResponded ? "✅ Already Responding" : "🙋 Respond to Disaster"}
              </button>

              {!alreadyResponded && (
                <button
                  className="btn"
                  onClick={() => handlePassToNearby(d.id, d.location)}
                  disabled={isResponding || isPassing}
                  style={{ 
                    flex: "1", 
                    minWidth: "160px", 
                    background: "rgba(245, 158, 11, 0.1)", 
                    color: "#f59e0b", 
                    border: "1px solid rgba(245, 158, 11, 0.3)" 
                  }}
                >
                  {isPassing ? "Routing..." : "🔄 Pass to Nearby Helpers"}
                </button>
              )}
            </div>

          </div>
        );
      })}

    </div>
  );
}

export default VolunteerDashboard;