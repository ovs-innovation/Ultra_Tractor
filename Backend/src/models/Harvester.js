const mongoose = require('mongoose');

const harvesterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Harvester name is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    type: {
      type: String,
      required: [true, 'Harvester type is required'],
      enum: [
        'Combine Harvester',
        'Mini Harvester',
        'Rice Harvester',
        'Wheat Harvester',
        'Sugarcane Harvester',
      ],
    },
    brand: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
    },
    horsepower: {
      type: Number,
      required: [true, 'Horsepower is required'],
    },
    description: {
      type: String,
      trim: true,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    gallery: [
      {
        type: String,
      },
    ],
    specifications: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ['Draft', 'Published'],
      default: 'Published',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

harvesterSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  next();
});

module.exports = mongoose.model('Harvester', harvesterSchema);
