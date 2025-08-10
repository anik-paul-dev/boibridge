const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const admin = require('../middleware/admin');
const User = require('../models/User');
const Book = require('../models/Book');
const Transaction = require('../models/Transaction');
const BookClub = require('../models/BookClub');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

// @route   GET api/admin/dashboard
// @desc    Get admin dashboard data
// @access  Private (Admin only)
router.get('/dashboard', admin, async (req, res) => {
  try {
    // Get platform statistics
    const totalUsers = await User.countDocuments();
    const totalBookshops = await User.countDocuments({ accountType: 'bookshop' });
    const totalBooks = await Book.countDocuments();
    const totalTransactions = await Transaction.countDocuments();
    const totalBookClubs = await BookClub.countDocuments();
    const totalReviews = await Review.countDocuments();
    
    // Get recent transactions
    const recentTransactions = await Transaction.find()
      .populate('book borrower owner', 'username')
      .sort({ transactionDate: -1 })
      .limit(10);
    
    // Get recent users
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(10);
    
    // Get popular books
    const popularBooks = await Book.find()
      .sort({ views: -1 })
      .limit(10)
      .populate('owner', 'username');
    
    // Get pending actions
    const pendingVerifications = await User.countDocuments({ isVerified: false });
    const pendingTransactions = await Transaction.countDocuments({ status: 'pending' });
    
    res.json({
      stats: {
        totalUsers,
        totalBookshops,
        totalBooks,
        totalTransactions,
        totalBookClubs,
        totalReviews,
        pendingVerifications,
        pendingTransactions
      },
      recentTransactions,
      recentUsers,
      popularBooks
    });
  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/admin/users
// @desc    Get all users with pagination and filtering
// @access  Private (Admin only)
router.get('/users', admin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (req.query.accountType) {
      filter.accountType = req.query.accountType;
    }
    
    if (req.query.isVerified !== undefined) {
      filter.isVerified = req.query.isVerified === 'true';
    }
    
    if (req.query.search) {
      filter.$or = [
        { username: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
        { 'personalInfo.fullName': { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await User.countDocuments(filter);
    
    res.json({
      users,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/admin/users/:id
// @desc    Get a single user by ID
// @access  Private (Admin only)
router.get('/users/:id', admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('books')
      .populate('readingHistory.currentlyReading')
      .populate('readingHistory.wantToRead')
      .populate('readingHistory.completed')
      .populate('borrowedBooks.book');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/admin/users/:id/verify
// @desc    Verify a user
// @access  Private (Admin only)
router.put('/users/:id/verify', admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.isVerified = true;
    await user.save();
    
    // Create notification for user
    user.notifications.push({
      type: 'system_notification',
      title: 'Account Verified',
      message: 'Your account has been verified by the admin'
    });
    
    await user.save();
    
    res.json({ message: 'User verified successfully' });
  } catch (error) {
    console.error('Verify user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/admin/users/:id/suspend
// @desc    Suspend a user
// @access  Private (Admin only)
router.put('/users/:id/suspend', admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.isSuspended = true;
    await user.save();
    
    res.json({ message: 'User suspended successfully' });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/admin/users/:id/unsuspend
// @desc    Unsuspend a user
// @access  Private (Admin only)
router.put('/users/:id/unsuspend', admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.isSuspended = false;
    await user.save();
    
    res.json({ message: 'User unsuspended successfully' });
  } catch (error) {
    console.error('Unsuspend user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/admin/users/:id
// @desc    Delete a user
// @access  Private (Admin only)
router.delete('/users/:id', admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Delete user's books
    await Book.deleteMany({ owner: user._id });
    
    // Delete user's transactions
    await Transaction.deleteMany({
      $or: [
        { borrower: user._id },
        { owner: user._id }
      ]
    });
    
    // Delete user's reviews
    await Review.deleteMany({ user: user._id });
    
    // Remove user from book clubs
    const bookClubs = await BookClub.find({ 'members.user': user._id });
    
    bookClubs.forEach(async (club) => {
      club.members = club.members.filter(member => !member.user.equals(user._id));
      await club.save();
    });
    
    await user.remove();
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/admin/books
// @desc    Get all books with pagination and filtering
// @access  Private (Admin only)
router.get('/books', admin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (req.query.genre) {
      filter.genre = req.query.genre;
    }
    
    if (req.query.language) {
      filter.language = req.query.language;
    }
    
    if (req.query.availability) {
      filter.availabilityStatus = req.query.availability;
    }
    
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { author: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    const books = await Book.find(filter)
      .populate('owner', 'username accountType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Book.countDocuments(filter);
    
    res.json({
      books,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/admin/books/:id/feature
// @desc    Feature a book
// @access  Private (Admin only)
router.put('/books/:id/feature', admin, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    book.isFeatured = !book.isFeatured;
    await book.save();
    
    res.json({ message: `Book ${book.isFeatured ? 'featured' : 'unfeatured'} successfully` });
  } catch (error) {
    console.error('Feature book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/admin/books/:id
// @desc    Delete a book
// @access  Private (Admin only)
router.delete('/books/:id', admin, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Remove book from owner's books
    const owner = await User.findById(book.owner);
    owner.books = owner.books.filter(b => !b.equals(book._id));
    await owner.save();
    
    // Remove book from all reading histories
    const users = await User.find({
      $or: [
        { 'readingHistory.currentlyReading': book._id },
        { 'readingHistory.wantToRead': book._id },
        { 'readingHistory.completed': book._id }
      ]
    });
    
    users.forEach(async (user) => {
      user.readingHistory.currentlyReading = user.readingHistory.currentlyReading.filter(
        b => !b.equals(book._id)
      );
      user.readingHistory.wantToRead = user.readingHistory.wantToRead.filter(
        b => !b.equals(book._id)
      );
      user.readingHistory.completed = user.readingHistory.completed.filter(
        b => !b.equals(book._id)
      );
      await user.save();
    });
    
    // Delete associated transactions
    await Transaction.deleteMany({ book: book._id });
    
    // Delete associated reviews
    await Review.deleteMany({ book: book._id });
    
    await book.remove();
    
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/admin/transactions
// @desc    Get all transactions with pagination and filtering
// @access  Private (Admin only)
router.get('/transactions', admin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (req.query.type) {
      filter.type = req.query.type;
    }
    
    if (req.query.status) {
      filter.status = req.query.status;
    }
    
    if (req.query.paymentStatus) {
      filter.paymentStatus = req.query.paymentStatus;
    }
    
    const transactions = await Transaction.find(filter)
      .populate('book borrower owner', 'username')
      .sort({ transactionDate: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Transaction.countDocuments(filter);
    
    res.json({
      transactions,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/admin/transactions/:id/resolve
// @desc    Resolve a transaction dispute
// @access  Private (Admin only)
router.put('/transactions/:id/resolve', [
  body('resolution', 'Resolution is required').not().isEmpty()
], admin, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { resolution } = req.body;

  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    transaction.status = 'completed';
    transaction.resolution = resolution;
    await transaction.save();
    
    // Create notifications for both parties
    const borrower = await User.findById(transaction.borrower);
    const owner = await User.findById(transaction.owner);
    
    borrower.notifications.push({
      type: 'system_notification',
      title: 'Transaction Resolved',
      message: `Your transaction has been resolved by admin: ${resolution}`,
      relatedTransaction: transaction._id
    });
    
    owner.notifications.push({
      type: 'system_notification',
      title: 'Transaction Resolved',
      message: `Your transaction has been resolved by admin: ${resolution}`,
      relatedTransaction: transaction._id
    });
    
    await borrower.save();
    await owner.save();
    
    res.json({ message: 'Transaction resolved successfully' });
  } catch (error) {
    console.error('Resolve transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/admin/reviews
// @desc    Get all reviews with pagination and filtering
// @access  Private (Admin only)
router.get('/reviews', admin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (req.query.rating) {
      filter.rating = parseInt(req.query.rating);
    }
    
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { content: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    const reviews = await Review.find(filter)
      .populate('user book', 'username title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Review.countDocuments(filter);
    
    res.json({
      reviews,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/admin/reviews/:id
// @desc    Delete a review
// @access  Private (Admin only)
router.delete('/reviews/:id', admin, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    const bookId = review.book;
    
    await review.remove();
    
    // Update book's average rating
    const book = await Book.findById(bookId);
    const reviews = await Review.find({ book: bookId });
    
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      book.averageRating = totalRating / reviews.length;
    } else {
      book.averageRating = 0;
    }
    
    await book.save();
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/admin/bookclubs
// @desc    Get all book clubs with pagination and filtering
// @access  Private (Admin only)
router.get('/bookclubs', admin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    
    if (req.query.isPublic !== undefined) {
      filter.isPublic = req.query.isPublic === 'true';
    }
    
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    const bookClubs = await BookClub.find(filter)
      .populate('admin', 'username')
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

// @route   DELETE api/admin/bookclubs/:id
// @desc    Delete a book club
// @access  Private (Admin only)
router.delete('/bookclubs/:id', admin, async (req, res) => {
  try {
    const bookClub = await BookClub.findById(req.params.id);
    
    if (!bookClub) {
      return res.status(404).json({ message: 'Book club not found' });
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
    
    res.json({ message: 'Book club deleted successfully' });
  } catch (error) {
    console.error('Delete book club error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/admin/reports
// @desc    Get platform reports
// @access  Private (Admin only)
router.get('/reports', admin, async (req, res) => {
  try {
    const reportType = req.query.type || 'overview';
    
    switch (reportType) {
      case 'user-growth':
        // Get user growth over time
        const userGrowth = await User.aggregate([
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]);
        
        res.json({ userGrowth });
        break;
        
      case 'popular-genres':
        // Get popular genres
        const popularGenres = await Book.aggregate([
          {
            $group: {
              _id: '$genre',
              count: { $sum: 1 }
            }
          },
          { $sort: { count: -1 } },
          { $limit: 10 }
        ]);
        
        res.json({ popularGenres });
        break;
        
      case 'transaction-volume':
        // Get transaction volume over time
        const transactionVolume = await Transaction.aggregate([
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m', date: '$transactionDate' } },
              count: { $sum: 1 },
              totalAmount: { $sum: '$price' }
            }
          },
          { $sort: { _id: 1 } }
        ]);
        
        res.json({ transactionVolume });
        break;
        
      case 'geographic-distribution':
        // Get geographic distribution of users
        const geographicDistribution = await User.aggregate([
          { $match: { 'personalInfo.location.district': { $ne: '' } } },
          {
            $group: {
              _id: '$personalInfo.location.district',
              count: { $sum: 1 }
            }
          },
          { $sort: { count: -1 } }
        ]);
        
        res.json({ geographicDistribution });
        break;
        
      default:
        // Overview report
        const totalUsers = await User.countDocuments();
        const totalBookshops = await User.countDocuments({ accountType: 'bookshop' });
        const totalBooks = await Book.countDocuments();
        const totalTransactions = await Transaction.countDocuments();
        const totalBookClubs = await BookClub.countDocuments();
        const totalReviews = await Review.countDocuments();
        
        const totalRevenue = await Transaction.aggregate([
          { $match: { type: 'purchase', paymentStatus: 'paid' } },
          { $group: { _id: null, total: { $sum: '$price' } } }
        ]);
        
        const recentActivity = await Transaction.find()
          .populate('book borrower owner', 'username')
          .sort({ transactionDate: -1 })
          .limit(5);
        
        res.json({
          overview: {
            totalUsers,
            totalBookshops,
            totalBooks,
            totalTransactions,
            totalBookClubs,
            totalReviews,
            totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0
          },
          recentActivity
        });
    }
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;