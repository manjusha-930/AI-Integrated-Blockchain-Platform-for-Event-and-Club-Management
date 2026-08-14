// routes/eventRoutes.js
const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

// Get all events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find({});
    res.json(events);
  } catch (err) {
    console.error("Failed to fetch events:", err);
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

// Create new event (Coordinator)
router.post("/", async (req, res) => {
  try {
    const { name, date, budget, description, budgetSplit } = req.body;
    // budgetSplit expected as array: [{category, amount}, ...]
    const newEvent = await Event.create({ name, date, budget, description, budgetSplit: budgetSplit || [] });
    res.status(201).json(newEvent);
  } catch (err) {
    console.error("Failed to create event:", err);
    res.status(500).json({ message: "Failed to create event" });
  }
});

// Edit event (only allowed while Pending)
router.put("/:id", async (req, res) => {
  try {
    const { name, date, budget, description, budgetSplit } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.status !== "Pending") {
      return res.status(400).json({ message: "Only pending events can be edited" });
    }

    event.name = name ?? event.name;
    event.date = date ?? event.date;
    event.budget = (budget !== undefined) ? budget : event.budget;
    event.description = description ?? event.description;
    event.budgetSplit = Array.isArray(budgetSplit) ? budgetSplit : event.budgetSplit;

    await event.save();
    res.json(event);
  } catch (err) {
    console.error("Failed to edit event:", err);
    res.status(500).json({ message: "Failed to edit event" });
  }
});

// Delete event (only allowed while Pending)
router.delete("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.status !== "Pending") {
      return res.status(400).json({ message: "Only pending events can be deleted" });
    }

    await event.deleteOne();
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("Failed to delete event:", err);
    res.status(500).json({ message: "Failed to delete event" });
  }
});

// Update sponsor pledge (keeps same behavior)
router.put("/pledge/:id", async (req, res) => {
  try {
    const { amount } = req.body;
    if (amount === undefined) {
      return res.status(400).json({ message: "Amount is required" });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.sponsorAmount += Number(amount);
    await event.save();
    res.json(event);
  } catch (err) {
    console.error("Failed to update pledge:", err);
    res.status(500).json({ message: "Failed to update pledge" });
  }
});

// Council update status / note
router.put("/council/:id", async (req, res) => {
  try {
    const { status, councilNote } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.status = status;
    event.councilNote = councilNote ?? event.councilNote;
    await event.save();
    res.json(event);
  } catch (err) {
    console.error("Failed to update council status:", err);
    res.status(500).json({ message: "Failed to update council status" });
  }
});

module.exports = router;
