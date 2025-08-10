const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Review = require('../models/Review');
const Book = require('../models/Book');
const User = require('../models/User');

// @route   GET api/reviews/book/:bookId
// @desc    Get reviews for a book
// @access  Public
router.get('/book/:bookId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const reviews = await Review.find({ book: req.params.bookId })
      .populate('user', 'username profilePicture')
      .populate('comments.user', 'username profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Review.countDocuments({ book: req.params.bookId });
    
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

// @route   GET api/reviews/user/:userId
// @desc    Get reviews by a user
// @access  Public
router.get('/user/:userId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const reviews = await Review.find({ user: req.params.userId })
      .populate('book', 'title author coverImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Review.countDocuments({ user: req.params.userId });
    
    res.json({
      reviews,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/reviews
// @desc    Create a new review
// @access  Private
router.post('/', [
  body('book', 'Book ID is required').not().isEmpty(),
  body('rating', 'Rating is required').isInt({ min: 1, max: 5 }),
  body('content', 'Content is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { book, rating, title, content } = req.body;

  try {
    // Check if book exists
    const bookExists = await Book.findById(book);
    if (!bookExists) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if user already reviewed this book
    const existingReview = await Review.findOne({ book, user: req.user.id });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this book' });
    }
    
    // Create new review
    const newReview = new Review({
      book,
      user: req.user.id,
      rating,
      title,
      content
    });
    
    await newReview.save();
    
    // Update book's average rating
    const reviews = await Review.find({ book });
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      bookExists.averageRating = totalRating / reviews.length;
      await bookExists.save();
    }
    
    // Create notification for book owner
    const owner = await User.findById(bookExists.owner);
    const reviewer = await User.findById(req.user.id);
    
    owner.notifications.push({
      type: 'system_notification',
      title: 'New Review',
      message: `${reviewer.username} has left a ${rating}-star review for "${bookExists.title}"`,
      sender: req.user.id,
      relatedBook: book
    });
    
    await owner.save();
    
    res.status(201).json(newReview);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/reviews/:id
// @desc    Update a review
// @access  Private
router.put('/:id', [
  body('rating', 'Rating is required').isInt({ min: 1, max: 5 }),
  body('content', 'Content is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { rating, title, content } = req.body;

  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check if user is the author
    if (!review.user.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }
    
    // Update review
    review.rating = rating;
    review.title = title || review.title;
    review.content = content;
    
    await review.save();
    
    // Update book's average rating
    const book = await Book.findById(review.book);
    const reviews = await Review.find({ book: review.book });
    
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      book.averageRating = totalRating / reviews.length;
      await book.save();
    }
    
    res.json(review);
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/reviews/:id
// @desc    Delete a review
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check if user is the author
    if (!review.user.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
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
    
    res.json({ message: 'Review removed' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/reviews/:id/like
// @desc    Like a review
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check if user already liked this review
    const alreadyLiked = review.likes.includes(req.user.id);
    
    if (alreadyLiked) {
      // Unlike
      review.likes = review.likes.filter(like => !like.equals(req.user.id));
    } else {
      // Like
      review.likes.push(req.user.id);
    }
    
    await review.save();
    
    res.json({
      liked: !alreadyLiked,
      likesCount: review.likes.length
    });
  } catch (error) {
    console.error('Like review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/reviews/:id/comment
// @desc    Add a comment to a review
// @access  Private
router.post('/:id/comment', [
  body('content', 'Content is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { content } = req.body;

  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Add comment
    review.comments.push({
      user: req.user.id,
      content
    });
    
    await review.save();
    
    // Create notification for review author
    const reviewAuthor = await User.findById(review.user);
    const commenter = await User.findById(req.user.id);
    
    // Don't notify if user is commenting on their own review
    if (!review.user.equals(req.user.id)) {
      reviewAuthor.notifications.push({
        type: 'system_notification',
        title: 'New Comment',
        message: `${commenter.username} commented on your review`,
        sender: req.user.id
      });
      
      await reviewAuthor.save();
    }
    
    res.status(201).json(review);
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;