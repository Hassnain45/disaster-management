const express = require("express");
const router = express.Router();

const {
  createDisaster,
  getMyDisasters,
  getActiveDisasters,
  getAllDisasters,
  updateStatus,
  deleteDisaster,
} = require("../controllers/disasterController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// victim
router.post("/", authMiddleware, createDisaster);
router.get("/my", authMiddleware, getMyDisasters);

// volunteer
router.get("/active", authMiddleware, getActiveDisasters);

// admin
router.get("/all", authMiddleware, adminMiddleware, getAllDisasters);
router.put("/:id/status", authMiddleware, adminMiddleware, updateStatus);
router.delete("/:id", authMiddleware, adminMiddleware, deleteDisaster);

module.exports = router;