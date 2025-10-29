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
import { useApiKey } from './context/ApiKeyContext.tsx';
import ApiKeyModal from './components/ApiKeyModal.tsx';

const LogOutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;

const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<Feature>(Feature.Chat);
  const { isApiKeySet, setApiKey } = useApiKey();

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

  if (!isApiKeySet) {
    return <ApiKeyModal />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 flex flex-col md:flex-row">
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
        <div className="mt-auto pt-4">
           <button
              onClick={() => setApiKey(null)}
              className="flex items-center justify-center w-full px-4 py-3 rounded-lg transition-all duration-200 text-gray-400 hover:bg-red-800 hover:text-white"
            >
              <LogOutIcon />
              <span className="ml-3 font-medium">Reset API Key</span>
            </button>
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
