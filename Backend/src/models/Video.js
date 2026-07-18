const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please enter video title'],
      trim: true,
    },
    youtubeUrl: {
      type: String,
      required: [true, 'Please enter YouTube URL'],
      trim: true,
    },
    youtubeId: {
      type: String,
      trim: true,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: 'General',
    },
    description: {
      type: String,
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Published', 'Draft'],
      default: 'Published',
    },
  },
  {
    timestamps: true,
  }
);

// Auto-extract YouTube ID from URL before save
videoSchema.pre('save', function (next) {
  if (this.isModified('youtubeUrl')) {
    const match = this.youtubeUrl.match(
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i
    );
    if (match) {
      this.youtubeId = match[1];
      if (!this.thumbnail) {
        this.thumbnail = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
      }
    }
  }
  next();
});

module.exports = mongoose.model('Video', videoSchema);
