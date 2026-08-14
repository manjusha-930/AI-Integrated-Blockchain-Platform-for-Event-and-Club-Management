const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  budget: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  sponsorAmount: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending"
  },
  councilNote: {
    type: String,
    default: ""
  }
}, { timestamps: true });

module.exports = mongoose.model("Event", EventSchema);
