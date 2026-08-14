// routes/transactionRoutes.js
const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const Transaction = require("../models/Transaction");

// Helper: create hash for block
const createHash = (data) =>
  crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");

// 🧱 Add new transaction block (immutable ledger entry)
router.post("/add", async (req, res) => {
  try {
    const { eventId, sponsorName, amount, description } = req.body;

    // Get the last block
    const lastBlock = await Transaction.findOne().sort({ index: -1 });

    const newBlock = {
      index: lastBlock ? lastBlock.index + 1 : 1,
      timestamp: new Date(),
      data: { eventId, sponsorName, amount, description },
      previousHash: lastBlock ? lastBlock.hash : "0",
    };

    newBlock.hash = createHash(newBlock);

    const savedTx = await Transaction.create(newBlock);
    res.status(201).json(savedTx);
  } catch (error) {
    console.error("Error adding transaction:", error);
    res.status(500).json({ error: "Failed to record transaction" });
  }
});

// 🧾 Fetch all transactions (Immutable Ledger view)
router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ index: 1 });
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

module.exports = router;
