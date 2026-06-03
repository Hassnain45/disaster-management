const db = require("../config/db");

const Disaster = {
  create: (data, callback) => {
    const sql =
      "INSERT INTO disasters (title, location, severity, description) VALUES (?, ?, ?, ?)";

    db.query(
      sql,
      [data.title, data.location, data.severity, data.description],
      callback
    );
  },

  getAll: (callback) => {
    db.query("SELECT * FROM disasters ORDER BY created_at DESC", callback);
  },
};

module.exports = Disaster;