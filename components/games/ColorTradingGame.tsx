
import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { ArrowLeft, Clock, History, X, Check, TrendingUp } from 'lucide-react';

interface Props {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  onBack: () => void;
}

interface Bet {
  type: 'NUMBER' | 'SMALL' | 'BIG';
  value: number | string;
  amount: number;
}

interface HistoryItem {
  period: string;
  num: number;
  type: 'SMALL' | 'BIG';
  color: string;
}

const ColorTradingGame: React.FC<Props> = ({ user, setUser, onBack }) => {
  const [timer, setTimer] = useState(30);
  const [activeMode, setActiveMode] = useState<'30s' | '1m' | '3m' | '4m'>('30s');
  const [betAmount, setBetAmount] = useState(10);
  const [gameHistory, setGameHistory] = useState<HistoryItem[]>([]);
  const [activeBets, setActiveBets] = useState<Bet[]>([]);
  
  // Modal states
  const [showBetModal, setShowBetModal] = useState(false);
  const [pendingBet, setPendingBet] = useState<{ type: 'SMALL' | 'BIG' | 'NUMBER', value: string | number } | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);
  const [lastWinAmount, setLastWinAmount] = useState(0);

  const colors = [
    { id: 1, label: 'SMALL', color: 'bg-red-500' },
    { id: 2, label: 'SMALL', color: 'bg-green-500' },
    { id: 3, label: 'SMALL', color: 'bg-blue-500' },
    { id: 4, label: 'SMALL', color: 'bg-orange-500' },
    { id: 5, label: 'BIG', color: 'bg-purple-500' },
    { id: 6, label: 'BIG', color: 'bg-pink-500' },
    { id: 7, label: 'BIG', color: 'bg-indigo-500' },
    { id: 8, label: 'BIG', color: 'bg-yellow-500' },
  ];

  // Initialize with some mock "live" history
  useEffect(() => {
    const initialHistory: HistoryItem[] = [];
    const now = Date.now();
    for (let i = 0; i < 5; i++) {
      const pastTime = new Date(now - (i + 1) * 30000);
      const randomId = Math.floor(Math.random() * 8) + 1;
      const config = colors[randomId - 1];
      initialHistory.push({
        period: pastTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
        num: randomId,
        type: config.label as 'SMALL' | 'BIG',
        color: config.color
      });
    }
    setGameHistory(initialHistory);
  }, []);

  useEffect(() => {
    const int = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          handleRoundEnd();
          return activeMode === '30s' ? 30 : activeMode === '1m' ? 60 : activeMode === '3m' ? 180 : 240;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(int);
  }, [activeMode, activeBets]);

  const handleRoundEnd = () => {
    const resultId = Math.floor(Math.random() * 8) + 1;
    const result = colors.find(c => c.id === resultId)!;
    
    // Process Wins
    let totalWin = 0;
    activeBets.forEach(bet => {
      if (bet.type === 'NUMBER' && bet.value === resultId) {
        totalWin += bet.amount * 5; 
      } else if (bet.type === 'SMALL' && resultId <= 4) {
        totalWin += bet.amount * 1.9;
      } else if (bet.type === 'BIG' && resultId >= 5) {
        totalWin += bet.amount * 1.9;
      }
    });

    if (totalWin > 0) {
      setUser(prev => prev ? { ...prev, balance: prev.balance + totalWin } : null);
      setLastWinAmount(totalWin);
      setShowWinModal(true);
    }

    setGameHistory(prevH => [{
      period: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
      num: resultId,
      type: result.label as 'SMALL' | 'BIG',
      color: result.color
    }, ...prevH].slice(0, 15));
    
    setActiveBets([]);
  };

  const initiateBet = (type: 'SMALL' | 'BIG' | 'NUMBER', value: string | number) => {
    setPendingBet({ type, value });
    setShowBetModal(true);
  };

  const confirmBet = () => {
    if (!pendingBet) return;
    if (user.balance < betAmount) {
      alert("Insufficient Balance");
      return;
    }
    
    setUser(prev => prev ? { ...prev, balance: prev.balance - betAmount } : null);
    setActiveBets(prev => [...prev, { type: pendingBet.type, value: pendingBet.value, amount: betAmount }]);
    setShowBetModal(false);
    setPendingBet(null);
  };

  return (
    <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-white/5 bg-slate-950/80 backdrop-blur-md">
        <button onClick={onBack} className="text-slate-400 p-1">
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-500">
            <Clock size={20} />
          </div>
          <span className="text-xl font-black text-white font-mono tracking-tighter">
            00:{timer < 10 ? `0${timer}` : timer}
          </span>
        </div>
        <div className="text-right">
          <span className="block text-[10px] text-slate-500 font-black uppercase tracking-widest">Balance</span>
          <span className="text-purple-500 font-black text-lg">৳{user.balance.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 hide-scrollbar pb-24">
        {/* Modes */}
        <div className="flex gap-2 p-1.5 bg-slate-900/50 border border-white/5 rounded-2xl">
          {['30s', '1m', '3m', '4m'].map(mode => (
            <button
              key={mode}
              onClick={() => {
                setActiveMode(mode as any);
                setTimer(mode === '30s' ? 30 : mode === '1m' ? 60 : mode === '3m' ? 180 : 240);
              }}
              className={`flex-1 py-2.5 text-xs font-black rounded-xl transition-all ${activeMode === mode ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Big/Small Prediction Info Box */}
        <div className="bg-slate-900/40 border border-white/5 p-5 rounded-[2.5rem] flex items-center justify-between shadow-xl">
           <div className="space-y-1">
              <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase">Win Multiplier</span>
              <div className="flex gap-3">
                <span className="text-xs font-black text-indigo-400">NUM: 5x</span>
                <span className="text-xs font-black text-green-500">B/S: 1.9x</span>
              </div>
           </div>
           <div className="text-right">
             <span className="text-3xl font-black text-green-500 italic drop-shadow-lg">1.9x</span>
           </div>
        </div>

        {/* Number Grid */}
        <div className="grid grid-cols-4 gap-3">
          {colors.map(c => (
            <button
              key={c.id}
              onClick={() => initiateBet('NUMBER', c.id)}
              className={`relative h-24 rounded-3xl ${c.color} shadow-xl transition-all active:scale-95 flex flex-col items-center justify-center group overflow-hidden border-4 border-black/10`}
            >
              <span className="text-white font-black text-3xl z-10 drop-shadow-lg">{c.id}</span>
              <span className="text-[9px] text-white/80 font-black uppercase z-10 tracking-widest mt-1">{c.label}</span>
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              {activeBets.some(b => b.type === 'NUMBER' && b.value === c.id) && (
                <div className="absolute top-1 right-1 w-3 h-3 bg-white rounded-full animate-ping"></div>
              )}
            </button>
          ))}
        </div>

        {/* Bet Selection Chips */}
        <div className="flex gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-white/5 shadow-inner">
          {[10, 50, 100, 500, 1000].map(amt => (
            <button
              key={amt}
              onClick={() => setBetAmount(amt)}
              className={`flex-1 py-3 text-[11px] font-black rounded-xl transition-all ${betAmount === amt ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20 scale-105' : 'text-slate-500 hover:text-slate-300'}`}
            >
              ৳{amt}
            </button>
          ))}
        </div>

        {/* Prediction Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => initiateBet('SMALL', 'SMALL')}
            className="group bg-slate-900 border border-white/10 p-5 rounded-[2rem] text-center active:scale-95 transition-all shadow-xl"
          >
            <div className="text-2xl font-black text-white italic group-hover:text-blue-400 transition-colors uppercase">SMALL</div>
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">1-4 Wins</div>
          </button>
          <button 
            onClick={() => initiateBet('BIG', 'BIG')}
            className="group bg-slate-900 border border-white/10 p-5 rounded-[2rem] text-center active:scale-95 transition-all shadow-xl"
          >
            <div className="text-2xl font-black text-white italic group-hover:text-purple-400 transition-colors uppercase">BIG</div>
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">5-8 Wins</div>
          </button>
        </div>

        {/* Draw History Section - Matches the screenshot precisely */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2 text-slate-400">
            <History size={18} />
            <h3 className="text-sm font-black uppercase tracking-[0.2em]">Draw History</h3>
          </div>
          
          <div className="bg-[#0f1224] rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
            <table className="w-full text-left">
              <thead className="bg-[#1a1e36]/50">
                <tr>
                  <th className="p-4 text-[10px] text-slate-500 uppercase font-black tracking-widest">Period</th>
                  <th className="p-4 text-[10px] text-slate-500 uppercase font-black tracking-widest text-center">Number</th>
                  <th className="p-4 text-[10px] text-slate-500 uppercase font-black tracking-widest text-right">Result</th>
                </tr>
              </thead>
              <tbody className="text-[12px] divide-y divide-white/[0.03]">
                {gameHistory.length > 0 ? gameHistory.map((h, i) => (
                  <tr key={i} className="text-slate-400 hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-500">{h.period}</td>
                    <td className="p-4 text-center">
                      <span className={`w-7 h-7 rounded-full inline-flex items-center justify-center font-black text-white shadow-lg ${h.color} border border-white/20`}>
                        {h.num}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <span className={`font-black italic uppercase tracking-wider ${h.type === 'BIG' ? 'text-purple-400' : 'text-blue-400'}`}>
                        {h.type}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="p-12 text-center text-slate-600 font-bold uppercase tracking-widest italic animate-pulse">
                      No draws yet. Waiting for round...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bet Amount Selection Modal */}
      {showBetModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full max-w-sm bg-slate-900 rounded-[2.5rem] border border-white/10 p-8 shadow-2xl animate-in zoom-in duration-300">
            <h3 className="text-2xl font-black text-white text-center mb-2 italic uppercase">
              PLACE {pendingBet?.type === 'NUMBER' ? `NO. ${pendingBet?.value}` : pendingBet?.value} BET
            </h3>
            <p className="text-slate-500 text-xs text-center mb-8 uppercase font-bold tracking-widest">Select your stake amount</p>
            
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[10, 20, 50, 100, 500, 1000].map(amt => (
                <button
                  key={amt}
                  onClick={() => setBetAmount(amt)}
                  className={`py-3 rounded-2xl text-xs font-black transition-all border ${betAmount === amt ? 'bg-purple-600 border-purple-500 text-white shadow-lg' : 'bg-slate-950 border-white/5 text-slate-400'}`}
                >
                  ৳{amt}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <button 
                onClick={confirmBet}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-black py-4 rounded-2xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Check size={20} />
                CONFIRM BET
              </button>
              <button 
                onClick={() => { setShowBetModal(false); setPendingBet(null); }}
                className="w-full bg-slate-800 text-slate-400 font-black py-4 rounded-2xl active:scale-95 transition-all uppercase text-sm tracking-widest"
              >
                ক্যান্সেল
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WIN POPUP MODAL */}
      {showWinModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/60 backdrop-blur-2xl animate-in zoom-in duration-300">
          <div className="w-full max-w-sm relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-yellow-500 via-purple-500 to-indigo-500 rounded-[3rem] blur-xl opacity-75 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
            
            <div className="relative bg-slate-900 rounded-[3rem] p-10 text-center flex flex-col items-center">
              <div className="w-24 h-24 bg-gradient-to-tr from-yellow-400 to-amber-600 rounded-full flex items-center justify-center mb-6 shadow-2xl animate-bounce">
                <TrendingUp size={48} className="text-slate-900" />
              </div>
              
              <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-amber-500 italic mb-2 tracking-tighter">WINNER!</h2>
              <p className="text-white text-xl font-black mb-8 leading-tight">
                আপনি ৳{lastWinAmount.toFixed(2)} টাকা উইন হয়েছেন
              </p>
              
              <div className="w-full h-px bg-white/5 mb-8"></div>
              
              <button 
                onClick={() => setShowWinModal(false)}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-black py-4 rounded-2xl active:scale-95 transition-all uppercase tracking-[0.2em] text-sm"
              >
                ক্যান্সেল
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Pending Bets Banner */}
      {activeBets.length > 0 && (
        <div className="fixed bottom-20 left-4 right-4 bg-indigo-600 text-white px-4 py-3 rounded-2xl flex justify-between items-center shadow-2xl animate-in slide-in-from-bottom duration-300 z-50">
          <div className="flex items-center gap-2">
            <Clock size={16} className="animate-spin" />
            <span className="text-xs font-black uppercase">Active Bets: {activeBets.length}</span>
          </div>
          <span className="font-black">৳{activeBets.reduce((acc, curr) => acc + curr.amount, 0)}</span>
        </div>
      )}

      <style>{`
        .text-glow {
          text-shadow: 0 0 20px rgba(168, 85, 247, 0.4);
        }
      `}</style>
    </div>
  );
};

export default ColorTradingGame;
