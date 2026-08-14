// backend/controllers/transactionController.js
const Blockchain = require("../utils/blockchain");
const blockchain = new Blockchain();

exports.addTransaction = (req, res) => {
  try {
    const { event_id, user_id, transaction_type, details } = req.body;

    if (!event_id || !user_id || !transaction_type) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newBlockData = {
      event_id,
      user_id,
      transaction_type,
      details,
      timestamp: new Date(),
    };

    blockchain.addBlock({ data: newBlockData });
    res.status(201).json({
      message: "Transaction added successfully",
      chain: blockchain.chain,
    });
  } catch (error) {
    console.error("Error adding transaction:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getTransactions = (req, res) => {
  try {
    const { event_id } = req.params;
    const transactions = blockchain.chain.filter(
      (block) => block.data && block.data.event_id === event_id
    );
    res.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
