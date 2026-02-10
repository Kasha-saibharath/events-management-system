const express = require('express');
const router = express.Router();
const { getAnalytics } = require('../controllers/admin');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// @route   GET api/admin/analytics
// @desc    Get application analytics
// @access  Private/Admin
router.get('/analytics', [auth, admin], getAnalytics);

module.exports = router;
