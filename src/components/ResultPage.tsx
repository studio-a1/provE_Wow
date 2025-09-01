
import React, { useState, useEffect } from 'react';
import { PlayIcon, StopIcon } from './IconComponents';

interface ResultPageProps {
  imageUrls: string[];
  onReset: () => void;
}

const ResultPage: React.FC<ResultPageProps> = ({ imageUrls, onReset }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isAnimating) {
      interval = setInterval(() => {
        setCurrentIndex(prevIndex => (prevIndex + 1) % imageUrls.length);
      }, 2000); // Change image every 2 seconds
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isAnimating, imageUrls.length]);

  return (
    <div className="w-full flex flex-col items-center gap-8 animate-fade-in">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
        Aqui está o seu novo visual!
      </h2>
      
      {isAnimating ? (
        <div className="w-full max-w-xl relative">
          <div className="aspect-[3/4] bg-slate-800/50 p-2 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/50">
            <img 
              key={currentIndex}
              src={imageUrls[currentIndex]} 
              alt={`Look gerado por IA - Visualização ${currentIndex + 1}`} 
              className="w-full h-full object-cover rounded-lg animate-fade-in-fast"
            />
          </div>
          <p className="text-center mt-2 text-slate-400 font-medium">
              {currentIndex === 0 ? 'Frente' : 'Costas'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
          {imageUrls.map((url, index) => (
            <div key={index} className="flex flex-col items-center">
              <div className="bg-slate-800/50 p-2 rounded-2xl border border-slate-700 shadow-2xl shadow-slate-950/50">
                <img 
                  src={url} 
                  alt={`Look gerado por IA - ${index === 0 ? 'Frente' : 'Costas'}`} 
                  className="w-full rounded-lg"
                />
              </div>
              <p className="text-center mt-2 text-slate-400 font-medium">
                  {index === 0 ? 'Frente' : 'Costas'}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-4 mt-4">
        <button
          onClick={onReset}
          className="px-8 py-3 text-lg font-bold text-white bg-slate-600 rounded-full shadow-lg shadow-slate-900/50 hover:bg-slate-500 transition-all duration-300 transform hover:scale-105"
        >
          Tentar Novamente
        </button>

        <button
          onClick={() => setIsAnimating(!isAnimating)}
          className="px-8 py-3 text-lg font-bold text-white bg-sky-600 rounded-full shadow-lg shadow-sky-900/50 hover:bg-sky-500 transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
        >
          {isAnimating ? <StopIcon /> : <PlayIcon />}
          {isAnimating ? 'Parar Animação' : 'Animar Look'}
        </button>
      </div>
    </div>
  );
};

export default ResultPage;