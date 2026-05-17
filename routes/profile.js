const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Profile = require('../models/profile');
const User = require('../models/User');

//get
router.get('/', auth, async (req, res) => {
    try {
        const profile = await Profile.findOne({ user: req.user.id }).populate('user', ['name', 'email']);
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        res.json(profile);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
//post
router.post('/', auth, async (req, res) => {
    try {
       const profileData = { ...req.body, user: req.user.id };
       const existingProfile = await Profile.findOne({ user: req.user.id });
       
       if (existingProfile) { 
        return res.status(400).json({ message: 'Profile already exists' });
       }

       const newProfile = new Profile(profileData);
       await newProfile.save();
       res.json(newProfile);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

//put

router.put('/', auth, async (req, res) => {
    try {
       const profileData = { ...req.body, user: req.user.id };
       let existingProfile = await Profile.findOne({ user: req.user.id });
       
       if (!existingProfile) { 
        return res.status(404).json({ message: 'Profile not found' });
       }

       existingProfile = await Profile.findOneAndUpdate(
        { user: req.user.id },
        { $set: profileData },
        { new: true }
       );

       res.json(existingProfile);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }   

});

//delete

router.delete('/', auth, async (req, res) => {
    try {
        await Profile.findOneAndDelete({ user: req.user.id });      
        await User.findByIdAndDelete(req.user.id);
        res.json({ message: 'Profile and user deleted' });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }       

});



        
            

module.exports = router; 

