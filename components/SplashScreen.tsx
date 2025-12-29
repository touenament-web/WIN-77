
import React, { useEffect, useState } from 'react';

interface Props {
  onComplete: () => void;
}

const SplashScreen: React.FC<Props> = ({ onComplete }) => {
  const [dots, setDots] = useState(0);

  useEffect(() => {
    const dotInterval = setInterval(() => {
      setDots(prev => (prev < 5 ? prev + 1 : prev));
    }, 400);

    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => {
      clearInterval(dotInterval);
      clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-[9999]">
      <div className="text-6xl font-bold bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent mb-8 animate-pulse">
        Win 77
      </div>
      <div className="relative w-48 h-1 bg-white/10 rounded-full overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-500 ease-out"
          style={{ width: `${(dots / 5) * 100}%` }}
        />
      </div>
      <div className="mt-4 flex gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div 
            key={i} 
            className={`w-3 h-3 rounded-full transition-all duration-300 ${dots >= i ? 'bg-blue-500 scale-110' : 'bg-slate-700'}`}
          />
        ))}
      </div>
      <p className="mt-8 text-slate-400 text-sm animate-bounce">Loading Experience...</p>
    </div>
  );
};

export default SplashScreen;
