const mongoose = require('mongoose');

const implementSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Implement name is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    type: {
      type: String,
      required: [true, 'Implement type is required'],
      enum: [
        'Rotavator',
        'Cultivator',
        'Plough',
        'Disc Harrow',
        'Seed Drill',
        'Happy Seeder',
        'Mulcher',
        'Baler',
        'Sprayer',
        'Trailer',
        'Power Tiller',
        'Loader',
        'Post Hole Digger',
        'Subsoiler',
      ],
    },
    brand: {
      type: String, // String brand name or could ref Brand
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
    },
    horsepowerRequired: {
      type: String, // e.g. "35 - 50 HP"
      required: [true, 'Required horsepower range is required'],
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

implementSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }
  next();
});

module.exports = mongoose.model('Implement', implementSchema);
