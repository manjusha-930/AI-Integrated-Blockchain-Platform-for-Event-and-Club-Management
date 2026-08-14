const Event = require("../models/Event");
const Transaction = require("../models/Transaction");

// Coordinator: Create Event
const createEvent = async (req, res) => {
  const { name, date, budget } = req.body;
  const event = await Event.create({ name, date, budget, coordinator: req.user._id });
  res.json(event);
};

// Get events (all for sponsors/council, only coordinator’s own for coordinator)
const getEvents = async (req, res) => {
  let events;
  if (req.user.role === "coordinator") {
    events = await Event.find({ coordinator: req.user._id });
  } else {
    events = await Event.find();
  }
  res.json(events);
};

// Coordinator: Add transaction
const addTransaction = async (req, res) => {
  const { eventId, category, amount, description } = req.body;
  const transaction = await Transaction.create({ event: eventId, category, amount, description });
  res.json(transaction);
};

// Get transactions of an event
const getTransactions = async (req, res) => {
  const { eventId } = req.params;
  const transactions = await Transaction.find({ event: eventId });
  res.json(transactions);
};

module.exports = { createEvent, getEvents, addTransaction, getTransactions };
