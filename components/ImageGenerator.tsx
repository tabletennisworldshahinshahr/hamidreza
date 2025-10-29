import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { useApiKey } from '../context/ApiKeyContext.tsx';

type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { apiKey } = useApiKey();

  const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    if (!apiKey) {
      setError('API Key is not set. Please reset and enter your API key.');
      return;
    }
    setLoading(true);
    setError('');
    setImageUrl('');

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio,
        },
      });
      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      setImageUrl(`data:image/jpeg;base64,${base64ImageBytes}`);
    } catch (err) {
      console.error('Error generating image:', err);
      setError('Failed to generate image. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureCard title="Image Generation">
      <div className="flex flex-col gap-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the image you want to create..."
          className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
          rows={3}
        />
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-300">Aspect Ratio</label>
          <div className="flex flex-wrap gap-2">
            {aspectRatios.map(ratio => (
              <button key={ratio} onClick={() => setAspectRatio(ratio)} className={`px-4 py-2 text-sm rounded-lg transition ${aspectRatio === ratio ? 'bg-purple-600' : 'bg-gray-600 hover:bg-gray-500'}`}>
                {ratio}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition flex items-center justify-center"
        >
          {loading ? <Spinner /> : 'Generate Image'}
        </button>
      </div>

      <div className="mt-6 flex-1 flex items-center justify-center bg-gray-900 rounded-lg p-4 min-h-[300px]">
        {loading && <Spinner />}
        {error && <p className="text-red-400">{error}</p>}
        {imageUrl && !loading && <img src={imageUrl} alt="Generated" className="max-w-full max-h-full object-contain rounded-md" />}
        {!imageUrl && !error && !loading && <p className="text-gray-400">Your generated image will appear here.</p>}
      </div>
    </FeatureCard>
  );
};

export default ImageGenerator;
