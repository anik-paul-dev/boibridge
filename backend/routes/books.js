const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Book = require('../models/Book');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Review = require('../models/Review');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// @route   POST api/books
// @desc    Create a new book
// @access  Private
router.post('/', [
  body('title', 'Title is required').not().isEmpty(),
  body('author', 'Author is required').not().isEmpty(),
  body('genre', 'Genre is required').not().isEmpty(),
  body('language', 'Language is required').isIn(['Bengali', 'English', 'Other']),
  body('condition', 'Condition is required').isIn(['Like New', 'Good', 'Acceptable', 'Poor']),
  body('accessPermissions', 'Access permissions are required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    title,
    author,
    isbn,
    genre,
    language,
    publicationYear,
    publisher,
    description,
    condition,
    price,
    negotiable,
    accessPermissions,
    digitalCopy,
    borrowingTerms,
    location,
    tags,
    stockQuantity,
    discount,
    specialOffer
  } = req.body;

  try {
    // Create new book
    const newBook = new Book({
      title,
      author,
      isbn,
      genre,
      language,
      publicationYear,
      publisher,
      description,
      condition,
      price,
      negotiable,
      accessPermissions,
      digitalCopy,
      borrowingTerms,
      location,
      tags,
      stockQuantity,
      discount,
      specialOffer,
      owner: req.user.id
    });

    // Upload cover image if provided
    if (req.body.coverImage) {
      const result = await cloudinary.uploader.upload(req.body.coverImage, {
        folder: 'boibazaar/books',
        transformation: [{ width: 800, height: 1200, crop: 'limit' }]
      });
      newBook.coverImage = result.secure_url;
    }

    // Upload digital copy if provided
    if (digitalCopy && digitalCopy.hasDigitalCopy && digitalCopy.file) {
      const result = await cloudinary.uploader.upload(digitalCopy.file, {
        folder: 'boibazaar/digital-copies',
        resource_type: 'raw'
      });
      newBook.digitalCopy.fileUrl = result.secure_url;
    }

    await newBook.save();

    // Add book to user's books
    const user = await User.findById(req.user.id);
    user.books.push(newBook._id);
    await user.save();

    res.status(201).json(newBook);
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/books
// @desc    Get all books with pagination and filtering
// @access  Public
router.get('/', async (req, res) => {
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
    
    if (req.query.location) {
      filter['location.district'] = req.query.location;
    }
    
    if (req.query.availability) {
      filter.availabilityStatus = req.query.availability;
    }
    
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { author: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }
    
    // Only show available books by default
    if (!req.query.showAll) {
      filter.availabilityStatus = 'Available';
    }

    const books = await Book.find(filter)
      .populate('owner', 'username profilePicture accountType')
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

// @route   GET api/books/:id
// @desc    Get a single book by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('owner', 'username profilePicture accountType personalInfo.location')
      .populate('reviews');
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Increment view count
    book.views += 1;
    await book.save();

    res.json(book);
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT api/books/:id
// @desc    Update a book
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if user is the owner
    if (!book.owner.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to update this book' });
    }

    // Update book fields
    const {
      title,
      author,
      isbn,
      genre,
      language,
      publicationYear,
      publisher,
      description,
      condition,
      price,
      negotiable,
      accessPermissions,
      digitalCopy,
      borrowingTerms,
      location,
      tags,
      stockQuantity,
      discount,
      specialOffer,
      availabilityStatus
    } = req.body;

    // Upload new cover image if provided
    if (req.body.coverImage && req.body.coverImage !== book.coverImage) {
      const result = await cloudinary.uploader.upload(req.body.coverImage, {
        folder: 'boibazaar/books',
        transformation: [{ width: 800, height: 1200, crop: 'limit' }]
      });
      book.coverImage = result.secure_url;
    }

    // Upload new digital copy if provided
    if (digitalCopy && digitalCopy.hasDigitalCopy && digitalCopy.file && digitalCopy.file !== book.digitalCopy.fileUrl) {
      const result = await cloudinary.uploader.upload(digitalCopy.file, {
        folder: 'boibazaar/digital-copies',
        resource_type: 'raw'
      });
      book.digitalCopy.fileUrl = result.secure_url;
    }

    // Update other fields
    book.title = title || book.title;
    book.author = author || book.author;
    book.isbn = isbn || book.isbn;
    book.genre = genre || book.genre;
    book.language = language || book.language;
    book.publicationYear = publicationYear || book.publicationYear;
    book.publisher = publisher || book.publisher;
    book.description = description || book.description;
    book.condition = condition || book.condition;
    book.price = price || book.price;
    book.negotiable = negotiable !== undefined ? negotiable : book.negotiable;
    book.accessPermissions = accessPermissions || book.accessPermissions;
    book.digitalCopy = digitalCopy || book.digitalCopy;
    book.borrowingTerms = borrowingTerms || book.borrowingTerms;
    book.location = location || book.location;
    book.tags = tags || book.tags;
    book.stockQuantity = stockQuantity || book.stockQuantity;
    book.discount = discount || book.discount;
    book.specialOffer = specialOffer || book.specialOffer;
    book.availabilityStatus = availabilityStatus || book.availabilityStatus;

    await book.save();
    
    res.json(book);
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE api/books/:id
// @desc    Delete a book
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if user is the owner
    if (!book.owner.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to delete this book' });
    }

    // Remove book from user's books
    const user = await User.findById(req.user.id);
    user.books = user.books.filter(b => !b.equals(book._id));
    await user.save();

    // Remove book from all reading histories
    const users = await User.find({
      $or: [
        { 'readingHistory.currentlyReading': book._id },
        { 'readingHistory.wantToRead': book._id },
        { 'readingHistory.completed': book._id }
      ]
    });

    users.forEach(async (u) => {
      u.readingHistory.currentlyReading = u.readingHistory.currentlyReading.filter(
        b => !b.equals(book._id)
      );
      u.readingHistory.wantToRead = u.readingHistory.wantToRead.filter(
        b => !b.equals(book._id)
      );
      u.readingHistory.completed = u.readingHistory.completed.filter(
        b => !b.equals(book._id)
      );
      await u.save();
    });

    // Delete associated transactions
    await Transaction.deleteMany({ book: book._id });

    // Delete associated reviews
    await Review.deleteMany({ book: book._id });

    await book.remove();
    
    res.json({ message: 'Book removed' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/books/user/:userId
// @desc    Get books by user ID
// @access  Public
router.get('/user/:userId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const books = await Book.find({ owner: req.params.userId })
      .populate('owner', 'username profilePicture accountType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Book.countDocuments({ owner: req.params.userId });
    
    res.json({
      books,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/books/:id/borrow
// @desc    Request to borrow a book
// @access  Private
router.post('/:id/borrow', [
  body('duration', 'Duration is required').isInt({ min: 1 }),
  body('meetingLocation', 'Meeting location is required').not().isEmpty(),
  body('meetingDate', 'Meeting date is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { duration, meetingLocation, meetingDate, meetingCoordinates, notes } = req.body;

  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if book is available for borrowing
    if (book.availabilityStatus !== 'Available' || !book.accessPermissions.borrow) {
      return res.status(400).json({ message: 'Book is not available for borrowing' });
    }
    
    // Check if user is the owner
    if (book.owner.equals(req.user.id)) {
      return res.status(400).json({ message: 'You cannot borrow your own book' });
    }

    // Calculate due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + duration);

    // Create transaction
    const newTransaction = new Transaction({
      type: 'borrow',
      book: book._id,
      borrower: req.user.id,
      owner: book.owner,
      dueDate,
      meetingLocation,
      meetingCoordinates,
      meetingDate: new Date(meetingDate),
      notes
    });

    await newTransaction.save();

    // Add to borrower's borrowed books
    const borrower = await User.findById(req.user.id);
    borrower.borrowedBooks.push({
      book: book._id,
      dueDate
    });
    await borrower.save();

    // Create notification for owner
    const owner = await User.findById(book.owner);
    owner.notifications.push({
      type: 'borrow_request',
      title: 'New Borrow Request',
      message: `${borrower.username} wants to borrow your book "${book.title}"`,
      sender: req.user.id,
      relatedBook: book._id,
      relatedTransaction: newTransaction._id
    });
    await owner.save();

    res.status(201).json(newTransaction);
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST api/books/:id/buy
// @desc    Request to buy a book
// @access  Private
router.post('/:id/buy', [
  body('meetingLocation', 'Meeting location is required').not().isEmpty(),
  body('meetingDate', 'Meeting date is required').not().isEmpty()
], auth, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { meetingLocation, meetingDate, meetingCoordinates, deliveryMethod, courierDetails, notes } = req.body;

  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if book is available for buying
    if (book.availabilityStatus !== 'Available' || !book.accessPermissions.buy) {
      return res.status(400).json({ message: 'Book is not available for purchase' });
    }
    
    // Check if user is the owner
    if (book.owner.equals(req.user.id)) {
      return res.status(400).json({ message: 'You cannot buy your own book' });
    }

    // Create transaction
    const newTransaction = new Transaction({
      type: 'purchase',
      book: book._id,
      borrower: req.user.id,
      owner: book.owner,
      price: book.price,
      meetingLocation,
      meetingCoordinates,
      meetingDate: new Date(meetingDate),
      deliveryMethod,
      courierDetails,
      notes
    });

    await newTransaction.save();

    // Create notification for owner
    const owner = await User.findById(book.owner);
    const buyer = await User.findById(req.user.id);
    owner.notifications.push({
      type: 'purchase_request',
      title: 'New Purchase Request',
      message: `${buyer.username} wants to buy your book "${book.title}" for ৳${book.price}`,
      sender: req.user.id,
      relatedBook: book._id,
      relatedTransaction: newTransaction._id
    });
    await owner.save();

    res.status(201).json(newTransaction);
  } catch (error) {
    console.error('Buy book error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/books/featured
// @desc    Get featured books
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const books = await Book.find({ isFeatured: true, availabilityStatus: 'Available' })
      .populate('owner', 'username profilePicture accountType')
      .sort({ views: -1 })
      .limit(10);
    
    res.json(books);
  } catch (error) {
    console.error('Get featured books error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET api/books/digital/:id
// @desc    Get digital copy of a book (if permitted)
// @access  Private
router.get('/digital/:id', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    // Check if book has digital copy and read permission
    if (!book.digitalCopy.hasDigitalCopy || !book.accessPermissions.read) {
      return res.status(400).json({ message: 'Digital copy not available for this book' });
    }
    
    // Check if user is the owner or has permission
    if (!book.owner.equals(req.user.id)) {
      // Here you could implement additional permission checks
      // For example, if the user has borrowed the book or purchased it
      return res.status(403).json({ message: 'You do not have permission to access this digital copy' });
    }

    res.json({ fileUrl: book.digitalCopy.fileUrl, fileType: book.digitalCopy.fileType });
  } catch (error) {
    console.error('Get digital copy error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;