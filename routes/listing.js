//listing
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Listing = require('../models/listing');
const User = require('../models/User');

//get all listings      
router.get('/', async (req, res) => {
    try {
        const { location, minPrice, maxPrice } = req.query;
        const filter = {};
        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }
        if (minPrice || maxPrice) {
            filter.price = {};
        }   
        if (minPrice) {
            filter.price = { ...filter.price, $gte: Number(minPrice) };
        }
        if (maxPrice) {
            filter.price = { ...filter.price, $lte: Number(maxPrice) };
        }
        const listings = await Listing.find(filter).populate('hostId', 'name');
        res.json(listings);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error Fetching listing' });
    }
});


//get listing by id
router.get('/:id', async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id).populate('hostId', 'name');
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        res.json(listing);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error Fetching listing' });
    }
});

//create listing by host
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, price, location, image } = req.body;
        const newListing = new Listing({
            title,
            description,
            price,
            location,
            image,
            hostId: req.user.id
        });
        const savedListing = await newListing.save();
        res.status(201).json(savedListing);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error creating listing' });
    }
}
);

//post listing by user
router.post('/:id', auth, async (req, res) => {
    try {
        const { start, end } = req.body;
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        listing.bookingDetails.push({ start, end });
        await listing.save();
        res.json({ message: 'Booking successful' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error booking listing' });
    }
});

//update listing
router.put('/:id', auth, async (req, res) => {
    try {
        const { title, description, price, location, image } = req.body;
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        if (listing.hostId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        listing.title = title || listing.title;
        listing.description = description || listing.description;
        listing.price = price || listing.price;
        listing.location = location || listing.location;
        listing.image = image || listing.image;
        const updatedListing = await listing.save();
        res.json(updatedListing);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error updating listing' });
    }
}); 

//delete listing by host
router.delete('/:id', auth, async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);      
        if (!listing) {
            return res.status(404).json({ message: 'Listing not found' });
        }
        if (listing.hostId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        await listing.remove();
        res.json({ message: 'Listing deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error deleting listing' });
    }
});

//get my listing
router.get('/my-listing', auth, async (req, res) => { 
    try {if (!req.user.isHost) {
        return res.status(403).json({ message: 'Only hosts can access this' });     
    }
    const myListings = await Listing.find({ hostId: req.user.id });
    res.json(myListings);   
    }catch (err) {
        res.status(500).json({ message: 'Server error fetching your listing' });    


    }

}); 

module.exports = router;

