// routes/pledgeRoutes.js
const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Transaction = require('../models/Transaction');

// Sponsor pledging route
router.post('/pledge', async (req, res) => {
  try {
    const { eventId, amount, sponsor } = req.body;

    if (!eventId || !amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid input' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Update event pledged amount
    event.currentPledged = (event.currentPledged || 0) + parseFloat(amount);
    await event.save();

    // Record transaction (Immutable Ledger)
    const tx = new Transaction({
      eventId: event._id,
      eventName: event.name,
      sponsor: sponsor || 'Anonymous',
      amount: amount,
      timestamp: new Date(),
      hash: require('crypto').createHash('sha256').update(event._id + sponsor + Date.now()).digest('hex')
    });
    await tx.save();

    res.status(200).json({ success: true, message: 'Pledge successful', transaction: tx });
  } catch (err) {
    console.error('Error in /pledge:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
