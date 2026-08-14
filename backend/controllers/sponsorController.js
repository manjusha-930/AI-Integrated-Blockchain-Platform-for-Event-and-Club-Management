// controllers/sponsorController.js
const Event = require("../models/eventModel");
const Transaction = require("../models/Transaction");
const Blockchain = require("../utils/blockchain");

const blockchain = new Blockchain();

exports.pledgeEvent = async (req, res) => {
  try {
    const { event_id, amount } = req.body;
    const sponsorId = req.user.id; // from authMiddleware

    const event = await Event.findById(event_id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Add pledge amount to event
    event.funds_raised += amount;
    await event.save();

    // Create blockchain transaction
    const transactionData = {
      sponsor_id: sponsorId,
      event_id,
      amount,
      timestamp: new Date().toISOString(),
    };

    blockchain.addBlock(transactionData);

    const newTransaction = new Transaction({
      sponsor_id: sponsorId,
      event_id,
      amount,
      transaction_hash: blockchain.getLatestBlock().hash,
      timestamp: transactionData.timestamp,
    });

    await newTransaction.save();

    console.log("✅ Transaction added to blockchain & MongoDB:", newTransaction);

    res.status(200).json({
      message: "Pledge successful",
      transaction: newTransaction,
    });
  } catch (error) {
    console.error("❌ Error in pledgeEvent:", error);
    res.status(500).json({ message: "Error processing pledge" });
  }
};
