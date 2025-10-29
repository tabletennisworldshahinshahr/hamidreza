import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { fileToBase64 } from '../utils/audioUtils.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { useApiKey } from '../context/ApiKeyContext.tsx';

const AudioTranscriber: React.FC = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [transcription, setTranscription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const { apiKey } = useApiKey();

    const handleStartRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };
            mediaRecorderRef.current.onstop = handleTranscribe;
            audioChunksRef.current = [];
            mediaRecorderRef.current.start();
            setIsRecording(true);
            setTranscription('');
            setError('');
        } catch (err) {
            console.error("Error accessing microphone:", err);
            setError("Could not access microphone. Please check permissions.");
        }
    };

    const handleStopRecording = () => {
        if (mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            // Stop mic stream
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            setIsRecording(false);
            setLoading(true);
        }
    };
    
    const handleTranscribe = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        if (audioBlob.size === 0) {
            setLoading(false);
            return;
        }
        if (!apiKey) {
            setError('API Key is not set. Please reset and enter your API key.');
            setLoading(false);
            return;
        }

        try {
            const base64Data = await fileToBase64(new File([audioBlob], "audio.webm"));
            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: {
                    parts: [
                        { inlineData: { data: base64Data, mimeType: 'audio/webm' } },
                        { text: "Transcribe this audio." }
                    ]
                }
            });
            setTranscription(response.text);
        } catch (err) {
            console.error("Error transcribing audio:", err);
            setError("Failed to transcribe audio. Please check your API key and try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <FeatureCard title="Audio Transcription">
            <div className="flex flex-col items-center justify-center gap-6 h-full">
                <button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    className={`px-8 py-4 rounded-full text-lg font-semibold transition flex items-center gap-2 ${isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-600 hover:bg-purple-700'}`}
                >
                    {isRecording ? 'Stop Recording' : 'Start Recording'}
                </button>
                
                {error && <p className="text-red-400 text-center">{error}</p>}
                
                <div className="w-full flex-1 bg-gray-900 rounded-lg p-4 mt-4 overflow-y-auto">
                    <h3 className="text-lg font-semibold mb-2">Transcription:</h3>
                     {loading && <div className="flex justify-center"><Spinner /></div>}
                    <p className="text-gray-200 whitespace-pre-wrap">
                        {transcription || (!loading && 'Your transcribed text will appear here.')}
                    </p>
                </div>
            </div>
        </FeatureCard>
    );
};

export default AudioTranscriber;
