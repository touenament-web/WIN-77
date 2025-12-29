
import React, { useState } from 'react';
import { User, Transaction } from '../types';
import { ArrowLeft, Users, Wallet, Settings, Check, X, Search, MoreHorizontal, Shield, Coins, TrendingUp } from 'lucide-react';

interface Props {
  onBack: () => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
}

const AdminPanel: React.FC<Props> = ({ onBack, users, setUsers, transactions, setTransactions }) => {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'USERS' | 'DEPOSITS' | 'WITHDRAWALS' | 'SETTINGS'>('DASHBOARD');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = {
    totalUsers: users.length,
    pendingDeposits: transactions.filter(t => t.type === 'DEPOSIT' && t.status === 'PENDING').length,
    pendingWithdrawals: transactions.filter(t => t.type === 'WITHDRAW' && t.status === 'PENDING').length,
    totalBalance: users.reduce((acc, u) => acc + u.balance, 0)
  };

  const handleUpdateStatus = (txId: string, status: 'SUCCESS' | 'CANCEL') => {
    const tx = transactions.find(t => t.id === txId);
    if (!tx) return;

    // Update transactions list
    setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status } : t));

    // If it's a deposit and marked SUCCESS, add balance to the user
    if (status === 'SUCCESS' && tx.type === 'DEPOSIT') {
      setUsers(prev => prev.map(u => u.email === tx.userEmail ? { ...u, balance: u.balance + tx.amount } : u));
    }
    // If it's a withdrawal and marked CANCEL, refund the balance
    if (status === 'CANCEL' && tx.type === 'WITHDRAW') {
      setUsers(prev => prev.map(u => u.email === tx.userEmail ? { ...u, balance: u.balance + tx.amount } : u));
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.uid.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
      {/* Admin Header */}
      <div className="bg-slate-900/50 border-b border-white/5 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-full bg-slate-950 text-slate-400">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-black text-white italic leading-none">ADMIN CONSOLE</h1>
            <span className="text-[9px] font-black text-red-500 uppercase tracking-widest">Master Authority Control</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-lg bg-red-600/20 flex items-center justify-center text-red-500 border border-red-500/30">
             <Shield size={16} />
           </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-900/30 border-b border-white/5 overflow-x-auto hide-scrollbar">
        {[
          { id: 'DASHBOARD', icon: TrendingUp },
          { id: 'USERS', icon: Users },
          { id: 'DEPOSITS', icon: Coins },
          { id: 'WITHDRAWALS', icon: Wallet },
          { id: 'SETTINGS', icon: Settings },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex flex-col items-center gap-1.5 px-6 py-4 transition-all min-w-[100px] ${
              activeTab === tab.id ? 'text-red-500 border-b-2 border-red-500 bg-red-500/5' : 'text-slate-500'
            }`}
          >
            <tab.icon size={18} />
            <span className="text-[8px] font-black uppercase tracking-widest">{tab.id}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-20">
        {activeTab === 'DASHBOARD' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Total Users" value={stats.totalUsers} color="blue" />
              <StatCard label="Platform Balance" value={`৳${stats.totalBalance.toFixed(0)}`} color="indigo" />
              <StatCard label="Pending Deposits" value={stats.pendingDeposits} color="green" />
              <StatCard label="Pending Withdrawals" value={stats.pendingWithdrawals} color="orange" />
            </div>

            <div className="bg-slate-900/50 border border-white/5 p-6 rounded-[2.5rem] shadow-xl relative overflow-hidden">
               <div className="relative z-10">
                 <h3 className="text-white font-black uppercase italic text-lg mb-1">Recent Activity</h3>
                 <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-4">Latest 10 transactions</p>
                 <div className="space-y-3">
                   {transactions.slice(0, 5).map(t => (
                     <div key={t.id} className="flex items-center justify-between p-3 bg-black/20 rounded-2xl border border-white/5">
                        <div className="flex items-center gap-3">
                           <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${t.type === 'DEPOSIT' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                             {t.type === 'DEPOSIT' ? 'D' : 'W'}
                           </div>
                           <div className="flex flex-col">
                              <span className="text-[10px] text-white font-black uppercase leading-none mb-1">{t.userName}</span>
                              <span className="text-[8px] text-slate-500 font-bold">{t.date}</span>
                           </div>
                        </div>
                        <span className="text-[11px] font-black text-white">৳{t.amount}</span>
                     </div>
                   ))}
                 </div>
               </div>
               <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-red-600/5 rounded-full blur-3xl"></div>
            </div>
          </div>
        )}

        {activeTab === 'USERS' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Search UID or Email..."
                className="w-full bg-slate-900 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-white focus:outline-none focus:border-red-500/30"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="space-y-3">
              {filteredUsers.map(u => (
                <div key={u.uid} className="bg-slate-900 p-4 rounded-3xl border border-white/5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-white/5 bg-slate-950">
                    <img src={`https://picsum.photos/seed/${u.avatar}/100/100`} className="w-full h-full object-cover opacity-80" alt="" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-black text-white italic leading-none mb-1">{u.firstName} {u.lastName}</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase truncate">{u.email}</p>
                    <div className="mt-2 flex gap-2">
                       <span className="text-[8px] bg-slate-950 px-2 py-0.5 rounded text-indigo-400 font-black border border-indigo-500/20">UID: {u.uid.slice(0, 6)}</span>
                       <span className={`text-[8px] px-2 py-0.5 rounded font-black border ${u.isVerified ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                         {u.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                       </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-white">৳{u.balance.toFixed(0)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeTab === 'DEPOSITS' || activeTab === 'WITHDRAWALS') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
               <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Pending Requests</h3>
               <span className="text-[10px] text-red-500 font-black">{transactions.filter(t => t.type === (activeTab === 'DEPOSITS' ? 'DEPOSIT' : 'WITHDRAW') && t.status === 'PENDING').length} TOTAL</span>
            </div>
            <div className="space-y-3">
              {transactions
                .filter(t => t.type === (activeTab === 'DEPOSITS' ? 'DEPOSIT' : 'WITHDRAW') && t.status === 'PENDING')
                .map(t => (
                <div key={t.id} className="bg-slate-900 p-5 rounded-[2.5rem] border border-white/5 space-y-4 shadow-xl">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-white/5 text-[10px] font-black text-white uppercase italic">
                          {t.userName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-white italic leading-none uppercase">{t.userName}</h4>
                          <span className="text-[9px] text-slate-500 font-bold">{t.userEmail}</span>
                        </div>
                      </div>
                      <div className="text-right">
                         <span className="text-lg font-black text-white italic leading-none block">৳{t.amount}</span>
                         <span className="text-[9px] text-slate-500 font-bold uppercase">{t.method}</span>
                      </div>
                   </div>
                   
                   <div className="grid grid-cols-2 gap-3 pt-2">
                      <button 
                        onClick={() => handleUpdateStatus(t.id, 'SUCCESS')}
                        className="bg-green-600/10 hover:bg-green-600 text-green-500 hover:text-white border border-green-500/20 py-3 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        <Check size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Approve</span>
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(t.id, 'CANCEL')}
                        className="bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 py-3 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        <X size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Reject</span>
                      </button>
                   </div>
                </div>
              ))}
              
              {transactions.filter(t => t.type === (activeTab === 'DEPOSITS' ? 'DEPOSIT' : 'WITHDRAW') && t.status === 'PENDING').length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-700">
                  <Check size={48} className="mb-4 opacity-10" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No pending requests</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'SETTINGS' && (
          <div className="space-y-6">
            <div className="bg-slate-900/50 border border-white/5 p-6 rounded-[2.5rem] space-y-6">
              <h3 className="text-white font-black uppercase italic text-lg leading-none">Global Settings</h3>
              
              <div className="space-y-4">
                 <SettingItem label="Minimum Deposit" value="৳100" />
                 <SettingItem label="Minimum Withdrawal" value="৳500" />
                 <SettingItem label="Aviator Max Multiplier" value="x500.0" />
                 <SettingItem label="Maintenance Mode" value="OFF" isToggle />
                 <SettingItem label="Bonus Percentage" value="100%" />
              </div>

              <button className="w-full bg-red-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-red-600/20 active:scale-95 transition-all uppercase tracking-widest mt-4">
                SAVE CHANGES
              </button>
            </div>

            <div className="bg-slate-900/50 border border-white/5 p-6 rounded-[2.5rem] space-y-4">
               <h3 className="text-white font-black uppercase italic text-lg leading-none">Global Announcement</h3>
               <textarea 
                 className="w-full bg-slate-950 border border-white/5 rounded-2xl p-4 text-sm text-slate-300 focus:outline-none focus:border-red-500/30 h-32"
                 placeholder="Enter marquee message here..."
               />
               <button className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest">
                 UPDATE MARQUEE
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ label, value, color }: { label: string, value: any, color: string }) => {
  const colorMap: Record<string, string> = {
    blue: 'border-blue-500/20 bg-blue-500/5 text-blue-500',
    indigo: 'border-indigo-500/20 bg-indigo-500/5 text-indigo-500',
    green: 'border-green-500/20 bg-green-500/5 text-green-500',
    orange: 'border-orange-500/20 bg-orange-500/5 text-orange-500',
    red: 'border-red-500/20 bg-red-500/5 text-red-500',
  };

  return (
    <div className={`p-5 rounded-[2.2rem] border ${colorMap[color]} shadow-lg shadow-${color}-500/5 flex flex-col items-center justify-center text-center`}>
      <span className="text-[9px] font-black uppercase tracking-[0.2em] mb-1 opacity-70">{label}</span>
      <span className="text-xl font-black italic tracking-tighter leading-none">{value}</span>
    </div>
  );
};

const SettingItem = ({ label, value, isToggle }: { label: string, value: string, isToggle?: boolean }) => (
  <div className="flex items-center justify-between py-2">
    <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
    {isToggle ? (
      <div className="w-12 h-6 bg-slate-800 rounded-full relative p-1 cursor-pointer">
        <div className={`w-4 h-4 rounded-full bg-slate-500 transition-all ${value === 'ON' ? 'translate-x-6 bg-red-600' : ''}`}></div>
      </div>
    ) : (
      <span className="text-xs font-black text-white italic">{value}</span>
    )}
  </div>
);

export default AdminPanel;
