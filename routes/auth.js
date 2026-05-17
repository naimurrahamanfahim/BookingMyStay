const express = require('express');
const router = express.Router();

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Profile = require('../models/profile'); // ideally Profile (capital)


// REGISTER
router.post('/register', async (req, res) => {
    const { name, email, password, isHost } = req.body;

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            isHost
        });

        const savedUser = await newUser.save();

        const newProfile = new Profile({
            user: savedUser._id,
            bio: '',
            phone: '',
            gender: '',
            dob: null,
            location: '',
            avatar: ''
        });

        await newProfile.save();

        const token = jwt.sign(
            { id: savedUser._id, isHost: savedUser.isHost },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(201).json({
            token,
            user: savedUser
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error creating user' });
    }
});


// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // ensure profile exists
        let existingProfile = await Profile.findOne({ user: user._id });

        if (!existingProfile) {
            existingProfile = new Profile({
                user: user._id,
                bio: '',
                phone: '',
                gender: '',
                dob: null,
                location: '',
                avatar: ''
            });

            await existingProfile.save();
        }

        const token = jwt.sign(
            { id: user._id, isHost: user.isHost },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isHost: user.isHost
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;