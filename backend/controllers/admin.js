const User = require('../models/User');
const Event = require('../models/Event');

// @desc    Get application analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
exports.getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'student' });
    const totalEvents = await Event.countDocuments();

    const events = await Event.find();
    const totalRegistrations = events.reduce((acc, event) => acc + event.registeredUsers.length, 0);

    res.json({ totalUsers, totalEvents, totalRegistrations });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
