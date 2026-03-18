const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Rota que o Dashboard JS chama
router.get('/dashboard-stats', adminController.getDashboardStats);

module.exports = router;