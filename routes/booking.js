const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Booking = require('../models/booking');
const User = require('../models/User');
const Listing = require('../models/listing');

// Create a new booking
router.post("/", auth, async (req, res) => {
    try {
        const { listingId, checkIn, checkOut } = req.body;
        const newBooking = new Booking({
            listingId,
            userId: req.user.id,
            checkIn,
            checkOut
        });
        await newBooking.save();
        res.status(201).json(newBooking);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error creating booking' });
    }
});

// Get bookings for the logged-in user
router.get("/", auth, async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.id })
            .populate('listingId', 'title location price')
            .populate('userId', 'name email');
        res.json(bookings);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error fetching bookings' });
    }
});

module.exports = router;