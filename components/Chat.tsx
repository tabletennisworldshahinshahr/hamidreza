import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMessage } from '../types.ts';
import FeatureCard from './FeatureCard.tsx';
import Spinner from './Spinner.tsx';
import { GEMINI_API_KEY } from '../config.ts';

const backgroundImageUrl = 'https://img.freepik.com/free-photo/top-view-gamer-elements-with-neon-lights_11504999.jpg';

const ChatComponent: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // API key is now hardcoded as per user request.
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const newChat = ai.chats.create({
      model: 'gemini-2.5-flash',
    });
    setChat(newChat);
    setMessages([{ role: 'model', text: 'Hello! How can I help you today?' }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chat || loading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await chat.sendMessageStream({ message: input });
      let modelResponse = '';
      setMessages(prev => [...prev, { role: 'model', text: '' }]);
      
      for await (const chunk of response) {
        modelResponse += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].text = modelResponse;
          return newMessages;
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please check your API key and try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FeatureCard title="Chat Bot">
      <div 
        className="flex-1 flex flex-col relative rounded-lg overflow-hidden -m-1" 
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${backgroundImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Watermark */}
        <div 
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ fontFamily: "'Orbitron', sans-serif" }}
        >
          <h1 className="text-8xl font-bold text-white opacity-10">
            Mr Creative
          </h1>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 z-10">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-lg p-3 rounded-2xl shadow-md backdrop-blur-md border border-white/10 ${
                  msg.role === 'user' 
                    ? 'bg-purple-600/50' 
                    : 'bg-gray-700/50'
                }`}
              >
                {msg.role === 'model' && msg.text === '' && loading ? <Spinner /> : <p className="text-white whitespace-pre-wrap">{msg.text}</p>}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-black/30 backdrop-blur-sm z-10 mt-auto">
          <div className="flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask me anything..."
              className="flex-1 p-3 bg-gray-700/70 border border-gray-600 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className="px-6 py-3 bg-purple-600 text-white font-semibold rounded-r-lg hover:bg-purple-700 disabled:bg-purple-400 transition"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </FeatureCard>
  );
};

export default ChatComponent;