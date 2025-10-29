import React, { useState } from 'react';
import { useApiKey } from '../context/ApiKeyContext.tsx';

const ApiKeyModal: React.FC = () => {
  const [inputKey, setInputKey] = useState('');
  const { setApiKey } = useApiKey();

  const handleSave = () => {
    if (inputKey.trim()) {
      setApiKey(inputKey.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-95 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-md w-full text-center border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">Enter Your Gemini API Key</h2>
        <p className="text-gray-400 mb-6">
          To use this application, you need to provide your own Google Gemini API key.
          Your key will be stored locally in your browser and will not be sent to any server.
        </p>
        <input
          type="password"
          value={inputKey}
          onChange={(e) => setInputKey(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSave()}
          placeholder="Enter your API key"
          className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
        />
        <button
          onClick={handleSave}
          className="w-full mt-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition"
          disabled={!inputKey.trim()}
        >
          Save and Continue
        </button>
         <p className="text-xs text-gray-500 mt-4">
            You can get your API key from{' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-purple-400 underline hover:text-purple-300">
                Google AI Studio
            </a>.
        </p>
      </div>
    </div>
  );
};

export default ApiKeyModal;
