// routes/aiRoutes.js
const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

router.get("/predict", async (req, res) => {
  try {
    const events = await Event.find({ "budgetSplit.0": { $exists: true } });
    if (!events.length) {
      return res.json({
        message: "Not enough data yet.",
        prediction: { Logistics: 25, Hospitality: 25, Publicity: 25, Prizes: 25 },
      });
    }

    const categoryTotals = {};
    let totalBudget = 0;

    events.forEach((e) => {
      const b = e.budget || 1;
      totalBudget += b;
      e.budgetSplit.forEach((s) => {
        if (!categoryTotals[s.category]) categoryTotals[s.category] = 0;
        categoryTotals[s.category] += (s.amount / b) * 100;
      });
    });

    const prediction = {};
    for (const cat in categoryTotals) {
      prediction[cat] = +(categoryTotals[cat] / events.length).toFixed(1);
    }

    res.json({ prediction });
  } catch (err) {
    console.error("AI prediction failed:", err);
    res.status(500).json({ error: "AI prediction error" });
  }
});

module.exports = router;