
import React, { useState } from 'react';
import FeatureCard from './FeatureCard.tsx';

const VideoAnalyzer: React.FC = () => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setVideoFile(file);
            setVideoUrl(URL.createObjectURL(file));
        }
    };

    return (
        <FeatureCard title="Video Analysis">
            <div className="flex flex-col gap-6 h-full text-center">
                <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-md" role="alert">
                    <p className="font-bold">Feature Demonstration</p>
                    <p>Direct video file analysis with `@google/genai` requires uploading the file to a compatible service and providing a URI. This UI demonstrates the intended user workflow.</p>
                </div>

                <div className="flex-1 bg-gray-900 rounded-lg p-4 flex items-center justify-center min-h-[250px]">
                    {videoUrl ? (
                        <video src={videoUrl} controls className="max-w-full max-h-full rounded-md" />
                    ) : (
                        <p className="text-gray-400">Upload a video to begin.</p>
                    )}
                </div>

                <input 
                    type="file" 
                    accept="video/*" 
                    onChange={handleFileChange} 
                    className="self-center file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                />

                <textarea
                    placeholder="Ask something about the video..."
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                    rows={2}
                />
                
                <button
                    disabled={!videoFile}
                    className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition flex items-center justify-center"
                    onClick={() => alert('Video analysis API call is not implemented in this demo.')}
                >
                    Analyze Video (Demo)
                </button>

                <div className="flex-1 bg-gray-900 rounded-lg p-4 overflow-y-auto">
                    <h3 className="text-lg font-semibold mb-2 text-left">Analysis Results</h3>
                    <p className="text-gray-400 text-left">Video analysis from Gemini 2.5 Pro will appear here.</p>
                </div>
            </div>
        </FeatureCard>
    );
};

export default VideoAnalyzer;