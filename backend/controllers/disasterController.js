const db = require("../config/db");

// CREATE DISASTER (victim only)
exports.createDisaster = (req, res) => {
  const { title, location, severity, description } = req.body;
  const reported_by = req.user.id;

  if (!title || !location || !severity) {
    return res.status(400).json({ message: "Required fields missing" });
  }

  const sql = "INSERT INTO disasters (title, location, severity, description, reported_by) VALUES (?, ?, ?, ?, ?)";

  db.query(sql, [title, location, severity, description, reported_by], (err, data) => {
    if (err) return res.status(500).json(err);

    res.status(201).json({ message: "Disaster reported successfully" });
  });
};

// GET OWN DISASTERS (victim only)
exports.getMyDisasters = (req, res) => {
  const reported_by = req.user.id;

  const sql = "SELECT * FROM disasters WHERE reported_by = ? ORDER BY created_at DESC";

  db.query(sql, [reported_by], (err, data) => {
    if (err) return res.status(500).json(err);

    res.json(data);
  });
};

// GET ALL ACTIVE DISASTERS (volunteer)
exports.getActiveDisasters = (req, res) => {
  const sql = `
    SELECT d.*, 
      COUNT(r.id) as response_count
    FROM disasters d
    LEFT JOIN responses r ON d.id = r.disaster_id
    WHERE d.status = 'active'
    GROUP BY d.id
    ORDER BY d.created_at DESC
  `;

  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);

    res.json(data);
  });
};

// GET ALL DISASTERS (admin only)
exports.getAllDisasters = (req, res) => {
  const sql = `
    SELECT d.*, 
      u.name as reporter_name,
      COUNT(r.id) as response_count
    FROM disasters d
    LEFT JOIN users u ON d.reported_by = u.id
    LEFT JOIN responses r ON d.id = r.disaster_id
    GROUP BY d.id
    ORDER BY d.created_at DESC
  `;

  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);

    res.json(data);
  });
};

// UPDATE STATUS (admin only)
exports.updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const sql = "UPDATE disasters SET status = ? WHERE id = ?";

  db.query(sql, [status, id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Disaster not found" });
    }

    res.json({ message: "Status updated successfully" });
  });
};

// DELETE DISASTER (admin only)
exports.deleteDisaster = (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM disasters WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Disaster not found" });
    }

    res.json({ message: "Disaster deleted successfully" });
  });
};