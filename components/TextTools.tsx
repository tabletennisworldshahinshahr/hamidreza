import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { useApiKey } from '../context/ApiKeyContext.tsx';

type Mode = 'fast' | 'complex';

const TextTools: React.FC = () => {
  const [mode, setMode] = useState<Mode>('fast');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { apiKey } = useApiKey();

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    if (!apiKey) {
      setError('API Key is not set. Please reset and enter your API key.');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');

    try {
      const ai = new GoogleGenAI({ apiKey });
      const model = mode === 'fast' ? 'gemini-flash-lite-latest' : 'gemini-2.5-pro';
      const config = mode === 'complex' ? { thinkingConfig: { thinkingBudget: 32768 } } : {};

      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: config
      });
      setResult(response.text);

    } catch (err) {
      console.error('Error generating text:', err);
      setError('An error occurred. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureCard title="Text Tools">
      <div className="mb-4">
        <p className="text-gray-300 mb-2">Select a mode based on your needs.</p>
        <div className="flex gap-4 p-1 bg-gray-700 rounded-lg">
          <button onClick={() => setMode('fast')} className={`flex-1 py-2 rounded-md transition ${mode === 'fast' ? 'bg-purple-600' : ''}`}>Fast & Efficient</button>
          <button onClick={() => setMode('complex')} className={`flex-1 py-2 rounded-md transition ${mode === 'complex' ? 'bg-purple-600' : ''}`}>Complex & In-Depth</button>
        </div>
        <p className="text-sm text-gray-400 mt-2">
            {mode === 'fast' ? 'Uses Gemini Flash Lite for quick tasks.' : 'Uses Gemini 2.5 Pro with Thinking Mode for complex reasoning.'}
        </p>
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Enter your prompt here..."
        className="w-full flex-1 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white resize-none"
        rows={8}
      />
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="w-full mt-4 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition flex items-center justify-center"
      >
        {loading ? <Spinner /> : 'Generate'}
      </button>

      {(result || error) && (
        <div className="mt-6 p-4 bg-gray-900 rounded-lg flex-1 overflow-y-auto">
          <h3 className="text-lg font-semibold mb-2">Result:</h3>
          {error && <p className="text-red-400">{error}</p>}
          {result && <p className="text-gray-200 whitespace-pre-wrap">{result}</p>}
        </div>
      )}
    </FeatureCard>
  );
};

export default TextTools;
