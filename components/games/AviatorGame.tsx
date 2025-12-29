
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { User, BetRecord } from '../../types';
import { ArrowLeft, Volume2, VolumeX, Plane, Users, Zap, Plus, Minus, HelpCircle, Bell, CheckCircle2, XCircle, Clock as ClockIcon } from 'lucide-react';

interface Props {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  onBack: () => void;
}

interface SimulatedBet {
  id: string;
  user: string;
  amount: number;
  cashoutAt: number;
  payout: number | null;
  hasCashedOut: boolean;
}

const AviatorGame: React.FC<Props> = ({ user, setUser, onBack }) => {
  const [multiplier, setMultiplier] = useState(1.0);
  const [isFlying, setIsFlying] = useState(false);
  const [isCrashed, setIsCrashed] = useState(false);
  const [history, setHistory] = useState<number[]>([1.26, 1.00, 1.86, 17.62, 1.79]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [nextGameTimer, setNextGameTimer] = useState(0);
  const [activeTab, setActiveTab] = useState<'CURRENT' | 'MY' | 'TOP'>('CURRENT');
  const [winMessage, setWinMessage] = useState<string | null>(null);
  const [liveBets, setLiveBets] = useState<SimulatedBet[]>([]);
  const [totalBetCount, setTotalBetCount] = useState(0);
  const [userBetHistory, setUserBetHistory] = useState<BetRecord[]>([]);

  // Single Betting State
  const [bet1, setBet1] = useState({ amount: 40, autoCashout: false, autoCashoutValue: 2.0, isPlaced: false, hasCashedOut: false });

  const crashPoint = useRef(1.0);
  const gameLoop = useRef<number | null>(null);
  const startTime = useRef(0);

  const generateSimulatedBets = useCallback(() => {
    const names = ['Ar***n', 'Sa***m', 'Ra***u', 'Me***i', 'Ab***r', 'Ka***m', 'Su***l', 'Ta***r', 'Ni***l', 'Ro***t', 'Fa***m', 'Ha***n'];
    const amounts = [10, 20, 50, 100, 200, 500, 1000, 2000, 3000];
    const bets: SimulatedBet[] = [];
    
    const largeCount = 200 + Math.floor(Math.random() * 1801);
    setTotalBetCount(largeCount);

    const count = 12 + Math.floor(Math.random() * 8);
    for (let i = 0; i < count; i++) {
      const amt = amounts[Math.floor(Math.random() * amounts.length)];
      const target = 1.1 + Math.random() * (Math.random() > 0.7 ? 10 : 3);
      bets.push({
        id: Math.random().toString(36).substr(2, 5),
        user: names[Math.floor(Math.random() * names.length)],
        amount: amt,
        cashoutAt: target,
        payout: null,
        hasCashedOut: false
      });
    }
    setLiveBets(bets.sort((a, b) => b.amount - a.amount));
  }, []);

  const startNewGame = useCallback(() => {
    setIsCrashed(false);
    setMultiplier(1.0);
    crashPoint.current = 1 + Math.random() * (Math.random() > 0.8 ? 20 : 5);
    setIsFlying(true);
    startTime.current = Date.now();
    setBet1(prev => ({ ...prev, hasCashedOut: false }));
    generateSimulatedBets();
  }, [generateSimulatedBets]);

  useEffect(() => {
    if (isFlying) {
      const update = () => {
        const elapsed = (Date.now() - startTime.current) / 1000;
        const nextMultiplier = Math.pow(1.15, elapsed * 1.5);
        
        if (nextMultiplier >= crashPoint.current) {
          setIsFlying(false);
          setIsCrashed(true);
          const crashVal = parseFloat(crashPoint.current.toFixed(2));
          setHistory(prev => [crashVal, ...prev].slice(0, 10));
          setNextGameTimer(5);

          // Record a loss if player was in the game
          if (bet1.isPlaced && !bet1.hasCashedOut) {
            const lossRecord: BetRecord = {
              id: Math.random().toString(36).substr(2, 9),
              user: user.firstName,
              amount: bet1.amount,
              status: 'LOSS',
              multiplier: crashVal,
              payout: 0
            };
            setUserBetHistory(prev => [lossRecord, ...prev].slice(0, 20));
          }

          setBet1(prev => ({ ...prev, isPlaced: false }));
        } else {
          setMultiplier(parseFloat(nextMultiplier.toFixed(2)));
          
          setLiveBets(currentBets => 
            currentBets.map(b => {
              if (!b.hasCashedOut && nextMultiplier >= b.cashoutAt && b.cashoutAt < crashPoint.current) {
                return { ...b, hasCashedOut: true, payout: b.amount * b.cashoutAt };
              }
              return b;
            })
          );

          if (bet1.isPlaced && !bet1.hasCashedOut && bet1.autoCashout && nextMultiplier >= bet1.autoCashoutValue) {
            handleCashout();
          }
          gameLoop.current = requestAnimationFrame(update);
        }
      };
      gameLoop.current = requestAnimationFrame(update);
    }
    return () => {
      if (gameLoop.current) cancelAnimationFrame(gameLoop.current);
    };
  }, [isFlying, bet1, user.firstName]);

  useEffect(() => {
    if (nextGameTimer > 0) {
      const t = setTimeout(() => setNextGameTimer(nextGameTimer - 1), 1000);
      return () => clearTimeout(t);
    } else if (isCrashed && nextGameTimer === 0) {
      startNewGame();
    }
  }, [nextGameTimer, isCrashed, startNewGame]);

  useEffect(() => {
    startNewGame();
  }, []);

  const handlePlaceBet = () => {
    const finalAmount = Math.max(10, Math.min(70000, bet1.amount));
    if (user.balance < finalAmount) {
      alert("Insufficient Balance");
      return;
    }
    setUser(prev => prev ? { ...prev, balance: prev.balance - finalAmount } : null);
    setBet1(prev => ({ ...prev, amount: finalAmount, isPlaced: true }));
  };

  const handleCashout = () => {
    if (!isFlying || !bet1.isPlaced || bet1.hasCashedOut) return;

    const winAmount = bet1.amount * multiplier;
    setUser(prev => prev ? { ...prev, balance: prev.balance + winAmount } : null);
    
    // Record a win
    const winRecord: BetRecord = {
      id: Math.random().toString(36).substr(2, 9),
      user: user.firstName,
      amount: bet1.amount,
      status: 'WIN',
      multiplier: multiplier,
      payout: winAmount
    };
    setUserBetHistory(prev => [winRecord, ...prev].slice(0, 20));

    setBet1(prev => ({ ...prev, hasCashedOut: true, isPlaced: false }));

    setWinMessage(`Win ৳${winAmount.toFixed(2)}`);
    setTimeout(() => setWinMessage(null), 2000);
  };

  const handleAmountChange = (val: string) => {
    const num = parseInt(val) || 0;
    setBet1(prev => ({ ...prev, amount: num }));
  };

  const renderBetPanel = () => {
    const bet = bet1;
    const setBet = setBet1;
    const isActive = isFlying && bet.isPlaced && !bet.hasCashedOut;

    return (
      <div className="w-full bg-slate-900/80 p-4 rounded-2xl border border-indigo-500/20 shadow-xl">
        <div className="flex gap-4 mb-4">
          <label className="flex items-center gap-2 text-[11px] text-slate-400 font-bold uppercase cursor-pointer">
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-0" 
              checked={false} 
              readOnly 
            />
            Autoplay
          </label>
          <label className="flex items-center gap-2 text-[11px] text-slate-400 font-bold uppercase cursor-pointer">
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-0" 
              checked={bet.autoCashout}
              onChange={(e) => setBet(prev => ({ ...prev, autoCashout: e.target.checked }))}
            />
            Auto cashout
          </label>
          <div className="ml-auto">
            <input 
              type="text" 
              className="w-16 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-center text-white font-bold" 
              value={`x${bet.autoCashoutValue.toFixed(2)}`}
              onChange={(e) => setBet(prev => ({ ...prev, autoCashoutValue: parseFloat(e.target.value.replace('x', '')) || 1.1 }))}
            />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <div className="flex items-center bg-slate-950 rounded-lg p-1 mb-2 border border-slate-800">
              <button 
                onClick={() => setBet(prev => ({ ...prev, amount: Math.max(10, prev.amount - 10) }))} 
                className="p-1.5 text-indigo-400 active:scale-90"
                disabled={bet.isPlaced}
              >
                <Minus size={16} />
              </button>
              <input
                type="number"
                value={bet.amount === 0 ? '' : bet.amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                onBlur={() => setBet(prev => ({ ...prev, amount: Math.max(10, Math.min(70000, prev.amount)) }))}
                className="flex-1 bg-transparent text-center text-sm font-black text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                placeholder="10"
                disabled={bet.isPlaced}
              />
              <button 
                onClick={() => setBet(prev => ({ ...prev, amount: Math.min(70000, prev.amount + 10) }))} 
                className="p-1.5 text-indigo-400 active:scale-90"
                disabled={bet.isPlaced}
              >
                <Plus size={16} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[20, 100, 700, 3000].map(val => (
                <button 
                  key={val} 
                  onClick={() => !bet.isPlaced && setBet(prev => ({ ...prev, amount: val }))}
                  className={`text-[10px] font-black py-1.5 rounded-lg transition-colors ${bet.isPlaced ? 'bg-slate-900 text-slate-700' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                  disabled={bet.isPlaced}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          <div className="w-32">
            {isActive ? (
              <button 
                onClick={handleCashout}
                className="w-full h-full bg-gradient-to-b from-orange-400 to-orange-600 rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-orange-500/20 active:scale-95 transition-all animate-pulse"
              >
                <span className="text-[10px] font-black text-white uppercase opacity-80">Cash Out</span>
                <span className="text-lg font-black text-white">৳{(bet.amount * multiplier).toFixed(2)}</span>
              </button>
            ) : (
              <button 
                onClick={handlePlaceBet}
                disabled={bet.isPlaced}
                className={`w-full h-full rounded-2xl flex flex-col items-center justify-center shadow-lg transition-all active:scale-95 ${
                  bet.isPlaced 
                  ? 'bg-slate-800 text-slate-500 border border-slate-700' 
                  : 'bg-gradient-to-b from-indigo-400 to-indigo-600 text-white shadow-indigo-500/20'
                }`}
              >
                <span className="text-sm font-black uppercase">BET</span>
                <span className="text-[9px] font-bold opacity-70">on next round</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderTabContent = () => {
    if (activeTab === 'CURRENT') {
      return (
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-[#111328] py-1 border-b border-white/5">
            <tr className="text-[9px] text-slate-600 font-black uppercase">
              <th className="py-2 pl-2">User</th>
              <th className="py-2">Bet, ৳</th>
              <th className="py-2">X</th>
              <th className="py-2 text-right pr-2">Cash out, ৳</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.03]">
            {liveBets.map((bet) => (
              <tr key={bet.id} className={`transition-colors ${bet.hasCashedOut ? 'bg-green-500/5' : ''}`}>
                <td className="py-2 pl-2 flex items-center gap-2">
                   <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[7px] font-bold ${bet.hasCashedOut ? 'bg-green-600' : 'bg-slate-700'}`}>
                     {bet.user[0]}
                   </div>
                   <span className="text-[10px] font-bold text-slate-400">{bet.user}</span>
                </td>
                <td className="py-2 text-[10px] font-black text-slate-300">{bet.amount}</td>
                <td className="py-2">
                  {bet.hasCashedOut ? (
                    <span className="text-[9px] font-black bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded-full border border-indigo-500/20">
                      x{bet.cashoutAt.toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-slate-600">-</span>
                  )}
                </td>
                <td className="py-2 text-right pr-2 text-[10px] font-black text-white">
                  {bet.hasCashedOut ? `৳${bet.payout?.toFixed(2)}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    if (activeTab === 'MY') {
      return (
        <div className="p-2 space-y-2">
          {userBetHistory.length > 0 ? userBetHistory.map((rec) => (
            <div key={rec.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
              rec.status === 'WIN' ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  rec.status === 'WIN' ? 'bg-green-600/20 text-green-500' : 'bg-red-600/20 text-red-500'
                }`}>
                  {rec.status === 'WIN' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mb-1">Bet Slip</span>
                  <span className="text-xs font-black text-white">৳{rec.amount}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <span className="text-[8px] text-slate-500 font-black uppercase block mb-1">Multiplier</span>
                  <span className={`text-[11px] font-black px-2 py-0.5 rounded-full border ${
                    rec.status === 'WIN' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}>
                    x{rec.multiplier?.toFixed(2)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[8px] text-slate-500 font-black uppercase block mb-1">Result</span>
                  <span className={`text-sm font-black italic ${rec.status === 'WIN' ? 'text-green-500' : 'text-red-500'}`}>
                    {rec.status === 'WIN' ? `+৳${(rec.payout || 0).toFixed(2)}` : `-৳${rec.amount}`}
                  </span>
                </div>
              </div>
            </div>
          )) : (
            <div className="flex flex-col items-center justify-center py-10 opacity-30">
              <ClockIcon size={40} className="text-slate-600 mb-2" />
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">No bets recorded yet</p>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center py-10 opacity-30">
        <Users size={40} className="text-slate-600 mb-2" />
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Coming soon</p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-[#0c0d1b] z-[100] flex flex-col select-none overflow-hidden">
      {/* Header */}
      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-slate-400 hover:text-white">
            <ArrowLeft size={20} />
          </button>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-none">Aviator</span>
            <div className="flex items-center gap-1">
              <span className="text-white font-black text-sm">{user.balance.toFixed(2)} ৳</span>
              <Plus size={12} className="bg-green-600 rounded-full text-white p-0.5" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <HelpCircle size={20} className="text-slate-400" />
          <div className="relative">
            <Bell size={20} className="text-slate-400" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-[#0c0d1b]"></span>
          </div>
        </div>
      </div>

      {/* History Ribbon */}
      <div className="flex gap-1.5 p-2 bg-[#16172b] overflow-x-auto hide-scrollbar border-y border-white/5">
        {history.map((h, i) => (
          <span key={i} className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all ${
            h >= 10 ? 'bg-amber-500/10 border-amber-500 text-amber-500' : 
            h >= 2 ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 
            'bg-slate-800/10 border-slate-700 text-slate-500'
          }`}>
            x{h.toFixed(2)}
          </span>
        ))}
        <button className="ml-auto text-slate-500 px-2">
          <Zap size={14} className="rotate-12" />
        </button>
      </div>

      {/* Main Game Visual Area */}
      <div className="relative flex-1 m-2 bg-[#111328] rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
        <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 pointer-events-none">
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} className="border-t border-l border-white/[0.03]"></div>
          ))}
        </div>

        <div className="absolute left-2 top-0 bottom-8 flex flex-col justify-between py-10 pointer-events-none opacity-20 text-[10px] text-slate-400 font-bold">
          <span>x2.5</span>
          <span>x2</span>
          <span>x1.5</span>
          <span>x1</span>
        </div>
        <div className="absolute left-8 right-8 bottom-2 flex justify-between px-10 pointer-events-none opacity-20 text-[10px] text-slate-400 font-bold">
          <span>0s</span>
          <span>5s</span>
          <span className="text-slate-500">Total time {((Date.now() - startTime.current) / 1000).toFixed(1)}s</span>
        </div>

        <div className={`absolute top-1/4 left-1/2 -translate-x-1/2 transition-all duration-300 z-10 ${isCrashed ? 'scale-110' : 'scale-100'}`}>
          <span className={`text-6xl font-black italic tracking-tighter drop-shadow-2xl ${
            isCrashed ? 'text-red-500' : 'text-blue-400 text-glow'
          }`}>
            x{multiplier.toFixed(2)}
          </span>
        </div>

        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 300">
          <defs>
            <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="1" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {isFlying && (
            <>
              <path 
                d={`M 50 250 Q 150 250, ${50 + Math.min(300, multiplier * 40)} ${250 - Math.min(200, (multiplier - 1) * 60)}`}
                fill="none" 
                stroke="url(#curveGradient)" 
                strokeWidth="4"
                strokeLinecap="round"
                filter="url(#glow)"
              />
              <g transform={`translate(${50 + Math.min(300, multiplier * 40)}, ${250 - Math.min(200, (multiplier - 1) * 60)}) rotate(${-Math.min(45, (multiplier - 1) * 10)})`}>
                <path d="M -15 -10 L 15 0 L -15 10 Z" fill="#3b82f6" filter="url(#glow)" />
              </g>
            </>
          )}
        </svg>

        {isCrashed && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
            <span className="text-red-500 text-4xl font-black italic mb-2 tracking-tighter">FLEW AWAY!</span>
            <div className="mt-8 flex flex-col items-center">
              <div className="w-10 h-10 rounded-full border-4 border-indigo-600 flex items-center justify-center font-black text-white text-lg">
                {nextGameTimer}
              </div>
            </div>
          </div>
        )}
        
        {winMessage && (
          <div className="absolute top-10 left-1/2 -translate-x-1/2 z-30 bg-green-500 text-white px-6 py-2 rounded-full font-black text-lg shadow-xl animate-bounce border-2 border-white/20">
            {winMessage}
          </div>
        )}
      </div>

      {/* Betting Area */}
      <div className="p-3 space-y-3 bg-[#0c0d1b] flex-none">
        {renderBetPanel()}

        {/* Live Feed Container */}
        <div className="bg-[#111328] rounded-2xl overflow-hidden border border-white/5 flex flex-col h-48">
          <div className="flex border-b border-white/5 bg-[#16172b]">
            {['CURRENT', 'MY', 'TOP'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`flex-1 py-3 text-[10px] font-black uppercase transition-all ${
                  activeTab === tab ? 'text-white border-b-2 border-indigo-500 bg-white/5' : 'text-slate-500'
                }`}
              >
                {tab === 'CURRENT' ? 'Current round' : tab === 'MY' ? 'My bets' : 'Top'}
              </button>
            ))}
          </div>
          
          <div className="p-2 flex items-center justify-between bg-black/20 border-b border-white/5">
             <div className="flex items-center gap-2">
               <span className="text-[10px] text-slate-500 font-bold uppercase">{activeTab === 'MY' ? 'My history' : 'All bets'}:</span>
               <span className="text-[10px] text-indigo-400 font-black">{activeTab === 'MY' ? userBetHistory.length : totalBetCount}</span>
             </div>
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-green-500"></div>
               <span className="text-[10px] text-slate-400 font-bold">Live</span>
             </div>
          </div>
          
          <div className="flex-1 overflow-y-auto hide-scrollbar">
            {renderTabContent()}
          </div>
        </div>
      </div>

      <style>{`
        .text-glow {
          text-shadow: 0 0 20px rgba(59, 130, 246, 0.5), 0 0 40px rgba(59, 130, 246, 0.3);
        }
      `}</style>
    </div>
  );
};

export default AviatorGame;
