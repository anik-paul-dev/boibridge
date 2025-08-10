const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');
const Notification = require('../models/Notification');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @route   GET api/transactions
// @desc    Get user transactions
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const type = req.query.type; // 'borrow', 'purchase', or 'all'
    
    let filter = {
      $or: [
        { borrower: req.user.id },
        { owner: req.user.id }
      ]
    };
    
    if (type && type !== 'all') {
      filter.type = type;
    }
    
    const transactions = await Transaction.find(filter)
      .populate('book borrower owner', 'username profilePicture')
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

// @route   GET api/transactions/:id
// @desc    Get a single transaction by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('book borrower owner', 'username profilePicture personalInfo.location');
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    // Check if user is part of the transaction
    if (!transaction.borrower.equals(req.user.id) && !transaction.owner.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to view this transaction' });
    }
    
    res.json(transaction);
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/transactions/:id/status
// @desc    Update transaction status
// @access  Private
router.put('/:id/status', [
  body('status', 'Status is required').isIn(['accepted', 'rejected', 'completed', 'cancelled'])
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { status } = req.body;

  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    // Check if user is the owner
    if (!transaction.owner.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to update this transaction' });
    }
    
    // Check if transaction is still pending
    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: 'Transaction is no longer pending' });
    }
    
    // Update transaction status
    transaction.status = status;
    
    // Update book availability if transaction is accepted
    if (status === 'accepted') {
      const book = await Book.findById(transaction.book);
      
      if (transaction.type === 'borrow') {
        book.availabilityStatus = 'Borrowed';
      } else if (transaction.type === 'purchase') {
        book.availabilityStatus = 'Sold';
      }
      
      await book.save();
    }
    
    await transaction.save();
    
    // Create notification for borrower
    const borrower = await User.findById(transaction.borrower);
    const book = await Book.findById(transaction.book);
    const owner = await User.findById(req.user.id);
    
    let notificationType, title, message;
    
    if (status === 'accepted') {
      notificationType = transaction.type === 'borrow' ? 'borrow_accepted' : 'purchase_accepted';
      title = transaction.type === 'borrow' ? 'Borrow Request Accepted' : 'Purchase Request Accepted';
      message = `${owner.username} has accepted your ${transaction.type === 'borrow' ? 'borrow' : 'purchase'} request for "${book.title}"`;
    } else if (status === 'rejected') {
      notificationType = transaction.type === 'borrow' ? 'borrow_rejected' : 'purchase_rejected';
      title = transaction.type === 'borrow' ? 'Borrow Request Rejected' : 'Purchase Request Rejected';
      message = `${owner.username} has rejected your ${transaction.type === 'borrow' ? 'borrow' : 'purchase'} request for "${book.title}"`;
    }
    
    borrower.notifications.push({
      type: notificationType,
      title,
      message,
      sender: req.user.id,
      relatedBook: book._id,
      relatedTransaction: transaction._id
    });
    
    await borrower.save();
    
    res.json(transaction);
  } catch (error) {
    console.error('Update transaction status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/transactions/:id/payment
// @desc    Process payment for a transaction
// @access  Private
router.post('/:id/payment', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    // Check if user is the borrower
    if (!transaction.borrower.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to pay for this transaction' });
    }
    
    // Check if transaction is accepted and payment is pending
    if (transaction.status !== 'accepted' || transaction.paymentStatus !== 'pending') {
      return res.status(400).json({ message: 'Transaction is not ready for payment' });
    }
    
    // Check if transaction type is purchase
    if (transaction.type !== 'purchase') {
      return res.status(400).json({ message: 'Payment is only required for purchase transactions' });
    }
    
    // Create payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(transaction.price * 100), // Convert to cents
      currency: 'bdt',
      metadata: {
        transactionId: transaction._id.toString(),
        bookId: transaction.book.toString(),
        borrowerId: transaction.borrower.toString(),
        ownerId: transaction.owner.toString()
      }
    });
    
    res.json({
      clientSecret: paymentIntent.client_secret,
      amount: transaction.price,
      currency: 'bdt'
    });
  } catch (error) {
    console.error('Process payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/transactions/payment/webhook
// @desc    Handle Stripe payment webhook
// @access  Public
router.post('/payment/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      const transactionId = paymentIntent.metadata.transactionId;
      
      try {
        // Update transaction payment status
        const transaction = await Transaction.findById(transactionId);
        
        if (transaction) {
          transaction.paymentStatus = 'paid';
          transaction.paymentId = paymentIntent.id;
          await transaction.save();
          
          // Create notification for owner
          const borrower = await User.findById(transaction.borrower);
          const book = await Book.findById(transaction.book);
          const owner = await User.findById(transaction.owner);
          
          owner.notifications.push({
            type: 'system_notification',
            title: 'Payment Received',
            message: `${borrower.username} has paid ৳${transaction.price} for "${book.title}"`,
            relatedBook: book._id,
            relatedTransaction: transaction._id
          });
          
          await owner.save();
        }
      } catch (error) {
        console.error('Error updating transaction after payment:', error);
      }
      break;
      
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      const failedTransactionId = failedPayment.metadata.transactionId;
      
      try {
        // Update transaction payment status
        const transaction = await Transaction.findById(failedTransactionId);
        
        if (transaction) {
          transaction.paymentStatus = 'pending';
          await transaction.save();
          
          // Create notification for borrower
          const borrower = await User.findById(transaction.borrower);
          const book = await Book.findById(transaction.book);
          
          borrower.notifications.push({
            type: 'system_notification',
            title: 'Payment Failed',
            message: `Your payment for "${book.title}" failed. Please try again.`,
            relatedBook: book._id,
            relatedTransaction: transaction._id
          });
          
          await borrower.save();
        }
      } catch (error) {
        console.error('Error updating transaction after failed payment:', error);
      }
      break;
      
    default:
      console.log(`Unhandled event type ${event.type}`);
  }
  
  res.json({ received: true });
});

// @route   PUT api/transactions/:id/return
// @desc    Mark a borrowed book as returned
// @access  Private
router.put('/:id/return', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    // Check if user is the borrower
    if (!transaction.borrower.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to return this book' });
    }
    
    // Check if transaction is a borrow transaction
    if (transaction.type !== 'borrow') {
      return res.status(400).json({ message: 'This is not a borrow transaction' });
    }
    
    // Check if transaction is accepted and not already returned
    if (transaction.status !== 'accepted' || transaction.returnDate) {
      return res.status(400).json({ message: 'Book cannot be returned' });
    }
    
    // Update transaction
    transaction.returnDate = new Date();
    transaction.status = 'completed';
    await transaction.save();
    
    // Update book availability
    const book = await Book.findById(transaction.book);
    book.availabilityStatus = 'Available';
    await book.save();
    
    // Update user's borrowed books
    const user = await User.findById(req.user.id);
    const borrowedBook = user.borrowedBooks.find(b => b.book.equals(book._id) && !b.returned);
    
    if (borrowedBook) {
      borrowedBook.returned = true;
      borrowedBook.returnedDate = new Date();
      await user.save();
    }
    
    // Create notification for owner
    const owner = await User.findById(transaction.owner);
    owner.notifications.push({
      type: 'system_notification',
      title: 'Book Returned',
      message: `${user.username} has returned "${book.title}"`,
      sender: req.user.id,
      relatedBook: book._id,
      relatedTransaction: transaction._id
    });
    
    await owner.save();
    
    res.json(transaction);
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/transactions/:id/review
// @desc    Add a review to a completed transaction
// @access  Private
router.post('/:id/review', [
  body('rating', 'Rating is required').isInt({ min: 1, max: 5 }),
  body('content', 'Review content is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { rating, title, content } = req.body;

  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    // Check if user is the borrower
    if (!transaction.borrower.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to review this transaction' });
    }
    
    // Check if transaction is completed
    if (transaction.status !== 'completed') {
      return res.status(400).json({ message: 'Cannot review an incomplete transaction' });
    }
    
    // Check if transaction already has a review
    if (transaction.review) {
      return res.status(400).json({ message: 'Transaction already has a review' });
    }
    
    // Create review
    const Review = require('../models/Review');
    const newReview = new Review({
      book: transaction.book,
      user: req.user.id,
      rating,
      title,
      content
    });
    
    await newReview.save();
    
    // Update transaction
    transaction.review = newReview._id;
    transaction.rating = rating;
    await transaction.save();
    
    // Update book's average rating
    const book = await Book.findById(transaction.book);
    const reviews = await Review.find({ book: book._id });
    
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      book.averageRating = totalRating / reviews.length;
      await book.save();
    }
    
    // Create notification for owner
    const owner = await User.findById(transaction.owner);
    owner.notifications.push({
      type: 'system_notification',
      title: 'New Review',
      message: `${req.user.username} has left a ${rating}-star review for "${book.title}"`,
      sender: req.user.id,
      relatedBook: book._id,
      relatedTransaction: transaction._id
    });
    
    await owner.save();
    
    res.status(201).json(newReview);
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;