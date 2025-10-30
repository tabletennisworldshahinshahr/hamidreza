
import React, { useState, useCallback } from 'react';
import { FEATURES, Feature } from './constants.tsx';
import Chat from './components/Chat.tsx';
import ImageGenerator from './components/ImageGenerator.tsx';
import ImageEditor from './components/ImageEditor.tsx';
import VideoGenerator from './components/VideoGenerator.tsx';
import LiveChat from './components/LiveChat.tsx';
import MapsExplorer from './components/MapsExplorer.tsx';
import TextTools from './components/TextTools.tsx';
import ImageAnalyzer from './components/ImageAnalyzer.tsx';
import VideoAnalyzer from './components/VideoAnalyzer.tsx';
import AudioTranscriber from './components/AudioTranscriber.tsx';
import TtsPlayer from './components/TtsPlayer.tsx';

const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<Feature>(Feature.Chat);

  const renderFeature = useCallback(() => {
    switch (activeFeature) {
      case Feature.Chat:
        return <Chat />;
      case Feature.ImageGeneration:
        return <ImageGenerator />;
      case Feature.ImageEditing:
        return <ImageEditor />;
      case Feature.VideoGeneration:
        return <VideoGenerator />;
      case Feature.LiveConversation:
        return <LiveChat />;
      case Feature.MapsExplorer:
        return <MapsExplorer />;
      case Feature.TextTools:
        return <TextTools />;
      case Feature.ImageAnalysis:
        return <ImageAnalyzer />;
      case Feature.VideoAnalysis:
          return <VideoAnalyzer />;
      case Feature.AudioTranscription:
          return <AudioTranscriber />;
      case Feature.TTS:
          return <TtsPlayer />;
      default:
        return <Chat />;
    }
  }, [activeFeature]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 bg-[url('https://img.freepik.com/free-photo/top-view-gamer-elements-with-neon-lights_11504999.jpg')] bg-cover bg-center bg-fixed flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-gray-900 bg-opacity-50 p-4 shrink-0 flex flex-col">
        <div>
          <h1 className="text-2xl font-bold text-white mb-8 text-center">Creative AI Suite</h1>
          <nav className="flex flex-row md:flex-col flex-wrap justify-center gap-2">
            {FEATURES.map(({ key, name, icon }) => (
              <button
                key={key}
                onClick={() => setActiveFeature(key)}
                className={`flex items-center w-full px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeFeature === key
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                {icon}
                <span className="ml-3 font-medium">{name}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {renderFeature()}
      </main>

      {/* Footer */}
      <footer className="fixed bottom-4 right-4 text-white">
        <a 
          href="https://T.me/IAMHamidrreza" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-sm bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600 hover:from-pink-600 hover:to-purple-400 transition-all duration-300"
        >
          Exclusive HMZ made
        </a>
      </footer>
    </div>
  );
};

export default App;