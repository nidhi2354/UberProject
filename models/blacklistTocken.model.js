const mongoose = require("mongoose");
// create a blacklist token schema

const blacklistTockenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400,
  },
});

module.exports = mongoose.model("BlacklistTocken", blacklistTockenSchema);
