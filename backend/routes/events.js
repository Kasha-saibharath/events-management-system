const express = require('express');
const router = express.Router();
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent, registerForEvent, cancelRegistration } = require('../controllers/events');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// @route   GET api/events
// @desc    Get all events
// @access  Public
router.get('/', getEvents);

// @route   GET api/events/:id
// @desc    Get single event
// @access  Public
router.get('/:id', getEvent);

// @route   POST api/events
// @desc    Create an event
// @access  Private/Admin
router.post('/', [auth, admin], createEvent);

// @route   PUT api/events/:id
// @desc    Update an event
// @access  Private/Admin
router.put('/:id', [auth, admin], updateEvent);

// @route   DELETE api/events/:id
// @desc    Delete an event
// @access  Private/Admin
router.delete('/:id', [auth, admin], deleteEvent);

// @route   POST api/events/:id/register
// @desc    Register for an event
// @access  Private
router.post('/:id/register', auth, registerForEvent);

// @route   POST api/events/:id/cancel
// @desc    Cancel registration for an event
// @access  Private
router.post('/:id/cancel', auth, cancelRegistration);

module.exports = router;
