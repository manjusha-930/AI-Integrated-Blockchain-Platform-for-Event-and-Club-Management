// routes/blockchainRoutes.js
const express = require("express");
const router = express.Router();
const Blockchain = require("../utils/blockchain");


router.get("/", (req, res) => {
  res.json(blockchain.chain);
});

module.exports = router;
