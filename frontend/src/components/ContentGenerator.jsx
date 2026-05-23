import React, { useState } from 'react';
import axios from 'axios';

const ContentGenerator = ({ productId }) => {
  const [platform, setPlatform] = useState('Instagram');
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);

  const platforms = ['Instagram', 'Facebook', 'TikTok', 'LinkedIn', 'Twitter', 'Pinterest'];

  const generateContent = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`http://localhost:5000/api/products/${productId}/generate`, { platform });
      setContent(res.data.content);
    } catch (err) {
      console.error(err);
      alert('Generation failed: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const contentCards = content ? [
    { title: '📝 Caption', key: 'caption', icon: '📝', color: 'blue' },
    { title: '💰 Ad Copy', key: 'adCopy', icon: '💰', color: 'green' },
    { title: '🎣 Hook', key: 'hook', icon: '🎣', color: 'orange' },
    { title: '⚡ Call to Action', key: 'cta', icon: '⚡', color: 'purple' },
    { title: '#️⃣ Hashtags', key: 'hashtags', icon: '#️⃣', color: 'pink' }
  ] : [];

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-2xl font-bold mb-2">AI Content Generator</h2>
        <p className="text-gray-600 mb-6">Generate platform-optimized marketing content instantly</p>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <select
            value={platform}
            onChange={e => setPlatform(e.target.value)}
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {platforms.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          
          <button
            onClick={generateContent}
            disabled={loading}
            className="btn-primary px-6 py-3 disabled:opacity-50"
          >
            {loading ? 'Generating...' : `Generate ${platform} Content`}
          </button>
        </div>
      </div>

      {content && (
        <div className="space-y-4">
          {contentCards.map((card) => (
            <div key={card.key} className={`card border-l-4 border-${card.color}-500`}>
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-lg">{card.title}</h3>
                <button
                  onClick={() => copyToClipboard(content[card.key])}
                  className="text-gray-400 hover:text-gray-600 text-sm"
                >
                  📋 Copy
                </button>
              </div>
              <p className="text-gray-800">{content[card.key]}</p>
            </div>
          ))}
        </div>
      )}

      {!content && !loading && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">Click "Generate Content" to create marketing copy for your product</p>
        </div>
      )}
    </div>
  );
};

export default ContentGenerator;