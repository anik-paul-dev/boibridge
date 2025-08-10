const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const BookClub = require('../models/BookClub');
const User = require('../models/User');
const Book = require('../models/Book');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// @route   POST api/bookclubs
// @desc    Create a new book club
// @access  Private
router.post('/', [
  body('name', 'Name is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    name,
    description,
    isPublic,
    location,
    rules,
    tags
  } = req.body;

  try {
    // Create new book club
    const newBookClub = new BookClub({
      name,
      description,
      admin: req.user.id,
      members: [{
        user: req.user.id,
        role: 'admin',
        joinedAt: Date.now()
      }],
      isPublic,
      location,
      rules,
      tags
    });

    // Upload cover image if provided
    if (req.body.coverImage) {
      const result = await cloudinary.uploader.upload(req.body.coverImage, {
        folder: 'boibazaar/bookclubs',
        transformation: [{ width: 800, height: 400, crop: 'limit' }]
      });
      newBookClub.coverImage = result.secure_url;
    }

    await newBookClub.save();

    // Add book club to user's joined book clubs
    const user = await User.findById(req.user.id);
    user.joinedBookClubs.push(newBookClub._id);
    await user.save();

    res.status(201).json(newBookClub);
  } catch (error) {
    console.error('Create book club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/bookclubs
// @desc    Get all book clubs with pagination and filtering
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    if (req.query.location) {
      filter['location.district'] = req.query.location;
    }
    
    if (req.query.isPublic !== undefined) {
      filter.isPublic = req.query.isPublic === 'true';
    }
    
    const bookClubs = await BookClub.find(filter)
      .populate('admin', 'username profilePicture')
      .populate('members.user', 'username profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await BookClub.countDocuments(filter);
    
    res.json({
      bookClubs,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get book clubs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/bookclubs/:id
// @desc    Get a single book club by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const bookClub = await BookClub.findById(req.params.id)
      .populate('admin', 'username profilePicture')
      .populate('members.user', 'username profilePicture')
      .populate('currentBook', 'title author coverImage')
      .populate('readingSchedule.book', 'title author coverImage')
      .populate({
        path: 'meetings',
        options: { sort: { date: -1 } }
      });
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }

    res.json(bookClub);
  } catch (error) {
    console.error('Get book club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/bookclubs/:id
// @desc    Update a book club
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const bookClub = await BookClub.findById(req.params.id);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    // Check if user is the admin
    if (!bookClub.admin.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to update this book club' });
    }

    // Update book club fields
    const {
      name,
      description,
      isPublic,
      location,
      rules,
      tags,
      coverImage
    } = req.body;

    // Upload new cover image if provided
    if (coverImage && coverImage !== bookClub.coverImage) {
      const result = await cloudinary.uploader.upload(coverImage, {
        folder: 'boibazaar/bookclubs',
        transformation: [{ width: 800, height: 400, crop: 'limit' }]
      });
      bookClub.coverImage = result.secure_url;
    }

    // Update other fields
    bookClub.name = name || bookClub.name;
    bookClub.description = description || bookClub.description;
    bookClub.isPublic = isPublic !== undefined ? isPublic : bookClub.isPublic;
    bookClub.location = location || bookClub.location;
    bookClub.rules = rules || bookClub.rules;
    bookClub.tags = tags || bookClub.tags;

    await bookClub.save();
    
    res.json(bookClub);
  } catch (error) {
    console.error('Update book club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/bookclubs/:id
// @desc    Delete a book club
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const bookClub = await BookClub.findById(req.params.id);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    // Check if user is the admin
    if (!bookClub.admin.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to delete this book club' });
    }

    // Remove book club from all members' joined book clubs
    const members = await User.find({ joinedBookClubs: bookClub._id });
    
    members.forEach(async (member) => {
      member.joinedBookClubs = member.joinedBookClubs.filter(
        club => !club.equals(bookClub._id)
      );
      await member.save();
    });

    await bookClub.remove();
    
    res.json({ message: 'Book club removed' });
  } catch (error) {
    console.error('Delete book club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/bookclubs/:id/join
// @desc    Join a book club
// @access  Private
router.post('/:id/join', auth, async (req, res) => {
  try {
    const bookClub = await BookClub.findById(req.params.id);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    // Check if user is already a member
    const isMember = bookClub.members.some(member => member.user.equals(req.user.id));
    
    if (isMember) {
      return res.status(400).json({ message: 'You are already a member of this book club' });
    }
    
    // Add user to book club members
    bookClub.members.push({
      user: req.user.id,
      role: 'member',
      joinedAt: Date.now()
    });
    
    await bookClub.save();
    
    // Add book club to user's joined book clubs
    const user = await User.findById(req.user.id);
    user.joinedBookClubs.push(bookClub._id);
    await user.save();
    
    // Create notification for admin
    const admin = await User.findById(bookClub.admin);
    admin.notifications.push({
      type: 'book_club_invitation',
      title: 'New Member Joined',
      message: `${user.username} has joined your book club "${bookClub.name}"`,
      sender: req.user.id,
      relatedBookClub: bookClub._id
    });
    
    await admin.save();
    
    res.json(bookClub);
  } catch (error) {
    console.error('Join book club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/bookclubs/:id/leave
// @desc    Leave a book club
// @access  Private
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const bookClub = await BookClub.findById(req.params.id);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    // Check if user is a member
    const memberIndex = bookClub.members.findIndex(member => member.user.equals(req.user.id));
    
    if (memberIndex === -1) {
      return res.status(400).json({ message: 'You are not a member of this book club' });
    }
    
    // Check if user is the admin
    if (bookClub.admin.equals(req.user.id)) {
      return res.status(400).json({ message: 'Admin cannot leave the book club. Transfer admin role first.' });
    }
    
    // Remove user from book club members
    bookClub.members.splice(memberIndex, 1);
    await bookClub.save();
    
    // Remove book club from user's joined book clubs
    const user = await User.findById(req.user.id);
    user.joinedBookClubs = user.joinedBookClubs.filter(
      club => !club.equals(bookClub._id)
    );
    await user.save();
    
    res.json({ message: 'You have left the book club' });
  } catch (error) {
    console.error('Leave book club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/bookclubs/:id/members/:userId/role
// @desc    Update member role
// @access  Private
router.put('/:id/members/:userId/role', [
  body('role', 'Role is required').isIn(['admin', 'moderator', 'member'])
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { role } = req.body;

  try {
    const bookClub = await BookClub.findById(req.params.id);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    // Check if user is the admin
    if (!bookClub.admin.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to update member roles' });
    }
    
    // Find member to update
    const member = bookClub.members.find(m => m.user.equals(req.params.userId));
    
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    
    // Update member role
    member.role = role;
    
    // If role is admin, transfer admin role
    if (role === 'admin') {
      bookClub.admin = req.params.userId;
    }
    
    await bookClub.save();
    
    // Create notification for member
    const user = await User.findById(req.params.userId);
    const admin = await User.findById(req.user.id);
    
    user.notifications.push({
      type: 'system_notification',
      title: 'Role Updated',
      message: `${admin.username} has updated your role to ${role} in "${bookClub.name}"`,
      sender: req.user.id,
      relatedBookClub: bookClub._id
    });
    
    await user.save();
    
    res.json(bookClub);
  } catch (error) {
    console.error('Update member role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/bookclubs/:id/current-book
// @desc    Set current book for the book club
// @access  Private
router.post('/:id/current-book', [
  body('bookId', 'Book ID is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { bookId } = req.body;

  try {
    const bookClub = await BookClub.findById(req.params.id);
    const book = await Book.findById(bookId);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if user is admin or moderator
    const member = bookClub.members.find(m => m.user.equals(req.user.id));
    
    if (!member || (member.role !== 'admin' && member.role !== 'moderator')) {
      return res.status(403).json({ message: 'Not authorized to set current book' });
    }
    
    // Set current book
    bookClub.currentBook = book._id;
    await bookClub.save();
    
    // Create notification for all members
    const members = await User.find({
      _id: { $in: bookClub.members.map(m => m.user) }
    });
    
    members.forEach(async (member) => {
      member.notifications.push({
        type: 'system_notification',
        title: 'New Book Selected',
        message: `"${book.title}" has been selected as the current book for "${bookClub.name}"`,
        relatedBook: book._id,
        relatedBookClub: bookClub._id
      });
      await member.save();
    });
    
    res.json(bookClub);
  } catch (error) {
    console.error('Set current book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/bookclubs/:id/reading-schedule
// @desc    Add a book to the reading schedule
// @access  Private
router.post('/:id/reading-schedule', [
  body('bookId', 'Book ID is required').not().isEmpty(),
  body('startDate', 'Start date is required').not().isEmpty(),
  body('endDate', 'End date is required').not().isEmpty(),
  body('discussionDate', 'Discussion date is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { bookId, startDate, endDate, discussionDate } = req.body;

  try {
    const bookClub = await BookClub.findById(req.params.id);
    const book = await Book.findById(bookId);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if user is admin or moderator
    const member = bookClub.members.find(m => m.user.equals(req.user.id));
    
    if (!member || (member.role !== 'admin' && member.role !== 'moderator')) {
      return res.status(403).json({ message: 'Not authorized to update reading schedule' });
    }
    
    // Add to reading schedule
    bookClub.readingSchedule.push({
      book: book._id,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      discussionDate: new Date(discussionDate)
    });
    
    await bookClub.save();
    
    // Create notification for all members
    const members = await User.find({
      _id: { $in: bookClub.members.map(m => m.user) }
    });
    
    members.forEach(async (member) => {
      member.notifications.push({
        type: 'system_notification',
        title: 'Reading Schedule Updated',
        message: `"${book.title}" has been added to the reading schedule for "${bookClub.name}"`,
        relatedBook: book._id,
        relatedBookClub: bookClub._id
      });
      await member.save();
    });
    
    res.json(bookClub);
  } catch (error) {
    console.error('Add to reading schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/bookclubs/:id/meetings
// @desc    Create a new meeting
// @access  Private
router.post('/:id/meetings', [
  body('title', 'Title is required').not().isEmpty(),
  body('description', 'Description is required').not().isEmpty(),
  body('date', 'Date is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    title,
    description,
    date,
    location,
    coordinates,
    isOnline,
    meetingLink
  } = req.body;

  try {
    const bookClub = await BookClub.findById(req.params.id);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
    }
    
    // Check if user is admin or moderator
    const member = bookClub.members.find(m => m.user.equals(req.user.id));
    
    if (!member || (member.role !== 'admin' && member.role !== 'moderator')) {
      return res.status(403).json({ message: 'Not authorized to create meetings' });
    }
    
    // Add meeting
    bookClub.meetings.push({
      title,
      description,
      date: new Date(date),
      location: location || 'Online',
      coordinates,
      isOnline: isOnline !== undefined ? isOnline : true,
      meetingLink
    });
    
    await bookClub.save();
    
    // Create notification for all members
    const members = await User.find({
      _id: { $in: bookClub.members.map(m => m.user) }
    });
    
    members.forEach(async (member) => {
      member.notifications.push({
        type: 'book_club_meeting_reminder',
        title: 'New Meeting Scheduled',
        message: `"${title}" has been scheduled for "${bookClub.name}" on ${new Date(date).toLocaleDateString()}`,
        relatedBookClub: bookClub._id
      });
      await member.save();
    });
    
    res.json(bookClub);
  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;