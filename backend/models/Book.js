const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  isbn: {
    type: String,
    trim: true
  },
  genre: {
    type: String,
    required: true
  },
  language: {
    type: String,
    enum: ['Bengali', 'English', 'Other'],
    required: true
  },
  publicationYear: {
    type: Number
  },
  publisher: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  coverImage: {
    type: String,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  condition: {
    type: String,
    enum: ['Like New', 'Good', 'Acceptable', 'Poor'],
    required: true
  },
  price: {
    type: Number,
    default: 0
  },
  negotiable: {
    type: Boolean,
    default: false
  },
  accessPermissions: {
    read: {
      type: Boolean,
      default: false
    },
    share: {
      type: Boolean,
      default: false
    },
    borrow: {
      type: Boolean,
      default: false
    },
    buy: {
      type: Boolean,
      default: false
    }
  },
  digitalCopy: {
    hasDigitalCopy: {
      type: Boolean,
      default: false
    },
    fileUrl: {
      type: String,
      default: ''
    },
    fileType: {
      type: String,
      enum: ['pdf', 'epub'],
      default: 'pdf'
    }
  },
  availabilityStatus: {
    type: String,
    enum: ['Available', 'Borrowed', 'Sold', 'Reserved'],
    default: 'Available'
  },
  borrowingTerms: {
    maxDuration: {
      type: Number, // in days
      default: 14
    },
    depositRequired: {
      type: Boolean,
      default: false
    },
    depositAmount: {
      type: Number,
      default: 0
    }
  },
  location: {
    district: {
      type: String,
      default: ''
    },
    area: {
      type: String,
      default: ''
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  tags: [{
    type: String
  }],
  isFeatured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  stockQuantity: {
    type: Number,
    default: 1
  },
  discount: {
    type: Number,
    default: 0
  },
  specialOffer: {
    title: String,
    description: String,
    validUntil: Date
  },
  reviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Book', bookSchema);