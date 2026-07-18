const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const dealerSchema = new mongoose.Schema(
  {
    dealerName: {
      type: String,
      required: [true, 'Dealer name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    village: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    map: {
      type: String, // Embedded map iframe or coordinates
      default: '',
    },
    workingHours: {
      type: String, // e.g. "9:00 AM - 6:00 PM (Mon-Sat)"
      default: '9:00 AM - 6:00 PM (Mon-Sat)',
    },
    services: [
      {
        type: String, // e.g. "Sales", "Service", "Spare Parts"
      },
    ],
    ratings: {
      type: Number,
      default: 0,
    },
    reviews: [reviewSchema],
    brandsAuthorized: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Brand',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Method to recalculate ratings
dealerSchema.methods.calculateAverageRating = function () {
  if (this.reviews.length === 0) {
    this.ratings = 0;
  } else {
    const sum = this.reviews.reduce((acc, rev) => acc + rev.rating, 0);
    this.ratings = Math.round((sum / this.reviews.length) * 10) / 10;
  }
  return this.ratings;
};

module.exports = mongoose.model('Dealer', dealerSchema);
