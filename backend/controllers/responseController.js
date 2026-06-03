const db = require("../config/db");

// RESPOND TO DISASTER (volunteer only)
exports.respondToDisaster = (req, res) => {
  const { disaster_id } = req.body;
  const volunteer_id = req.user.id;

  if (!disaster_id) {
    return res.status(400).json({ message: "Disaster ID required" });
  }

  const sql = "INSERT INTO responses (disaster_id, volunteer_id) VALUES (?, ?)";

  db.query(sql, [disaster_id, volunteer_id], (err, data) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Already responding to this disaster" });
      }
      return res.status(500).json(err);
    }

    res.status(201).json({ message: "You are now responding to this disaster" });
  });
};

// CHECK IF VOLUNTEER ALREADY RESPONDED
exports.getMyResponses = (req, res) => {
  const volunteer_id = req.user.id;

  const sql = "SELECT disaster_id FROM responses WHERE volunteer_id = ?";

  db.query(sql, [volunteer_id], (err, data) => {
    if (err) return res.status(500).json(err);

    const respondedIds = data.map((r) => r.disaster_id);
    res.json(respondedIds);
  });
};