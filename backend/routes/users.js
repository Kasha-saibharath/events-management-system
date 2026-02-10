const express = require('express');
const router = express.Router();
const { updateUserProfile } = require('../controllers/users');
const auth = require('../middleware/auth');

// @route   PUT api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, updateUserProfile);

module.exports = router;
