const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  profilePicture: {
    type: String,
    default: ''
  },
  accountType: {
    type: String,
    enum: ['user', 'bookshop', 'admin'],
    default: 'user'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: {
    type: String
  },
  resetPasswordToken: {
    type: String
  },
  resetPasswordExpires: {
    type: Date
  },
  personalInfo: {
    fullName: {
      type: String,
      default: ''
    },
    phone: {
      type: String,
      default: ''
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
    bio: {
      type: String,
      default: ''
    }
  },
  readingPreferences: {
    favoriteGenres: [{
      type: String
    }],
    preferredLanguages: [{
      type: String,
      enum: ['Bengali', 'English']
    }],
    interests: [{
      type: String
    }]
  },
  books: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book'
  }],
  readingHistory: {
    currentlyReading: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book'
    }],
    wantToRead: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book'
    }],
    completed: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book'
    }]
  },
  borrowedBooks: [{
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book'
    },
    borrowedDate: {
      type: Date,
      default: Date.now
    },
    dueDate: {
      type: Date
    },
    returned: {
      type: Boolean,
      default: false
    },
    returnedDate: {
      type: Date
    }
  }],
  notifications: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notification'
  }],
  joinedBookClubs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BookClub'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Bookshop specific fields
const bookshopSchema = new mongoose.Schema({
  businessInfo: {
    shopName: {
      type: String,
      required: function() {
        return this.accountType === 'bookshop';
      }
    },
    ownerName: {
      type: String,
      default: ''
    },
    address: {
      street: {
        type: String,
        default: ''
      },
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
    website: {
      type: String,
      default: ''
    },
    socialLinks: {
      facebook: String,
      twitter: String,
      instagram: String
    },
    description: {
      type: String,
      default: ''
    },
    businessRegistrationNumber: {
      type: String,
      default: ''
    },
    specializations: [{
      type: String
    }],
    services: [{
      type: String
    }],
    paymentMethods: [{
      type: String
    }],
    businessHours: {
      monday: { open: String, close: String },
      tuesday: { open: String, close: String },
      wednesday: { open: String, close: String },
      thursday: { open: String, close: String },
      friday: { open: String, close: String },
      saturday: { open: String, close: String },
      sunday: { open: String, close: String }
    }
  },
  promotions: [{
    title: String,
    description: String,
    discount: Number,
    validUntil: Date,
    applicableBooks: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book'
    }]
  }],
  loyaltyProgram: {
    enabled: {
      type: Boolean,
      default: false
    },
    pointsPerPurchase: {
      type: Number,
      default: 0
    },
    redemptionRate: {
      type: Number,
      default: 0
    }
  }
});

// Merge schemas
userSchema.add(bookshopSchema);

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);