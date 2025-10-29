
import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { fileToBase64 } from '../utils/audioUtils.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';

type AspectRatio = '16:9' | '9:16';
type LoadingState = {
  active: boolean;
  message: string;
}

const VideoGenerator: React.FC = () => {
  const [hasApiKey, setHasApiKey] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState<LoadingState>({active: false, message: ''});
  const [error, setError] = useState('');

  const checkApiKey = useCallback(async () => {
    // @ts-ignore
    if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
      setHasApiKey(true);
    } else {
      setHasApiKey(false);
    }
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  const selectApiKey = async () => {
    // @ts-ignore
    await window.aistudio.openSelectKey();
    // Assume success to avoid race condition
    setHasApiKey(true);
  };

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
    setLoading({active: true, message: 'Initializing video generation...'});
    setError('');
    setVideoUrl('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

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
        const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await response.blob();
        setVideoUrl(URL.createObjectURL(blob));
      } else {
          throw new Error("Video generation completed, but no download link was found.")
      }
    } catch (err: any) {
      console.error('Error generating video:', err);
      let errorMessage = 'Failed to generate video. Please try again.';
      if (err.message?.includes("Requested entity was not found")) {
        errorMessage = "Your API Key is invalid. Please select a new one.";
        setHasApiKey(false);
      }
      setError(errorMessage);
    } finally {
      setLoading({active: false, message: ''});
    }
  };
  
  if (!hasApiKey) {
    return (
        <FeatureCard title="Video Generation">
            <div className="flex flex-col items-center justify-center h-full text-center">
                <p className="mb-4 text-lg">You need to select an API key to use Veo video generation.</p>
                <p className="mb-6 text-sm text-gray-400">This feature requires billing to be enabled. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-purple-400 underline">Learn more</a>.</p>
                <button onClick={selectApiKey} className="px-6 py-3 bg-purple-600 font-semibold rounded-lg hover:bg-purple-700 transition">
                    Select API Key
                </button>
            </div>
        </FeatureCard>
    )
  }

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
        {error && <p className="text-red-400">{error}</p>}
        {videoUrl && <video src={videoUrl} controls autoPlay loop className="max-w-full max-h-full rounded-md" />}
        {!videoUrl && !error && !loading.active && <p className="text-gray-400">Your generated video will appear here.</p>}
      </div>
    </FeatureCard>
  );
};

export default VideoGenerator;