const Transaction = require("../models/Transaction");

exports.createTransaction = async (req, res) => {
  try {
    const { event, amount, category, description } = req.body;
    // Simulated blockchain: no edits, only append
    const transaction = new Transaction({ event, amount, category, description });
    await transaction.save();
    res.json(transaction);
  } catch (err) {
    res.status(500).send("Server error");
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().populate("event", "name");
    res.json(transactions);
  } catch (err) {
    res.status(500).send("Server error");
  }
};
