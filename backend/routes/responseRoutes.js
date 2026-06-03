const express = require("express");
const router = express.Router();

const { respondToDisaster, getMyResponses } = require("../controllers/responseController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, respondToDisaster);
router.get("/my", authMiddleware, getMyResponses);

module.exports = router;