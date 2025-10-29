import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { fileToBase64 } from '../utils/audioUtils.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { useApiKey } from '../context/ApiKeyContext.tsx';

const ImageAnalyzer: React.FC = () => {
  const [prompt, setPrompt] = useState('Describe this image in detail.');
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { apiKey } = useApiKey();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImageUrl(URL.createObjectURL(file));
      setAnalysis('');
    }
  };

  const handleAnalyze = async () => {
    if (!prompt.trim() || !image) {
        setError("Please upload an image and provide a prompt.");
        return;
    }
    if (!apiKey) {
      setError('API Key is not set. Please reset and enter your API key.');
      return;
    }
    setLoading(true);
    setError('');
    setAnalysis('');

    try {
      const base64Data = await fileToBase64(image);
      const ai = new GoogleGenAI({ apiKey });

      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: {
              parts: [
                  { inlineData: { data: base64Data, mimeType: image.type } },
                  { text: prompt }
              ]
          }
      });
      
      setAnalysis(response.text);

    } catch (err) {
      console.error('Error analyzing image:', err);
      setError('Failed to analyze image. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureCard title="Image Analysis">
        <div className="flex flex-col md:flex-row gap-6 h-full">
            <div className="md:w-1/2 flex flex-col gap-4">
                <div className="flex-1 bg-gray-900 rounded-lg p-4 flex items-center justify-center min-h-[200px]">
                     {imageUrl ? <img src={imageUrl} alt="Uploaded" className="max-w-full max-h-full object-contain rounded-md" /> : <p className="text-gray-400">Upload an image to analyze.</p>}
                </div>
                <input type="file" accept="image/*" onChange={handleFileChange} className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
                 <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="What should I look for in the image?"
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                    rows={2}
                />
                <button
                    onClick={handleAnalyze}
                    disabled={loading || !image}
                    className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition flex items-center justify-center"
                >
                    {loading ? <Spinner /> : 'Analyze Image'}
                </button>
            </div>
            <div className="md:w-1/2 flex flex-col">
                <div className="flex-1 bg-gray-900 rounded-lg p-4 overflow-y-auto">
                    <h3 className="text-lg font-semibold mb-2">Analysis</h3>
                    {loading && <Spinner />}
                    {error && <p className="text-red-400">{error}</p>}
                    {analysis && !loading && <p className="text-gray-200 whitespace-pre-wrap">{analysis}</p>}
                    {!analysis && !loading && !error && <p className="text-gray-400">Analysis results will appear here.</p>}
                </div>
            </div>
        </div>
    </FeatureCard>
  );
};

export default ImageAnalyzer;
