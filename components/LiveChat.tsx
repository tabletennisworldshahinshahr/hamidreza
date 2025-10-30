import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob as GenAIBlob } from '@google/genai';
import { encode, decode, decodeAudioData } from '../utils/audioUtils.ts';
import FeatureCard from './FeatureCard.tsx';
import { GEMINI_API_KEY } from '../config.ts';

type Status = 'IDLE' | 'LISTENING' | 'CONNECTING' | 'ERROR';

const LiveChat: React.FC = () => {
    const [status, setStatus] = useState<Status>('IDLE');
    const [error, setError] = useState('');
    const [transcripts, setTranscripts] = useState<{user: string, model: string}[]>([]);
    const [currentInput, setCurrentInput] = useState('');
    const [currentOutput, setCurrentOutput] = useState('');
    
    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    const stopConversation = useCallback(() => {
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close()).catch(console.error);
            sessionPromiseRef.current = null;
        }
        
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }

        if(inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
           inputAudioContextRef.current.close().catch(console.error);
           inputAudioContextRef.current = null;
        }
        
        if(outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
           outputAudioContextRef.current.close().catch(console.error);
           outputAudioContextRef.current = null;
        }

        audioSourcesRef.current.forEach(source => {
            try {
                source.stop();
            } catch (e) {
                // Ignore errors if source already stopped
            }
        });
        audioSourcesRef.current.clear();
        nextStartTimeRef.current = 0;

        setStatus('IDLE');
    }, []);
    
    const startConversation = async () => {
        setStatus('CONNECTING');
        setError('');
        
        if (!outputAudioContextRef.current || outputAudioContextRef.current.state === 'closed') {
            outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        if (!inputAudioContextRef.current || inputAudioContextRef.current.state === 'closed') {
            inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        }
        outputAudioContextRef.current.resume();

        const outputAudioContext = outputAudioContextRef.current;
        const inputAudioContext = inputAudioContextRef.current;
        let localCurrentInput = '';
        let localCurrentOutput = '';

        try {
            const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
            streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setStatus('LISTENING');
                        const source = inputAudioContext.createMediaStreamSource(streamRef.current!);
                        scriptProcessorRef.current = inputAudioContext.createScriptProcessor(4096, 1, 1);
                        scriptProcessorRef.current.onaudioprocess = (event) => {
                            const inputData = event.inputBuffer.getChannelData(0);
                            const pcmBlob: GenAIBlob = {
                                data: encode(new Uint8Array(new Int16Array(inputData.map(x => x * 32768)).buffer)),
                                mimeType: 'audio/pcm;rate=16000',
                            };
                            sessionPromiseRef.current?.then((session) => session.sendRealtimeInput({ media: pcmBlob }));
                        };
                        source.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(inputAudioContext.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        // Handle audio playback
                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (audioData) {
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
                            const audioBuffer = await decodeAudioData(decode(audioData), outputAudioContext, 24000, 1);
                            const source = outputAudioContext.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContext.destination);
                            source.addEventListener('ended', () => audioSourcesRef.current.delete(source));
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            audioSourcesRef.current.add(source);
                        }

                        // Handle transcriptions
                        if (message.serverContent?.inputTranscription) {
                            localCurrentInput += message.serverContent.inputTranscription.text;
                            setCurrentInput(localCurrentInput);
                        }
                        if (message.serverContent?.outputTranscription) {
                            localCurrentOutput += message.serverContent.outputTranscription.text;
                            setCurrentOutput(localCurrentOutput);
                        }
                        if (message.serverContent?.turnComplete) {
                            setTranscripts(prev => [...prev, {user: localCurrentInput, model: localCurrentOutput}]);
                            localCurrentInput = '';
                            localCurrentOutput = '';
                            setCurrentInput('');
                            setCurrentOutput('');
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Live session error:', e);
                        setError('A connection error occurred. Please check your API key and try again.');
                        setStatus('ERROR');
                        stopConversation();
                    },
                    onclose: () => {
                        stopConversation();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
                }
            });

        } catch (err) {
            console.error("Failed to start conversation:", err);
            setError('Could not start conversation. Please check microphone permissions.');
            setStatus('ERROR');
            stopConversation();
        }
    };
    
    useEffect(() => {
        return () => stopConversation();
    }, [stopConversation]);

    return (
        <FeatureCard title="Live Conversation">
            <div className="flex flex-col h-full">
                <div className="flex-1 bg-gray-900 p-4 rounded-lg overflow-y-auto space-y-4">
                    {transcripts.map((t, i) => (
                        <div key={i}>
                            <p><span className="font-bold text-purple-400">You:</span> {t.user}</p>
                            <p><span className="font-bold text-cyan-400">Model:</span> {t.model}</p>
                        </div>
                    ))}
                     {(currentInput || currentOutput) && (
                        <div>
                            {currentInput && <p><span className="font-bold text-purple-400">You:</span> {currentInput}</p>}
                            {currentOutput && <p><span className="font-bold text-cyan-400">Model:</span> {currentOutput}</p>}
                        </div>
                     )}
                </div>
                <div className="mt-4 flex flex-col items-center justify-center gap-4">
                    <button
                        onClick={status === 'LISTENING' ? stopConversation : startConversation}
                        disabled={status === 'CONNECTING'}
                        className={`px-8 py-4 rounded-full text-lg font-semibold transition flex items-center gap-2 ${status === 'LISTENING' ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-600 hover:bg-purple-700'} disabled:bg-gray-500`}
                    >
                        {status === 'LISTENING' ? 'Stop Conversation' : 'Start Conversation'}
                    </button>
                    <p className="text-sm text-gray-400">Status: {status}</p>
                    {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
                </div>
            </div>
        </FeatureCard>
    );
};

export default LiveChat;