const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { analyzeProduct, generateMarketingContent, generateCreativeIdeas } = require('../utils/geminiClient');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and videos are allowed'));
    }
  }
});

// Upload product with AI analysis
router.post('/products', upload.single('media'), async (req, res) => {
  try {
    const { brandName, productDescription, targetAudience } = req.body;
    
    if (!brandName || !productDescription || !targetAudience) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    let imageBuffer = null;
    if (req.file && req.file.mimetype.startsWith('image/')) {
      imageBuffer = fs.readFileSync(req.file.path);
    }
    
    // AI Analysis
    const analysis = await analyzeProduct(
      brandName, 
      productDescription, 
      targetAudience,
      imageBuffer
    );
    
    // Save to database
    const product = new Product({
      brandName,
      productDescription,
      targetAudience,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      aiAnalysis: analysis
    });
    
    await product.save();
    
    // Clean up uploaded file
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(201).json({ 
      success: true, 
      product, 
      analysis 
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate marketing content for a product
router.post('/products/:id/generate', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const { platform = 'Instagram' } = req.body;
    const tone = product.aiAnalysis.brandTone;
    
    const content = await generateMarketingContent(
      product.brandName,
      product.productDescription,
      product.targetAudience,
      tone,
      platform
    );
    
    // Save generated content to database
    const contentTypes = ['caption', 'adCopy', 'hook', 'cta', 'hashtags'];
    for (const type of contentTypes) {
      if (content[type]) {
        product.generatedContent.push({
          type: type,
          content: content[type],
          platform: platform
        });
      }
    }
    await product.save();
    
    res.json({ 
      success: true, 
      content,
      platform 
    });
  } catch (error) {
    console.error('Generate error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Generate creative ideas
router.post('/products/:id/creative', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const ideas = await generateCreativeIdeas(
      product.brandName,
      product.productDescription,
      product.targetAudience
    );
    
    // Save ideas to database
    if (ideas.reelIdeas) {
      ideas.reelIdeas.forEach(idea => {
        product.creativeIdeas.push({ type: 'reel', idea });
      });
    }
    if (ideas.carouselIdeas) {
      ideas.carouselIdeas.forEach(idea => {
        product.creativeIdeas.push({ type: 'carousel', idea });
      });
    }
    if (ideas.campaignSuggestions) {
      ideas.campaignSuggestions.forEach(idea => {
        product.creativeIdeas.push({ type: 'campaign', idea });
      });
    }
    await product.save();
    
    res.json({ 
      success: true, 
      ideas 
    });
  } catch (error) {
    console.error('Creative ideas error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get dashboard data
router.get('/products/:id/dashboard', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Extract hashtags from generated content
    const hashtags = [];
    product.generatedContent.forEach(content => {
      if (content.type === 'hashtags') {
        const found = content.content.match(/#\w+/g);
        if (found) hashtags.push(...found);
      }
    });
    
    const insights = {
      totalContent: product.generatedContent.length,
      totalCreativeIdeas: product.creativeIdeas.length,
      recentContent: product.generatedContent.slice(-5).reverse(),
      topHashtags: [...new Set(hashtags)].slice(0, 10),
      analysis: product.aiAnalysis,
      createdAt: product.createdAt
    };
    
    res.json({ 
      success: true, 
      product: {
        id: product._id,
        brandName: product.brandName,
        productDescription: product.productDescription,
        targetAudience: product.targetAudience,
        imageUrl: product.imageUrl
      },
      insights 
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all products (for listing)
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).limit(50);
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;