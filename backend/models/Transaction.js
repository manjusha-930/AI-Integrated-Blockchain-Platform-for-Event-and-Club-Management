// models/Transaction.js
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  index: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
  data: {
    eventId: String,
    sponsorName: String,
    amount: Number,
    description: String,
  },
  previousHash: String,
  hash: String,
});

module.exports = mongoose.model("Transaction", transactionSchema);
