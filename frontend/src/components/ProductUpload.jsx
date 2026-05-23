import React, { useState } from 'react';
import axios from 'axios';

const ProductUpload = ({ onProductCreated }) => {
  const [formData, setFormData] = useState({
    brandName: '',
    productDescription: '',
    targetAudience: ''
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const data = new FormData();
    data.append('brandName', formData.brandName);
    data.append('productDescription', formData.productDescription);
    data.append('targetAudience', formData.targetAudience);
    if (file) data.append('media', file);

    try {
      const res = await axios.post('http://localhost:5000/api/products', data);
      onProductCreated(res.data.product._id);
      setAnalysis(res.data.analysis);
      
      setTimeout(() => {
        document.getElementById('analysis-results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      console.error(err);
      alert('Upload failed: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-2xl font-bold mb-2">Launch Your Campaign</h2>
        <p className="text-gray-600 mb-6">Enter your product details and let AI analyze your marketing potential</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand Name *</label>
            <input
              type="text"
              placeholder="e.g., Nike, Apple, Starbucks"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={formData.brandName}
              onChange={e => setFormData({...formData, brandName: e.target.value})}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Description *</label>
            <textarea
              placeholder="Describe your product in detail..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="4"
              value={formData.productDescription}
              onChange={e => setFormData({...formData, productDescription: e.target.value})}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience *</label>
            <input
              type="text"
              placeholder="e.g., Gen Z gamers, Working professionals aged 25-35, Luxury shoppers"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={formData.targetAudience}
              onChange={e => setFormData({...formData, targetAudience: e.target.value})}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Media (Optional)</label>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={e => setFile(e.target.files[0])}
              className="w-full p-2 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="text-xs text-gray-500 mt-1">Upload product image or video for better AI analysis</p>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing with AI...
              </span>
            ) : 'Upload & Analyze'}
          </button>
        </form>
      </div>

      {analysis && (
        <div id="analysis-results" className="card border-2 border-blue-200 bg-blue-50">
          <h3 className="text-xl font-bold mb-4 text-blue-900">🎯 AI Analysis Results</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Product Category</p>
              <p className="font-semibold text-lg">{analysis.category}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Recommended Tone</p>
              <p className="font-semibold text-lg">{analysis.brandTone}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Audience Insight</p>
              <p className="font-semibold">{analysis.audienceInsights}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Recommended Platforms</p>
              <div className="flex flex-wrap gap-2 mt-1">
                {analysis.platforms?.map(platform => (
                  <span key={platform} className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm font-medium">
                    {platform}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductUpload;