const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const listingRoutes = require('./routes/listing');

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/listing", listingRoutes);

app.get('/', (req, res) => {
    res.send('API is running');
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);

// MongoDB connect first
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log('Connected to MongoDB');

    // server start only after DB success
    app.listen(5000, () => {
        console.log('Server is running on port 5000');
    });

})
.catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});