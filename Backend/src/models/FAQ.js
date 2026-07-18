const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Please enter a question'],
      trim: true,
    },
    answer: {
      type: String,
      required: [true, 'Please enter the answer'],
      trim: true,
    },
    category: {
      type: String,
      default: 'General',
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('FAQ', faqSchema);
