import React, { useState } from 'react';
import axios from 'axios';

const CreativeSuggestions = ({ productId }) => {
  const [ideas, setIdeas] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateIdeas = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`http://localhost:5000/api/products/${productId}/creative`);
      setIdeas(res.data.ideas);
    } catch (err) {
      console.error(err);
      alert('Failed to generate ideas: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-2xl font-bold mb-2">🎨 AI Creative Studio</h2>
        <p className="text-gray-600 mb-6">Get viral-ready content ideas for your marketing campaigns</p>
        
        <button
          onClick={generateIdeas}
          disabled={loading}
          className="btn-primary w-full md:w-auto px-8 py-3 text-lg disabled:opacity-50"
        >
          {loading ? 'Generating Creative Ideas...' : '✨ Spark Creative Ideas ✨'}
        </button>
      </div>

      {ideas && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Reel Ideas */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🎥</span>
              <h3 className="font-bold text-xl">Reel/TikTok Ideas</h3>
            </div>
            <div className="space-y-3">
              {ideas.reelIdeas?.map((idea, idx) => (
                <div key={idx} className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                  <p className="text-sm font-semibold text-purple-800 mb-1">Idea {idx + 1}</p>
                  <p className="text-gray-700">{idea}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Carousel Ideas */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🖼️</span>
              <h3 className="font-bold text-xl">Carousel Ideas</h3>
            </div>
            <div className="space-y-3">
              {ideas.carouselIdeas?.map((idea, idx) => (
                <div key={idx} className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
                  <p className="text-sm font-semibold text-blue-800 mb-1">Slide Set {idx + 1}</p>
                  <p className="text-gray-700">{idea}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Campaign Ideas */}
          <div className="card md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">📢</span>
              <h3 className="font-bold text-xl">Campaign Concepts</h3>
            </div>
            <div className="space-y-3">
              {ideas.campaignSuggestions?.map((idea, idx) => (
                <div key={idx} className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                  <p className="text-sm font-semibold text-green-800 mb-1">Campaign {idx + 1}</p>
                  <p className="text-gray-700">{idea}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!ideas && !loading && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">Click the button above to generate creative marketing ideas</p>
        </div>
      )}
    </div>
  );
};

export default CreativeSuggestions;