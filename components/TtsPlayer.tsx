import React, { useState, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { decode, decodeAudioData } from '../utils/audioUtils.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { useApiKey } from '../context/ApiKeyContext.tsx';

const TtsPlayer: React.FC = () => {
    const [text, setText] = useState('Hello, welcome to the Creative AI Suite!');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const audioContextRef = useRef<AudioContext | null>(null);
    const { apiKey } = useApiKey();

    const handleGenerateSpeech = async () => {
        if (!text.trim()) return;
        if (!apiKey) {
            setError('API Key is not set. Please reset and enter your API key.');
            return;
        }
        setLoading(true);
        setError('');

        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const audioContext = audioContextRef.current;
        
        try {
            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: `Say with a friendly tone: ${text}` }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: 'Kore' },
                        },
                    },
                },
            });

            const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
                await audioContext.resume(); // Ensure context is running
                const audioBuffer = await decodeAudioData(
                    decode(base64Audio),
                    audioContext,
                    24000,
                    1,
                );
                const source = audioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(audioContext.destination);
                source.start();
            } else {
                throw new Error("No audio data received from API.");
            }
        } catch (err) {
            console.error("Error generating speech:", err);
            setError("Failed to generate speech. Please check your API key and try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <FeatureCard title="Text to Speech">
            <div className="flex flex-col gap-4 h-full">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter text to convert to speech..."
                    className="w-full flex-1 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white resize-none"
                    rows={10}
                />
                <button
                    onClick={handleGenerateSpeech}
                    disabled={loading}
                    className="w-full py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-purple-400 transition flex items-center justify-center"
                >
                    {loading ? <Spinner /> : 'Generate & Play Speech'}
                </button>
                {error && <p className="text-red-400 text-center mt-2">{error}</p>}
            </div>
        </FeatureCard>
    );
};

export default TtsPlayer;
