// models/Event.js
const mongoose = require("mongoose");

const BudgetSplitSchema = new mongoose.Schema({
  category: { type: String, required: true },
  amount: { type: Number, required: true }
}, { _id: false });

const EventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: { type: String, required: true },
  budget: { type: Number, required: true },
  description: { type: String, required: true },
  sponsorAmount: { type: Number, default: 0 },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  councilNote: { type: String, default: "" },
  budgetSplit: { type: [BudgetSplitSchema], default: [] }, // <-- manual budget split
  coordinator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false } // optional
}, { timestamps: true });

module.exports = mongoose.models.Event || mongoose.model("Event", EventSchema);
