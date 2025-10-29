import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { fileToBase64 } from '../utils/audioUtils.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { useApiKey } from '../context/ApiKeyContext.tsx';

type AspectRatio = '16:9' | '9:16';
type LoadingState = {
  active: boolean;
  message: string;
}

const VideoGenerator: React.FC = () => {
  const { apiKey } = useApiKey();
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState<LoadingState>({active: false, message: ''});
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setImageUrl(URL.createObjectURL(file));
      setVideoUrl('');
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !image) {
        setError("Please provide a prompt and/or an image.");
        return;
    }
    if (!apiKey) {
        setError('API Key is not set. Please reset and enter your API key.');
        return;
    }
    setLoading({active: true, message: 'Initializing video generation...'});
    setError('');
    setVideoUrl('');

    try {
      const ai = new GoogleGenAI({ apiKey });

      const imagePayload = image ? {
          imageBytes: await fileToBase64(image),
          mimeType: image.type,
      } : undefined;

      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        image: imagePayload,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio,
        }
      });

      setLoading({active: true, message: 'Video is processing. This may take a few minutes...'});

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        setLoading({active: true, message: 'Still processing, please wait...'});
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      setLoading({active: true, message: 'Finalizing video...'});
      
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(`${downloadLink}&key=${apiKey}`);
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
      } else {
          throw new Error("Video generation completed, but no download link was found.")
      }
    } catch (err: any) {
      console.error('Error generating video:', err);
      setError('Failed to generate video. Please check your API key and try again.');
    } finally {
      setLoading({active: false, message: ''});
    }
  };

  return (
    <FeatureCard title="Video Generation">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="file" accept="image/*" onChange={handleFileChange} className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
             {imageUrl && <div className="bg-gray-900 rounded-lg p-2 flex items-center justify-center"><img src={imageUrl} alt="Starting Frame" className="max-h-24 object-contain rounded-md" /></div>}
        </div>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe the video..." className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg" rows={3}/>
        <div>
          <label className="block mb-2 text-sm font-medium text-gray-300">Aspect Ratio</label>
          <div className="flex gap-2">
            <button onClick={() => setAspectRatio('16:9')} className={`px-4 py-2 rounded-lg ${aspectRatio === '16:9' ? 'bg-purple-600' : 'bg-gray-600'}`}>16:9 (Landscape)</button>
            <button onClick={() => setAspectRatio('9:16')} className={`px-4 py-2 rounded-lg ${aspectRatio === '9:16' ? 'bg-purple-600' : 'bg-gray-600'}`}>9:16 (Portrait)</button>
          </div>
        </div>
        <button onClick={handleGenerate} disabled={loading.active} className="w-full py-3 bg-purple-600 font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 flex items-center justify-center">
          {loading.active ? <><Spinner /><span className="ml-2">{loading.message}</span></> : 'Generate Video'}
        </button>
      </div>

      <div className="mt-6 flex-1 flex items-center justify-center bg-gray-900 rounded-lg p-4 min-h-[300px]">
        {loading.active && !videoUrl && <div className="text-center"><Spinner /><p className="mt-2 text-gray-300">{loading.message}</p></div>}
        {error && <p className="text-red-400">{error}</p>}
        {videoUrl && <video src={videoUrl} controls autoPlay loop className="max-w-full max-h-full rounded-md" />}
        {!videoUrl && !error && !loading.active && <p className="text-gray-400">Your generated video will appear here.</p>}
      </div>
    </FeatureCard>
  );
};

export default VideoGenerator;
