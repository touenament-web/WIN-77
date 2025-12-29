
import React, { useState } from 'react';
import { User, AppNotification } from '../types';
import AviatorGame from './games/AviatorGame';
import ColorTradingGame from './games/ColorTradingGame';
import { Plane, Palette, Trophy, Sparkles, Coins, Gem, Apple, Target, LayoutGrid, Search, Flame } from 'lucide-react';

interface Props {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  darkMode: boolean;
  addNotification: (title: string, message: string, type: AppNotification['type']) => void;
}

interface GameData {
  id: string;
  name: string;
  type: string;
  description: string;
  image: string;
  isHot?: boolean;
  isNew?: boolean;
}

const GameView: React.FC<Props> = ({ user, setUser, darkMode, addNotification }) => {
  const [activeGame, setActiveGame] = useState<'NONE' | 'AVIATOR' | 'COLOR' | 'PLACEHOLDER'>('NONE');
  const [selectedGameName, setSelectedGameName] = useState('');

  const melbetGames: GameData[] = [
    { id: 'mines', name: 'MINES', type: 'STRATEGY', description: 'Avoid the bombs, win big', image: 'https://picsum.photos/seed/mines/400/300', isHot: true },
    { id: 'underover', name: 'UNDER & OVER 7', type: 'DICE', description: 'Classic dice betting', image: 'https://picsum.photos/seed/dice/400/300', isHot: true },
    { id: 'crystal', name: 'CRYSTAL', type: 'MATCH', description: 'Match gems for rewards', image: 'https://picsum.photos/seed/crystal/400/300' },
    { id: 'apple', name: 'APPLE OF FORTUNE', type: 'RISK', description: 'Pick the right apples', image: 'https://picsum.photos/seed/apple/400/300', isHot: true },
    { id: 'dice', name: 'DICE', type: 'LUCK', description: 'Roll to win multipliers', image: 'https://picsum.photos/seed/dice2/400/300' },
    { id: 'fruit', name: 'FRUIT BLAST', type: 'SLOTS', description: 'Fresh wins every spin', image: 'https://picsum.photos/seed/fruit/400/300', isNew: true },
    { id: 'gold', name: 'GOLD WEST', type: 'ADVENTURE', description: 'Hunt for hidden treasure', image: 'https://picsum.photos/seed/gold/400/300' },
    { id: 'penalty', name: 'PENALTY SHOOT', type: 'SPORTS', description: 'Score goals for cash', image: 'https://picsum.photos/seed/football/400/300', isHot: true },
    { id: 'scratch', name: 'SCRATCH CARD', type: 'INSTANT', description: 'Reveal instant prizes', image: 'https://picsum.photos/seed/scratch/400/300' },
    { id: 'wheel', name: 'LUCKY WHEEL', type: 'WHEEL', description: 'Spin to change your life', image: 'https://picsum.photos/seed/wheel/400/300', isHot: true },
    { id: 'ludo', name: 'LUDO PRO', type: 'BOARD', description: 'Compete and win', image: 'https://picsum.photos/seed/ludo/400/300', isNew: true },
    { id: 'circus', name: 'CIRCUS', type: 'ARCADE', description: 'Fun wins under the tent', image: 'https://picsum.photos/seed/circus/400/300' },
  ];

  const simulatePromo = () => {
    addNotification(
      'Super Bonus!', 
      'Get 200% bonus on your next Apple of Fortune session!', 
      'PROMO'
    );
  };

  const handlePlaceholderGame = (name: string) => {
    setSelectedGameName(name);
    setActiveGame('PLACEHOLDER');
  };

  if (activeGame === 'AVIATOR') {
    return <AviatorGame user={user} setUser={setUser} onBack={() => setActiveGame('NONE')} />;
  }

  if (activeGame === 'COLOR') {
    return <ColorTradingGame user={user} setUser={setUser} onBack={() => setActiveGame('NONE')} />;
  }

  if (activeGame === 'PLACEHOLDER') {
    return (
      <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
          <Gamepad2 size={48} className="text-blue-500" />
        </div>
        <h2 className="text-3xl font-black text-white mb-2 uppercase italic">{selectedGameName}</h2>
        <p className="text-slate-400 mb-8 max-w-xs">এই গেমটি বর্তমানে আপডেটের অধীনে রয়েছে। খুব শীঘ্রই এটি লাইভ হবে।</p>
        <button 
          onClick={() => setActiveGame('NONE')}
          className="bg-blue-600 px-8 py-4 rounded-2xl text-white font-black active:scale-95 transition-all"
        >
          BACK TO LOBBY
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Search & Filter Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            type="text" 
            placeholder="Search games..." 
            className="w-full bg-slate-900/50 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold focus:outline-none focus:border-blue-500/50"
          />
        </div>
        <button 
          onClick={simulatePromo}
          className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20"
        >
          <Sparkles size={20} />
        </button>
      </div>

      {/* Main Banner / Featured */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Flame size={20} className="text-orange-500" />
            Featured
          </h2>
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest cursor-pointer hover:underline">See all</span>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          <button 
            onClick={() => setActiveGame('AVIATOR')}
            className="relative overflow-hidden group rounded-[2.5rem] h-56 border border-white/10 shadow-2xl bg-gradient-to-br from-[#0c0d1b] to-[#1a1e36]"
          >
            {/* Red Biplane Image - Fixed as per user screenshot */}
            <div className="absolute inset-0 flex items-center justify-center opacity-40 group-hover:scale-110 transition-transform duration-700 pointer-events-none">
              <img 
                src="https://media.discordapp.net/attachments/1183359677322301470/1211718012351221760/aviator-plane.png" 
                className="w-[80%] h-auto object-contain"
                alt="Aviator Plane"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://i.ibb.co/3sL9vBw/plane.png';
                }}
              />
            </div>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 p-6">
              <div className="flex flex-col items-center">
                 <span className="text-blue-400 text-[10px] font-black tracking-[0.4em] mb-1 uppercase drop-shadow-lg">THE REAL</span>
                 <h3 className="text-5xl font-black text-white italic tracking-tighter mb-4 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]">AVIATOR</h3>
                 <div className="bg-[#2970FF] px-10 py-2.5 rounded-full text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-600/20 active:scale-95 transition-all">
                   PLAY NOW
                 </div>
              </div>
            </div>
            
            {/* Light Flare effect */}
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
          </button>
        </div>
      </div>

      {/* Melbet Style Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white uppercase tracking-wider">Win Games</h2>
          <LayoutGrid size={18} className="text-slate-500" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {melbetGames.map((game) => (
            <button 
              key={game.id}
              onClick={() => handlePlaceholderGame(game.name)}
              className="relative aspect-square rounded-[1.8rem] overflow-hidden bg-slate-900 border border-white/5 group active:scale-95 transition-all shadow-lg"
            >
              <img 
                src={game.image} 
                className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-110 transition-transform duration-500"
                alt={game.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-4 flex flex-col justify-end">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{game.type}</span>
                <h4 className="text-sm font-black text-white leading-tight uppercase italic">{game.name}</h4>
              </div>
              
              {game.isHot && (
                <div className="absolute top-3 left-3 bg-red-600 px-2 py-0.5 rounded-full text-[8px] font-black text-white uppercase tracking-widest shadow-lg">
                  Hot
                </div>
              )}
              {game.isNew && (
                <div className="absolute top-3 left-3 bg-blue-600 px-2 py-0.5 rounded-full text-[8px] font-black text-white uppercase tracking-widest shadow-lg">
                  New
                </div>
              )}
            </button>
          ))}
          
          <button 
            onClick={() => setActiveGame('COLOR')}
            className="relative aspect-square rounded-[1.8rem] overflow-hidden bg-slate-900 border border-indigo-500/30 group active:scale-95 transition-all shadow-xl shadow-indigo-500/5"
          >
            <img 
              src="https://picsum.photos/seed/color_trade/400/400" 
              className="absolute inset-0 w-full h-full object-cover opacity-60"
              alt="Color Trade"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-indigo-950 via-indigo-950/40 to-transparent p-4 flex flex-col justify-end">
              <span className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-0.5">Prediction</span>
              <h4 className="text-sm font-black text-white leading-tight uppercase italic">COLOR TRADE</h4>
            </div>
            <div className="absolute top-3 right-3 flex gap-1 bg-black/40 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
               <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
               <span className="text-[8px] font-black text-white uppercase tracking-tighter">Live</span>
            </div>
          </button>
        </div>
      </div>

      {/* Challenge / Promo Area */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-[2.5rem] flex items-center gap-5 shadow-2xl">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Trophy size={100} />
        </div>
        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
          <Trophy className="text-white" size={36} />
        </div>
        <div className="relative z-10">
          <h4 className="text-white font-black text-base uppercase italic leading-none mb-1">Weekly Challenge!</h4>
          <p className="text-blue-100 text-[11px] font-medium leading-relaxed">
            Reach <span className="text-white font-black">100x</span> on Aviator to win <span className="text-yellow-400 font-black">৳5,000</span> extra bonus. 
          </p>
          <div className="mt-3 bg-white/10 rounded-full h-1.5 w-full overflow-hidden">
             <div className="bg-white h-full w-[45%] rounded-full shadow-[0_0_15px_white]"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Internal icon dependency fix for placeholder view
const Gamepad2 = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="6" y1="12" x2="10" y2="12"></line>
    <line x1="8" y1="10" x2="8" y2="14"></line>
    <line x1="15" y1="13" x2="15.01" y2="13"></line>
    <line x1="18" y1="11" x2="18.01" y2="11"></line>
    <rect x="2" y="6" width="20" height="12" rx="2"></rect>
  </svg>
);

export default GameView;
