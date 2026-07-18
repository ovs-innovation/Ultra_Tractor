const mongoose = require('mongoose');

const tractorSchema = new mongoose.Schema(
  {
    modelName: {
      type: String,
      required: [true, 'Model name is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    category: {
      type: String,
      default: 'Utility Tractor',
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: [true, 'Brand is required'],
    },
    series: {
      type: String,
      trim: true,
    },
    variant: {
      type: String,
      trim: true,
    },
    horsepower: {
      type: Number,
      required: [true, 'Horsepower is required'],
    },
    engineCC: {
      type: Number,
    },
    ptoHP: {
      type: Number,
    },
    cylinders: {
      type: Number,
    },
    transmission: {
      type: String,
      trim: true,
    },
    gearbox: {
      type: String,
      trim: true,
    },
    clutch: {
      type: String,
      trim: true,
    },
    steering: {
      type: String,
      trim: true,
    },
    brakes: {
      type: String,
      trim: true,
    },
    liftCapacity: {
      type: Number, // in kg
    },
    fuelTank: {
      type: Number, // in Liters
    },
    hydraulics: {
      type: String,
      trim: true,
    },
    groundClearance: {
      type: Number, // in mm
    },
    wheelbase: {
      type: Number, // in mm
    },
    weight: {
      type: Number, // in kg
    },
    turningRadius: {
      type: Number, // in mm
    },
    frontTyres: {
      type: String,
      trim: true,
    },
    rearTyres: {
      type: String,
      trim: true,
    },
    warranty: {
      type: String, // e.g. "6 Years or 6000 Hours"
      trim: true,
    },
    price: {
      type: Number, // in Lakhs/Rupees (we'll store actual values, e.g. 550000)
      required: [true, 'Price is required'],
    },
    onRoadPrice: {
      type: Number,
    },
    emi: {
      type: Number, // monthly EMI estimate
    },
    overview: {
      type: String,
      trim: true,
    },
    features: [
      {
        type: String,
      },
    ],
    specifications: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    applications: [
      {
        type: String,
      },
    ],
    suitableCrops: [
      {
        type: String,
      },
    ],
    pros: [
      {
        type: String,
      },
    ],
    cons: [
      {
        type: String,
      },
    ],
    colors: [
      {
        type: String,
      },
    ],
    gallery: [
      {
        type: String,
      },
    ],
    thumbnail: {
      type: String,
      default: '',
    },
    brochurePdf: {
      type: String,
      default: '',
    },
    videoUrl: {
      type: String,
      default: '',
    },
    popular: {
      type: Boolean,
      default: false,
    },
    latest: {
      type: Boolean,
      default: false,
    },
    upcoming: {
      type: Boolean,
      default: false,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    seoTitle: {
      type: String,
      trim: true,
    },
    seoDescription: {
      type: String,
      trim: true,
    },
    seoKeywords: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'Trash'],
      default: 'Published',
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Slug and Category generation hooks
tractorSchema.pre('save', function (next) {
  if (this.isModified('modelName')) {
    this.slug = this.modelName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  }

  // Derive Category based on horsepower and specifications
  if (this.isModified('horsepower') || !this.category) {
    if (this.horsepower < 25) {
      this.category = 'Mini Tractor';
    } else if (this.horsepower >= 50) {
      this.category = '4WD Tractor';
    } else {
      this.category = 'Utility Tractor';
    }
  }

  // Auto calculate estimated EMI if not provided (approx 1.5% of price per month as mock)
  if (!this.emi && this.price) {
    this.emi = Math.round((this.price * 0.015) * 100) / 100;
  }

  next();
});

// Index for full-text search
tractorSchema.index({ modelName: 'text', overview: 'text', series: 'text' });

module.exports = mongoose.model('Tractor', tractorSchema);
