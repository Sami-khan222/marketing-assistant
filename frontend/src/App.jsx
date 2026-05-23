import React, { useState, useEffect } from 'react';
import ProductUpload from './components/ProductUpload';
import ContentGenerator from './components/ContentGenerator';
import CreativeSuggestions from './components/CreativeSuggestions';
import Dashboard from './components/Dashboard';

function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [productId, setProductId] = useState(() => {
    return localStorage.getItem('currentProductId') || null;
  });

  useEffect(() => {
    if (productId) {
      localStorage.setItem('currentProductId', productId);
    } else {
      localStorage.removeItem('currentProductId');
    }
  }, [productId]);

  const tabs = [
    { id: 'upload', label: '📤 Upload Product', icon: '📤' },
    { id: 'generate', label: '✨ Generate Content', icon: '✨', requiresProduct: true },
    { id: 'creative', label: '🎬 Creative Ideas', icon: '🎬', requiresProduct: true },
    { id: 'dashboard', label: '📊 Dashboard', icon: '📊', requiresProduct: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              🤖 AI Marketing Assistant
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              Generate engaging marketing content powered by Google Gemini AI
            </p>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => {
              const isDisabled = tab.requiresProduct && !productId;
              return (
                <button
                  key={tab.id}
                  onClick={() => !isDisabled && setActiveTab(tab.id)}
                  disabled={isDisabled}
                  className={`
                    px-4 py-3 text-sm font-medium transition-all duration-200
                    ${activeTab === tab.id 
                      ? 'text-blue-600 border-b-2 border-blue-600' 
                      : 'text-gray-600 hover:text-gray-900 hover:border-b-2 hover:border-gray-300'
                    }
                    ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.icon}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'upload' && (
          <ProductUpload onProductCreated={setProductId} />
        )}
        
        {activeTab === 'generate' && productId && (
          <ContentGenerator productId={productId} />
        )}
        
        {activeTab === 'creative' && productId && (
          <CreativeSuggestions productId={productId} />
        )}
        
        {activeTab === 'dashboard' && productId && (
          <Dashboard productId={productId} />
        )}
        
        {activeTab !== 'upload' && !productId && (
          <div className="text-center py-12">
            <p className="text-gray-600">Please upload a product first to access this feature.</p>
            <button 
              onClick={() => setActiveTab('upload')}
              className="mt-4 btn-primary"
            >
              Upload Product
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;