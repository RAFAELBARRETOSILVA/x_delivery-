const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Rota: POST /api/auth/login
router.post('/login', authController.loginAdmin);

module.exports = router;