import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchDisasters = () => {
    setLoading(true);
    API.get("/api/disasters/all")
      .then((res) => {
        setDisasters(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load disasters");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDisasters();
  }, []);

  const handleStatusUpdate = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "resolved" : "active";
    try {
      await API.put(`/api/disasters/${id}/status`, { status: newStatus });
      fetchDisasters();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this disaster?")) return;
    try {
      await API.delete(`/api/disasters/${id}`);
      fetchDisasters();
    } catch (err) {
      alert("Failed to delete disaster");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: "800px", margin: "2rem auto", fontFamily: "sans-serif", padding: "0 1rem" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <div>
          <h1 style={{ margin: 0 }}>Admin Dashboard</h1>
          {user && <p style={{ margin: 0, color: "gray" }}>Welcome, {user.name}</p>}
        </div>
        <button
          onClick={handleLogout}
          style={{ padding: "8px 16px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
        >
          Logout
        </button>
      </div>

      {/* Date Time Bar */}
      <div style={{ backgroundColor: "#f1f5f9", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "2rem", fontSize: "14px", color: "#334155" }}>
        📅 {dateTime.toLocaleDateString("en-PK", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        &nbsp;&nbsp;|&nbsp;&nbsp;
        🕐 {dateTime.toLocaleTimeString("en-PK")}
      </div>

      {/* All Disasters */}
      <h2>All Disasters</h2>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && disasters.length === 0 && (
        <p style={{ color: "gray" }}>No disasters reported yet.</p>
      )}

      {disasters.map((d) => (
        <div key={d.id} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "1rem", marginBottom: "1rem", backgroundColor: "white" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>{d.title}</h3>
            <span style={{
              padding: "4px 10px", borderRadius: "999px", fontSize: "12px",
              backgroundColor: d.severity === "high" ? "#fee2e2" : d.severity === "medium" ? "#fef9c3" : "#dcfce7",
              color: d.severity === "high" ? "#991b1b" : d.severity === "medium" ? "#854d0e" : "#166534",
            }}>
              {d.severity}
            </span>
          </div>

          <p style={{ margin: "8px 0 4px", color: "gray", fontSize: "14px" }}>📍 {d.location}</p>
          {d.description && <p style={{ margin: "4px 0", fontSize: "14px" }}>{d.description}</p>}
          <p style={{ margin: "6px 0 0", fontSize: "13px", color: "gray" }}>
            👤 Reported by: <strong>{d.reporter_name || "Unknown"}</strong>
          </p>
          <p style={{ margin: "8px 0 0", fontSize: "12px", color: "gray" }}>
            🕐 {new Date(d.created_at).toLocaleString("en-PK", { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
          <p style={{ margin: "6px 0 0", fontSize: "13px" }}>
            👥 Volunteers responding: <strong>{d.response_count}</strong>
          </p>
          <p style={{ margin: "6px 0 0", fontSize: "13px" }}>
            Status: <strong style={{ color: d.status === "active" ? "#16a34a" : "#6b7280" }}>{d.status}</strong>
          </p>

          <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
            <button
              onClick={() => handleStatusUpdate(d.id, d.status)}
              style={{
                padding: "6px 12px", cursor: "pointer",
                backgroundColor: d.status === "active" ? "#16a34a" : "#6b7280",
                color: "white", border: "none", borderRadius: "4px",
              }}
            >
              Mark as {d.status === "active" ? "Resolved" : "Active"}
            </button>

            <button
              onClick={() => handleDelete(d.id)}
              style={{ padding: "6px 12px", cursor: "pointer", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "4px" }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}

    </div>
  );
}

export default AdminDashboard;