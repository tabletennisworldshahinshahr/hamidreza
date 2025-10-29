import React, { useState } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { fileToBase64 } from '../utils/audioUtils.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { useApiKey } from '../context/ApiKeyContext.tsx';

const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState('');
  const [editedImageUrl, setEditedImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { apiKey } = useApiKey();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setOriginalImage(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setEditedImageUrl('');
    }
  };

  const handleEdit = async () => {
    if (!prompt.trim() || !originalImage) {
        setError("Please upload an image and provide an editing prompt.");
        return;
    }
     if (!apiKey) {
      setError('API Key is not set. Please reset and enter your API key.');
      return;
    }
    setLoading(true);
    setError('');
    setEditedImageUrl('');

    try {
      const base64Data = await fileToBase64(originalImage);
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType: originalImage.type } },
            { text: prompt },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes = part.inlineData.data;
          setEditedImageUrl(`data:${part.inlineData.mimeType};base64,${base64ImageBytes}`);
        }
      }

    } catch (err) {
      console.error('Error editing image:', err);
      setError('Failed to edit image. Please check your API key and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureCard title="Image Editing">
      <div className="flex flex-col gap-4 mb-4">
        <input type="file" accept="image/*" onChange={handleFileChange} className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your edits (e.g., 'add a retro filter')..."
          className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
          rows={2}
        />
        <button
          onClick={handleEdit}
          disabled={loading || !originalImage}
          className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition flex items-center justify-center"
        >
          {loading ? <Spinner /> : 'Apply Edits'}
        </button>
      </div>

      {error && <p className="text-red-400 text-center mb-4">{error}</p>}

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gray-900 rounded-lg p-4 flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold mb-2">Original</h3>
          {originalImageUrl ? <img src={originalImageUrl} alt="Original" className="max-w-full max-h-full object-contain rounded-md" /> : <p className="text-gray-400">Upload an image to start.</p>}
        </div>
        <div className="bg-gray-900 rounded-lg p-4 flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold mb-2">Edited</h3>
          {loading && <Spinner />}
          {editedImageUrl && !loading && <img src={editedImageUrl} alt="Edited" className="max-w-full max-h-full object-contain rounded-md" />}
          {!editedImageUrl && !loading && <p className="text-gray-400">Your edited image will appear here.</p>}
        </div>
      </div>
    </FeatureCard>
  );
};

export default ImageEditor;
