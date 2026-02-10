const Event = require('../models/Event');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
exports.getEvents = async (req, res) => {
  try {
    const { date, category } = req.query;
    const query = {};

    if (date) {
      const searchDate = new Date(date);
      searchDate.setHours(0, 0, 0, 0);
      query.date = { $gte: searchDate };
    }

    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    const events = await Event.find(query).populate('createdBy', 'name');
    res.json(events);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('registeredUsers', 'name');
    if (!event) {
      return res.status(404).json({ msg: 'Event not found' });
    }
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Create an event
// @route   POST /api/events
// @access  Private/Admin
exports.createEvent = async (req, res) => {
  const { title, description, date, time, venue, category, capacity } = req.body;

  try {
    const newEvent = new Event({
      title,
      description,
      date,
      time,
      venue,
      category,
      capacity,
      createdBy: req.user.id,
    });

    const event = await newEvent.save();
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private/Admin
exports.updateEvent = async (req, res) => {
  const { title, description, date, time, venue, category, capacity } = req.body;

  // Build event object
  const eventFields = {};
  if (title) eventFields.title = title;
  if (description) eventFields.description = description;
  if (date) eventFields.date = date;
  if (time) eventFields.time = time;
  if (venue) eventFields.venue = venue;
  if (category) eventFields.category = category;
  if (capacity) eventFields.capacity = capacity;

  try {
    let event = await Event.findById(req.params.id);

    if (!event) return res.status(404).json({ msg: 'Event not found' });

    event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: eventFields },
      { new: true }
    );

    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Admin
exports.deleteEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) return res.status(404).json({ msg: 'Event not found' });

    await Event.findByIdAndRemove(req.params.id);

    res.json({ msg: 'Event removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Register for an event
// @route   POST /api/events/:id/register
// @access  Private
exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ msg: 'Event not found' });
    }

    // Check if event is full
    if (event.registeredUsers.length >= event.capacity) {
      return res.status(400).json({ msg: 'Event is full' });
    }

    // Check if user is already registered
    if (event.registeredUsers.some(user => user.toString() === req.user.id)) {
      return res.status(400).json({ msg: 'User already registered for this event' });
    }

    event.registeredUsers.push(req.user.id);

    await event.save();

    res.json(event.registeredUsers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Cancel registration for an event
// @route   POST /api/events/:id/cancel
// @access  Private
exports.cancelRegistration = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ msg: 'Event not found' });
    }

    // Check if user is registered
    if (!event.registeredUsers.some(user => user.toString() === req.user.id)) {
      return res.status(400).json({ msg: 'User not registered for this event' });
    }

    // Get remove index
    const removeIndex = event.registeredUsers.map(user => user.toString()).indexOf(req.user.id);

    event.registeredUsers.splice(removeIndex, 1);

    await event.save();

    res.json(event.registeredUsers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
