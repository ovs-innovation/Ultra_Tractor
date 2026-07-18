const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Enquiry type is required'],
      enum: [
        'Get Best Price',
        'Book Demo',
        'Request Callback',
        'Finance Enquiry',
        'Insurance Enquiry',
        'Dealer Enquiry',
        'Download Brochure',
        'Contact Dealer',
        'General',
      ],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    state: {
      type: String,
      trim: true,
    },
    district: {
      type: String,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
      // Ref is dynamic, can be resolved using referenceType
      refPath: 'referenceType',
    },
    referenceType: {
      type: String,
      required: false,
      enum: ['Tractor', 'Implement', 'Harvester', 'Dealer', 'General'],
      default: 'General',
    },
    status: {
      type: String,
      enum: ['Pending', 'Contacted', 'In Progress', 'Closed'],
      default: 'Pending',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
