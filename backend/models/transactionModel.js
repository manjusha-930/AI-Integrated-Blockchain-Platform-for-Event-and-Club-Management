const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  sponsor: String,
  event: String,
  amount: Number,
  timestamp: { type: Date, default: Date.now },
  hash: String,
  previousHash: String
});

// ✅ Prevent OverwriteModelError
const Transaction = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;
