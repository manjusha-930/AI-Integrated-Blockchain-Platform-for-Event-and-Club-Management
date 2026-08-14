// budgetRoutes.js
const express = require("express");
const router = express.Router();
const { forecastBudget, getBudgets } = require("../controllers/budgetController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/forecast", authMiddleware, forecastBudget);
router.get("/:event_id", authMiddleware, getBudgets);

module.exports = router;
