const express = require('express');
const router = express.Router()


const{login,Register} = require('../controllers/userControllers');
const rateLimiter = require('../middlewares/rateLimiter');

router.post("/login",rateLimiter,login);
router.post("/register",rateLimiter,Register);

module.exports = router;