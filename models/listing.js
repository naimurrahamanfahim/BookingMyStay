const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({

 title: String,
 description: String,
 price: Number,
 location: String,
  image: [String],
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',},
    bookingDetails: [{ start: Date, end: Date,}],



});

module.exports = mongoose.model('Listing', listingSchema);  