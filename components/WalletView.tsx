
import React, { useState } from 'react';
import { User, Transaction } from '../types';
import { Copy, Check, Info, Building, UserCheck, MapPin, Smartphone, Coins } from 'lucide-react';

interface Props {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  onTransactionAdded: (tx: Transaction) => void;
}

const WalletView: React.FC<Props> = ({ user, setUser, onTransactionAdded }) => {
  const [mode, setMode] = useState<'DEPOSIT' | 'WITHDRAW'>('DEPOSIT');
  const [method, setMethod] = useState<'BKASH' | 'NAGAD' | 'ROCKET' | 'AGENT' | null>(null);
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  
  // Forms
  const [amount, setAmount] = useState('');
  const [senderNumber, setSenderNumber] = useState('');
  const [address, setAddress] = useState('');
  const [trxId, setTrxId] = useState('');
  const [agentCode, setAgentCode] = useState<string | null>(null);

  const adminNumbers = {
    BKASH: '01712345678',
    NAGAD: '01812345678',
    ROCKET: '01912345678'
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!method || method === 'AGENT') return;
    
    // Fix: Added missing userEmail and userName to Transaction object
    const newTx: Transaction = {
      id: Math.random().toString().slice(2, 10),
      type: 'DEPOSIT',
      method: method,
      amount: Number(amount),
      status: 'PENDING',
      date: new Date().toLocaleString(),
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`
    };
    onTransactionAdded(newTx);
    alert("ডিপোজিট রিকোয়েস্ট পাঠানো হয়েছে। অ্যাডমিনের অনুমোদনের জন্য অপেক্ষা করুন।");
    resetForm();
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(amount) > user.balance) {
      alert("পর্যাপ্ত ব্যালেন্স নেই");
      return;
    }

    if (method === 'AGENT') {
      // Generate a mixed-case alphanumeric code for Agent withdrawal
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      setAgentCode(code);
    } else {
      // Fix: Added missing userEmail and userName to Transaction object
      const newTx: Transaction = {
        id: Math.random().toString().slice(2, 10),
        type: 'WITHDRAW',
        method: method!,
        amount: Number(amount),
        status: 'PENDING',
        date: new Date().toLocaleString(),
        userEmail: user.email,
        userName: `${user.firstName} ${user.lastName}`
      };
      onTransactionAdded(newTx);
      setUser(prev => prev ? { ...prev, balance: prev.balance - Number(amount) } : null);
      alert("উইথড্র রিকোয়েস্ট পাঠানো হয়েছে। প্রসেসিং হচ্ছে...");
      resetForm();
    }
  };

  const confirmAgentWithdrawal = () => {
    // Fix: Added missing userEmail and userName to Transaction object
    const newTx: Transaction = {
      id: Math.random().toString().slice(2, 10),
      type: 'WITHDRAW',
      method: 'AGENT',
      amount: Number(amount),
      status: 'PENDING',
      date: new Date().toLocaleString(),
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`
    };
    onTransactionAdded(newTx);
    setUser(prev => prev ? { ...prev, balance: prev.balance - Number(amount) } : null);
    setAgentCode(null);
    resetForm();
    alert("উইথড্র কোড সেভ করা হয়েছে। নিকটস্থ এজেন্টের সাথে যোগাযোগ করুন।");
  };

  const resetForm = () => {
    setMethod(null);
    setAmount('');
    setSenderNumber('');
    setAddress('');
    setTrxId('');
  };

  const getLogo = (id: string) => {
    switch (id) {
      case 'BKASH': return 'https://seeklogo.com/images/B/bkash-logo-FBB258B90F-seeklogo.com.png';
      case 'NAGAD': return 'https://seeklogo.com/images/N/nagad-logo-7A70BB6666-seeklogo.com.png';
      case 'ROCKET': return 'https://upload.wikimedia.org/wikipedia/en/thumb/8/8b/Rocket_Dutch-Bangla_Bank_Logo.svg/1200px-Rocket_Dutch-Bangla_Bank_Logo.svg.png';
      case 'AGENT': return 'https://seeklogo.com/images/A/agent-banking-bangladesh-logo-6B9E962F74-seeklogo.com.png';
      default: return '';
    }
  };

  const methods = mode === 'DEPOSIT' 
    ? [
        { id: 'BKASH', logo: getLogo('BKASH'), label: 'BKash' },
        { id: 'NAGAD', logo: getLogo('NAGAD'), label: 'Nagad' },
        { id: 'ROCKET', logo: getLogo('ROCKET'), label: 'Rocket' },
      ]
    : [
        { id: 'BKASH', logo: getLogo('BKASH'), label: 'BKash' },
        { id: 'NAGAD', logo: getLogo('NAGAD'), label: 'Nagad' },
        { id: 'ROCKET', logo: getLogo('ROCKET'), label: 'Rocket' },
        { id: 'AGENT', logo: getLogo('AGENT'), label: 'Agent' },
      ];

  return (
    <div className="space-y-6">
      <div className="flex gap-2 p-1 bg-[#1A1D2E] rounded-xl">
        <button
          onClick={() => { setMode('DEPOSIT'); setMethod(null); }}
          className={`flex-1 py-3 text-sm font-black rounded-lg transition-all ${mode === 'DEPOSIT' ? 'bg-[#2970FF] text-white shadow-lg shadow-blue-500/20' : 'text-[#5E6278] hover:text-slate-300'}`}
        >
          Deposit
        </button>
        <button
          onClick={() => { setMode('WITHDRAW'); setMethod(null); }}
          className={`flex-1 py-3 text-sm font-black rounded-lg transition-all ${mode === 'WITHDRAW' ? 'bg-[#2970FF] text-white shadow-lg shadow-blue-500/20' : 'text-[#5E6278] hover:text-slate-300'}`}
        >
          Withdraw
        </button>
      </div>

      {!method ? (
        <div className="grid grid-cols-2 gap-4 animate-in fade-in zoom-in duration-300">
          {methods.map(m => (
            <button
              key={m.id}
              onClick={() => setMethod(m.id as any)}
              className="flex flex-col items-center justify-center p-6 bg-[#16192C] rounded-[1.5rem] border border-white/[0.03] shadow-lg group hover:border-blue-500/30 transition-all active:scale-95 aspect-[1.1/1]"
            >
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-3 shadow-2xl group-hover:scale-110 transition-transform overflow-hidden p-2">
                <img 
                  src={m.logo} 
                  alt={m.label} 
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-black text-slate-300 text-sm tracking-wide uppercase">{m.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="bg-[#16192C] p-6 rounded-[2rem] border border-white/10 animate-in slide-in-from-bottom duration-300 shadow-2xl">
          <button onClick={() => setMethod(null)} className="text-[#2970FF] text-[10px] font-black mb-6 flex items-center gap-1 uppercase tracking-widest">
            _ BACK TO METHODS
          </button>
          
          <div className="flex items-center gap-4 mb-8">
             <div className="w-16 h-16 rounded-full flex items-center justify-center overflow-hidden border-2 border-white/10 bg-white p-2">
                <img src={methods.find(m => m.id === method)?.logo} className="w-full h-full object-contain rounded-full" alt="" />
             </div>
             <div>
                <h3 className="text-xl font-black text-white uppercase italic leading-none">{mode}</h3>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">{method} Account</span>
             </div>
          </div>

          <form onSubmit={mode === 'DEPOSIT' ? handleDepositSubmit : handleWithdrawSubmit} className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 ml-1">
                <Coins size={12} className="text-slate-500" />
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">STAKE AMOUNT (৳)</label>
              </div>
              <input
                required
                type="number"
                placeholder="0.00"
                min={mode === 'DEPOSIT' ? 100 : 500}
                className="w-full bg-[#0c0d1b] border border-white/5 rounded-2xl p-5 text-white focus:outline-none focus:border-blue-500/50 font-black text-lg transition-all"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 ml-1">
                <Smartphone size={12} className="text-slate-500" />
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">YOUR PHONE NUMBER</label>
              </div>
              <input
                required
                type="tel"
                placeholder="01*********"
                className="w-full bg-[#0c0d1b] border border-white/5 rounded-2xl p-5 text-white focus:outline-none focus:border-blue-500/50 font-bold transition-all"
                value={senderNumber}
                onChange={(e) => setSenderNumber(e.target.value)}
              />
            </div>

            {method === 'AGENT' && mode === 'WITHDRAW' && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 ml-1">
                  <MapPin size={12} className="text-slate-500" />
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">YOUR FULL ADDRESS (ঠিকানা)</label>
                </div>
                <input
                  required
                  type="text"
                  placeholder="আপনার বর্তমান ঠিকানা"
                  className="w-full bg-[#0c0d1b] border border-white/5 rounded-2xl p-5 text-white focus:outline-none focus:border-blue-500/50 font-bold transition-all"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#2970FF] text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-600/20 active:scale-95 transition-all mt-4 hover:bg-blue-500 uppercase tracking-[0.2em]"
            >
              CONFIRM {mode}
            </button>
          </form>
        </div>
      )}

      {/* Warning Box */}
      <div className="flex items-start gap-4 p-5 bg-[#16192C] rounded-[2rem] border border-white/5 shadow-xl">
        <div className="w-8 h-8 rounded-full bg-blue-600/10 flex items-center justify-center shrink-0 border border-blue-500/20">
          <Info size={16} className="text-[#2970FF]" />
        </div>
        <div className="space-y-1">
          <h4 className="text-[11px] font-black text-slate-200 uppercase tracking-widest">WARNING</h4>
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
            All transactions are verified manually. Incorrect details may lead to account temporary suspension.
          </p>
        </div>
      </div>

      {/* Withdrawal Confirmation Modal */}
      {agentCode && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-[#16192C] border border-white/10 p-10 rounded-[3rem] w-full max-w-sm text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
            
            <div className="w-20 h-20 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
              <UserCheck size={40} className="text-[#2970FF]" />
            </div>
            
            <h4 className="text-2xl font-black text-white mb-2 uppercase tracking-tight italic leading-none">Withdrawal Code</h4>
            <p className="text-slate-500 text-[10px] mb-8 leading-relaxed font-bold uppercase tracking-widest">
              Show this code to your authorized agent along with your UID to collect cash.
            </p>
            
            <div className="relative group mb-8">
              <div className="text-4xl font-mono font-black text-[#2970FF] tracking-[0.1em] bg-[#0c0d1b] p-8 rounded-[2rem] border border-white/[0.03] shadow-inner break-all">
                {agentCode}
              </div>
              <button 
                onClick={() => handleCopyCode(agentCode)}
                className="absolute top-2 right-2 p-2 bg-slate-900 rounded-full text-[#2970FF] shadow-lg hover:scale-110 active:scale-90 transition-all border border-white/10"
              >
                {codeCopied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
            
            <button 
              onClick={confirmAgentWithdrawal}
              className="w-full bg-[#2970FF] py-4 rounded-2xl text-white font-black shadow-lg shadow-blue-600/20 active:scale-95 transition-all uppercase tracking-widest"
            >
              COMPLETE & CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletView;
