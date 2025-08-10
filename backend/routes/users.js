const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Book = require('../models/Book');
const Transaction = require('../models/Transaction');
const BookClub = require('../models/BookClub');
const Review = require('../models/Review');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// @route   PUT api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('personalInfo.fullName', 'Full name is required').not().isEmpty(),
  body('personalInfo.location.district', 'District is required').not().isEmpty(),
  body('personalInfo.location.area', 'Area is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { personalInfo, readingPreferences } = req.body;

  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update profile fields
    user.personalInfo = { ...user.personalInfo, ...personalInfo };
    user.readingPreferences = { ...user.readingPreferences, ...readingPreferences };
    
    await user.save();
    
    res.json(user);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/users/profile-picture
// @desc    Update user profile picture
// @access  Private
router.put('/profile-picture', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Upload image to Cloudinary
    const result = await cloudinary.uploader.upload(req.body.image, {
      folder: 'boibazaar/profiles',
      transformation: [{ width: 500, height: 500, crop: 'limit' }]
    });

    // Update user profile picture
    user.profilePicture = result.secure_url;
    await user.save();
    
    res.json({ profilePicture: user.profilePicture });
  } catch (error) {
    console.error('Update profile picture error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/users/bookshop-profile
// @desc    Update bookshop profile
// @access  Private (Bookshop only)
router.put('/bookshop-profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.accountType !== 'bookshop') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { businessInfo, loyaltyProgram } = req.body;

    // Update bookshop fields
    user.businessInfo = { ...user.businessInfo, ...businessInfo };
    user.loyaltyProgram = { ...user.loyaltyProgram, ...loyaltyProgram };
    
    await user.save();
    
    res.json(user);
  } catch (error) {
    console.error('Update bookshop profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('books')
      .populate('readingHistory.currentlyReading')
      .populate('readingHistory.wantToRead')
      .populate('readingHistory.completed')
      .populate('borrowedBooks.book');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get transaction statistics
    const transactions = await Transaction.find({
      $or: [
        { borrower: req.user.id },
        { owner: req.user.id }
      ]
    });

    const stats = {
      booksListed: user.books.length,
      currentlyReading: user.readingHistory.currentlyReading.length,
      wantToRead: user.readingHistory.wantToRead.length,
      completed: user.readingHistory.completed.length,
      borrowedBooks: user.borrowedBooks.filter(b => !b.returned).length,
      lentBooks: transactions.filter(t => t.owner.equals(req.user.id) && t.type === 'borrow' && !t.returned).length,
      totalTransactions: transactions.length,
      activeBorrows: user.borrowedBooks.filter(b => !b.returned),
      recentTransactions: transactions
        .sort({ transactionDate: -1 })
        .slice(0, 5)
        .populate('book')
    };

    res.json({ user, stats });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/users/bookshop-dashboard
// @desc    Get bookshop dashboard data
// @access  Private (Bookshop only)
router.get('/bookshop-dashboard', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.accountType !== 'bookshop') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get bookshop's books
    const books = await Book.find({ owner: req.user.id });
    
    // Get transactions
    const transactions = await Transaction.find({
      owner: req.user.id
    }).populate('book borrower');

    // Calculate statistics
    const stats = {
      totalBooks: books.length,
      availableBooks: books.filter(b => b.availabilityStatus === 'Available').length,
      borrowedBooks: books.filter(b => b.availabilityStatus === 'Borrowed').length,
      soldBooks: books.filter(b => b.availabilityStatus === 'Sold').length,
      totalTransactions: transactions.length,
      totalRevenue: transactions
        .filter(t => t.type === 'purchase' && t.paymentStatus === 'paid')
        .reduce((sum, t) => sum + t.price, 0),
      recentTransactions: transactions
        .sort({ transactionDate: -1 })
        .slice(0, 10),
      popularBooks: books
        .sort({ views: -1 })
        .slice(0, 5)
    };

    res.json({ user, stats });
  } catch (error) {
    console.error('Get bookshop dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/users/reading-history
// @desc    Update user reading history
// @access  Private
router.put('/reading-history', auth, [
  body('action', 'Action is required').isIn(['add-current', 'add-want', 'add-completed', 'remove-current', 'remove-want', 'remove-completed']),
  body('bookId', 'Book ID is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { action, bookId } = req.body;

  try {
    const user = await User.findById(req.user.id);
    const book = await Book.findById(bookId);
    
    if (!user || !book) {
      return res.status(404).json({ message: 'User or book not found' });
    }

    // Update reading history based on action
    switch (action) {
      case 'add-current':
        if (!user.readingHistory.currentlyReading.includes(bookId)) {
          user.readingHistory.currentlyReading.push(bookId);
          
          // Remove from wantToRead if exists
          const wantIndex = user.readingHistory.wantToRead.indexOf(bookId);
          if (wantIndex !== -1) {
            user.readingHistory.wantToRead.splice(wantIndex, 1);
          }
        }
        break;
      case 'add-want':
        if (!user.readingHistory.wantToRead.includes(bookId)) {
          user.readingHistory.wantToRead.push(bookId);
          
          // Remove from currentlyReading if exists
          const currentIndex = user.readingHistory.currentlyReading.indexOf(bookId);
          if (currentIndex !== -1) {
            user.readingHistory.currentlyReading.splice(currentIndex, 1);
          }
        }
        break;
      case 'add-completed':
        if (!user.readingHistory.completed.includes(bookId)) {
          user.readingHistory.completed.push(bookId);
          
          // Remove from currentlyReading if exists
          const currentIndex = user.readingHistory.currentlyReading.indexOf(bookId);
          if (currentIndex !== -1) {
            user.readingHistory.currentlyReading.splice(currentIndex, 1);
          }
        }
        break;
      case 'remove-current':
        const currentIdx = user.readingHistory.currentlyReading.indexOf(bookId);
        if (currentIdx !== -1) {
          user.readingHistory.currentlyReading.splice(currentIdx, 1);
        }
        break;
      case 'remove-want':
        const wantIdx = user.readingHistory.wantToRead.indexOf(bookId);
        if (wantIdx !== -1) {
          user.readingHistory.wantToRead.splice(wantIdx, 1);
        }
        break;
      case 'remove-completed':
        const completedIdx = user.readingHistory.completed.indexOf(bookId);
        if (completedIdx !== -1) {
          user.readingHistory.completed.splice(completedIdx, 1);
        }
        break;
    }

    await user.save();
    
    res.json(user.readingHistory);
  } catch (error) {
    console.error('Update reading history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/users/notifications
// @desc    Get user notifications
// @access  Private
router.get('/notifications', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: 'notifications',
        populate: [
          { path: 'sender', select: 'username profilePicture' },
          { path: 'relatedBook', select: 'title coverImage' },
          { path: 'relatedBookClub', select: 'name' }
        ],
        options: { sort: { createdAt: -1 } }
      });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/users/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/notifications/:id/read', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const notification = user.notifications.id(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.isRead = true;
    await user.save();
    
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/users/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/notifications/read-all', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.notifications.forEach(notification => {
      notification.isRead = true;
    });
    
    await user.save();
    
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;