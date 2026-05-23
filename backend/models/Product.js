const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  brandName: {
    type: String,
    required: true,
    trim: true
  },
  productDescription: {
    type: String,
    required: true
  },
  targetAudience: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    default: null
  },
  videoUrl: {
    type: String,
    default: null
  },
  aiAnalysis: {
    category: String,
    brandTone: String,
    audienceInsights: String,
    platforms: [String]
  },
  generatedContent: [{
    type: {
      type: String,
      enum: ['caption', 'adCopy', 'hook', 'cta', 'hashtags']
    },
    content: String,
    platform: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  creativeIdeas: [{
    type: {
      type: String,
      enum: ['reel', 'carousel', 'campaign']
    },
    idea: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Product', productSchema);