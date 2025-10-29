
import React from 'react';

interface FeatureCardProps {
  title: string;
  children: React.ReactNode;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ title, children }) => {
  return (
    <div className="bg-gray-800 bg-opacity-60 rounded-2xl shadow-2xl p-6 md:p-8 h-full flex flex-col backdrop-blur-sm border border-gray-700">
      <h2 className="text-3xl font-bold text-white mb-6 border-b-2 border-purple-500 pb-3">{title}</h2>
      <div className="flex-grow flex flex-col">
        {children}
      </div>
    </div>
  );
};

export default FeatureCard;
