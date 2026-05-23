const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Analyze product and generate marketing insights
 */
async function analyzeProduct(brandName, description, targetAudience, imageBuffer = null) {
  try {
    let prompt = `
      You are a marketing expert. Analyze this product and return ONLY valid JSON.
      
      Brand: ${brandName}
      Description: ${description}
      Target Audience: ${targetAudience}
      
      Return JSON object with these exact keys:
      {
        "category": "product category (one word: Beauty, Tech, Fashion, Food, Health, Home, Sports, Education, Entertainment)",
        "brandTone": "recommended tone (Professional, Fun, Luxury, Minimalist, Playful, Edgy, Warm, Authoritative)",
        "audienceInsights": "one sentence about what motivates this audience",
        "platforms": ["2-4 most relevant platforms from: Instagram, TikTok, Facebook, LinkedIn, Twitter, Pinterest, YouTube"]
      }
      
      Only return valid JSON, no other text.
    `;

    let result;
    
    if (imageBuffer) {
      // Multimodal analysis with image
      result = await model.generateContent([
        { text: prompt },
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: imageBuffer.toString('base64')
          }
        }
      ]);
    } else {
      result = await model.generateContent(prompt);
    }
    
    const response = await result.response;
    const text = response.text();
    
    // Clean JSON response
    const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Analysis Error:', error);
    // Fallback response
    return {
      category: "General Product",
      brandTone: "Professional",
      audienceInsights: "Quality-conscious consumers looking for value",
      platforms: ["Instagram", "Facebook"]
    };
  }
}

/**
 * Generate marketing content for social media
 */
async function generateMarketingContent(brandName, description, targetAudience, tone, platform) {
  try {
    const prompt = `
      Generate marketing content for:
      Brand: ${brandName}
      Product: ${description}
      Target Audience: ${targetAudience}
      Tone: ${tone}
      Platform: ${platform}
      
      Return ONLY valid JSON with these exact keys:
      {
        "caption": "${platform} caption (max 150 chars, engaging, use emojis if appropriate for brand)",
        "adCopy": "Ad headline + description (max 200 chars total)",
        "hook": "Attention-grabbing hook (max 60 chars)",
        "cta": "Call to action (e.g., 'Shop Now', 'Learn More', 'Get Started')",
        "hashtags": "5 relevant hashtags as string (e.g., '#brand #product #marketing')"
      }
      
      Only return JSON, no other text.
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Content Generation Error:', error);
    return {
      caption: `✨ Discover ${brandName}! Perfect for ${targetAudience}. Experience quality today! ✨`,
      adCopy: `${brandName} - Quality you can trust. Limited offer!`,
      hook: `You won't believe this! ${brandName} changes everything`,
      cta: "Learn More",
      hashtags: `#${brandName.replace(/\s/g, '')} #Quality #Innovation #New #Trending`
    };
  }
}

/**
 * Generate creative marketing ideas
 */
async function generateCreativeIdeas(brandName, description, targetAudience) {
  try {
    const prompt = `
      Generate creative marketing ideas for:
      Brand: ${brandName}
      Product: ${description}
      Target Audience: ${targetAudience}
      
      Return ONLY valid JSON:
      {
        "reelIdeas": ["Idea 1 (15-30 sec video concept)", "Idea 2", "Idea 3"],
        "carouselIdeas": ["Carousel topic 1 (5-10 slides)", "Topic 2", "Topic 3"],
        "campaignSuggestions": ["Integrated campaign concept 1", "Concept 2"]
      }
      
      Make ideas trendy and actionable. Only return JSON.
    `;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error('Creative Ideas Error:', error);
    return {
      reelIdeas: [
        `Quick unboxing and first impressions of ${brandName}`,
        `Day in the life using ${brandName} products`,
        `Before/after transformation with ${brandName}`
      ],
      carouselIdeas: [
        `5 reasons why ${targetAudience} love ${brandName}`,
        `How to get the most out of your ${brandName}`,
        `Behind the scenes: Making of ${brandName}`
      ],
      campaignSuggestions: [
        `Influencer collaboration campaign with ${targetAudience} creators`,
        `User-generated content challenge featuring ${brandName}`
      ]
    };
  }
}

module.exports = {
  analyzeProduct,
  generateMarketingContent,
  generateCreativeIdeas
};