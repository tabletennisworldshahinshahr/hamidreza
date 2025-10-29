
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useGeolocation } from '../hooks/useGeolocation.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { GroundingChunk } from '../types.ts';

const MapsExplorer: React.FC = () => {
  const { location, error: geoError, loading: geoLoading } = useGeolocation();
  const [query, setQuery] = useState('What good Italian restaurants are nearby?');
  const [result, setResult] = useState('');
  const [sources, setSources] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!query.trim() || !location) {
        setError("Please provide a query. Location is required for this feature.");
        return;
    };
    setLoading(true);
    setError('');
    setResult('');
    setSources([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: query,
        config: {
          tools: [{googleMaps: {}}],
          toolConfig: {
            retrievalConfig: { latLng: location }
          }
        },
      });
      setResult(response.text);
      setSources(response.candidates?.[0]?.groundingMetadata?.groundingChunks || []);
    } catch (err) {
      console.error('Error with Maps grounding:', err);
      setError('An error occurred while fetching information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureCard title="Maps Explorer">
      {geoLoading && <p>Getting your location...</p>}
      {geoError && <p className="text-red-400">Location Error: {geoError}. Please enable location services.</p>}
      
      <div className="flex items-center mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., 'Parks near me with playgrounds'"
          className="flex-1 p-3 bg-gray-700 border border-gray-600 rounded-l-lg"
          disabled={!location}
        />
        <button
          onClick={handleSearch}
          disabled={loading || !location}
          className="px-6 py-3 bg-purple-600 font-semibold rounded-r-lg hover:bg-purple-700 disabled:bg-purple-400"
        >
          {loading ? <Spinner /> : 'Search'}
        </button>
      </div>

      <div className="flex-1 bg-gray-900 rounded-lg p-4 overflow-y-auto">
        <h3 className="text-lg font-semibold mb-2">Results</h3>
        {error && <p className="text-red-400">{error}</p>}
        {result ? <p className="whitespace-pre-wrap">{result}</p> : <p className="text-gray-400">Search results will appear here.</p>}
        
        {sources.length > 0 && (
          <div className="mt-6">
            <h4 className="font-semibold text-purple-300">Sources:</h4>
            <ul className="list-disc list-inside mt-2 space-y-1">
              {sources.map((chunk, index) => (
                chunk.maps && (
                  <li key={index}>
                    <a href={chunk.maps.uri} target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline hover:text-cyan-300">
                      {chunk.maps.title || 'View on Google Maps'}
                    </a>
                  </li>
                )
              ))}
            </ul>
          </div>
        )}
      </div>
    </FeatureCard>
  );
};

export default MapsExplorer;