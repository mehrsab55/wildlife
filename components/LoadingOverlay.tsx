
import React from 'react';

interface LoadingOverlayProps {
  message: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="absolute inset-0 bg-white/80 backdrop-blur-xl z-[100] flex flex-col items-center justify-center p-12 text-center space-y-8 animate-in fade-in duration-300">
      <div className="relative">
        <div className="w-20 h-20 bg-emerald-100 rounded-[2rem] rotate-45 animate-pulse"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <i className="fas fa-cloud-upload text-3xl text-emerald-600 animate-bounce"></i>
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-emerald-900 font-black text-xl">{message}</p>
        <div className="flex justify-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce"></span>
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
