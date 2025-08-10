const mongoose = require('mongoose');

const bookClubSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'member'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: true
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
    isOnline: {
      type: Boolean,
      default: true
    }
  },
  currentBook: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book'
  },
  readingSchedule: [{
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book'
    },
    startDate: Date,
    endDate: Date,
    discussionDate: Date
  }],
  meetings: [{
    title: String,
    description: String,
    date: Date,
    location: {
      type: String,
      default: 'Online'
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    isOnline: {
      type: Boolean,
      default: true
    },
    meetingLink: String
  }],
  rules: {
    type: String,
    default: ''
  },
  coverImage: {
    type: String,
    default: ''
  },
  tags: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('BookClub', bookClubSchema);