const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
//Getting route config

const userRoutes = require('./routes/userRoutes');
const trackRoutes = require('./routes/trackRoute');
const foodRoutes = require('./routes/foodRoutes');

//creating server
const app = express()
app.set('trust proxy', 1);
//Applying middleware and security to all routes
app.use(express.json());
app.use(helmet());
app.use(cors());

//Routes
app.use("/api/users",userRoutes);
app.use("/api/tracks",trackRoutes);
app.use("/api/foods",foodRoutes);

module.exports = app;