const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

// Get all events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find({});
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

// Create new event (Coordinator)
router.post("/", async (req, res) => {
  try {
    const { name, date, budget, description } = req.body;
    const newEvent = await Event.create({ name, date, budget, description });
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(500).json({ message: "Failed to create event" });
  }
});

// Update sponsor pledge
router.put("/pledge/:id", async (req, res) => {
  try {
    const { amount } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    event.sponsorAmount += Number(amount);
    await event.save();
    res.json(event);
  } catch (err) {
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
    event.councilNote = councilNote;
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: "Failed to update council status" });
  }
});

module.exports = router;
