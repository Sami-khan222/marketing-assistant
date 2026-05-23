import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = ({ productId }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [productId]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/products/${productId}/dashboard`);
      setData(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to load dashboard: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { product, insights } = data;

  return (
    <div className="space-y-6">
      {/* Product Info Card */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-4">📊 Marketing Dashboard</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Brand</p>
            <p className="font-semibold text-lg">{product.brandName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Target Audience</p>
            <p className="font-semibold">{product.targetAudience}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-600">Product Description</p>
            <p className="text-gray-700">{product.productDescription}</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-sm opacity-90">Total Content Generated</p>
          <p className="text-4xl font-bold mt-2">{insights.totalContent}</p>
          <p className="text-sm mt-2 opacity-90">pieces of content</p>
        </div>
        
        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <p className="text-sm opacity-90">Creative Ideas</p>
          <p className="text-4xl font-bold mt-2">{insights.totalCreativeIdeas}</p>
          <p className="text-sm mt-2 opacity-90">ready to execute</p>
        </div>
        
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-sm opacity-90">AI Analysis Complete</p>
          <p className="text-2xl font-bold mt-2">{insights.analysis.category}</p>
          <p className="text-sm mt-2 opacity-90">{insights.analysis.brandTone} tone</p>
        </div>
      </div>

      {/* Top Hashtags */}
      {insights.topHashtags.length > 0 && (
        <div className="card">
          <h3 className="font-bold text-lg mb-3">🔥 Top Performing Hashtags</h3>
          <div className="flex flex-wrap gap-2">
            {insights.topHashtags.map((tag, idx) => (
              <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Recent Content */}
      <div className="card">
        <h3 className="font-bold text-lg mb-4">📝 Recent Generated Content</h3>
        {insights.recentContent.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No content generated yet. Start generating!</p>
        ) : (
          <div className="space-y-3">
            {insights.recentContent.map((item, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-semibold text-blue-600 uppercase">{item.type}</span>
                  <span className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-gray-700">{item.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;