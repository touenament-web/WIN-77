
import React, { useState } from 'react';
import { User } from '../types';
import { UserCircle, Camera, Copy, Check, LogOut, ShieldCheck, HelpCircle, LayoutDashboard } from 'lucide-react';

interface Props {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  onLogout: () => void;
  onGoAdmin?: () => void;
}

const ProfileView: React.FC<Props> = ({ user, setUser, onLogout, onGoAdmin }) => {
  const [copied, setCopied] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [vData, setVData] = useState({
    phone: '',
    age: '',
    address: '',
    gender: 'MALE'
  });

  const handleCopy = () => {
    navigator.clipboard.writeText(user.uid);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const changeAvatar = () => {
    const sequence: ('BOY' | 'GIRL' | 'OLD')[] = ['BOY', 'GIRL', 'OLD'];
    const currentIdx = sequence.indexOf(user.avatar);
    const nextAvatar = sequence[(currentIdx + 1) % 3];
    setUser(prev => prev ? { ...prev, avatar: nextAvatar } : null);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setUser(prev => prev ? {
      ...prev,
      isVerified: true,
      phone: vData.phone,
      age: vData.age,
      address: vData.address,
      gender: vData.gender
    } : null);
    setIsVerifying(false);
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col items-center">
        <div className="relative mb-4 group cursor-pointer" onClick={changeAvatar}>
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-600 shadow-2xl transition-transform group-hover:scale-105">
            <img 
              src={`https://picsum.photos/seed/${user.avatar}/200/200`} 
              className="w-full h-full object-cover" 
              alt="Avatar"
            />
          </div>
          <div className="absolute bottom-1 right-1 bg-blue-600 p-2 rounded-full text-white shadow-lg">
            <Camera size={18} />
          </div>
        </div>
        
        <h2 className="text-2xl font-black text-white">{user.firstName} {user.lastName}</h2>
        <p className="text-slate-500 text-sm font-medium">{user.email}</p>
        
        <div className="mt-6 flex items-center gap-4">
          <div className="flex flex-col items-center px-6 py-2 bg-slate-900 rounded-2xl border border-white/5">
            <span className="text-[10px] text-slate-500 font-bold uppercase mb-1">Status</span>
            <span className={`text-xs font-black uppercase ${user.isVerified ? 'text-green-500' : 'text-orange-500'}`}>
              {user.isVerified ? 'Verified' : 'Unverified'}
            </span>
          </div>
          <div className="flex flex-col items-center px-6 py-2 bg-slate-900 rounded-2xl border border-white/5">
            <span className="text-[10px] text-slate-500 font-bold uppercase mb-1">UID</span>
            <button onClick={handleCopy} className="flex items-center gap-1 text-xs font-black text-blue-500">
              {user.uid.slice(0, 8)}... {copied ? <Check size={12} /> : <Copy size={12} />}
            </button>
          </div>
        </div>
      </div>

      {user.isAdmin && (
        <button 
          onClick={onGoAdmin}
          className="w-full bg-red-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-red-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 uppercase tracking-widest border border-white/10"
        >
          <LayoutDashboard size={20} />
          ADMIN DASHBOARD
        </button>
      )}

      {!user.isVerified && !isVerifying && (
        <button 
          onClick={() => setIsVerifying(true)}
          className="w-full bg-blue-600/10 border border-blue-500/30 py-4 rounded-2xl flex items-center justify-center gap-2 text-blue-400 font-black hover:bg-blue-600/20 transition-all"
        >
          <ShieldCheck size={20} />
          VERIFY ACCOUNT NOW
        </button>
      )}

      {isVerifying && (
        <form onSubmit={handleVerify} className="bg-slate-900 p-6 rounded-3xl border border-white/5 space-y-4">
          <h3 className="text-lg font-black text-white mb-4">Complete Verification</h3>
          <div className="space-y-4">
            <input required placeholder="Phone Number" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white" value={vData.phone} onChange={e => setVData({...vData, phone: e.target.value})} />
            <input required placeholder="Age" type="number" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white" value={vData.age} onChange={e => setVData({...vData, age: e.target.value})} />
            <input required placeholder="Full Address" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white" value={vData.address} onChange={e => setVData({...vData, address: e.target.value})} />
            <select className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white appearance-none" value={vData.gender} onChange={e => setVData({...vData, gender: e.target.value})}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
            <button type="submit" className="w-full bg-blue-600 text-white font-black py-4 rounded-xl shadow-lg mt-4">SUBMIT FOR REVIEW</button>
          </div>
        </form>
      )}

      {user.isVerified && (
        <div className="bg-slate-900 p-6 rounded-3xl border border-white/5 space-y-4">
          <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Account Details</h3>
          <div className="space-y-3">
            <DetailItem label="Phone" value={user.phone || ''} />
            <DetailItem label="Age" value={user.age || ''} />
            <DetailItem label="Address" value={user.address || ''} />
            <DetailItem label="Gender" value={user.gender || ''} />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <button className="w-full flex items-center justify-between p-4 bg-slate-900 rounded-2xl border border-white/5 hover:bg-slate-800 transition-colors">
          <div className="flex items-center gap-3">
            <HelpCircle size={20} className="text-slate-400" />
            <span className="font-bold text-white text-sm">Support Center</span>
          </div>
          <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded font-black">24/7</span>
        </button>

        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 p-4 text-red-500 font-black uppercase text-sm"
        >
          <LogOut size={18} />
          LOG OUT ACCOUNT
        </button>
      </div>

      <p className="text-center text-slate-700 text-[10px] font-black uppercase tracking-widest">Win 77 Version 3.4.0</p>
    </div>
  );
};

const DetailItem = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
    <span className="text-xs text-slate-500 font-medium">{label}</span>
    <span className="text-xs text-white font-black uppercase">{value}</span>
  </div>
);

export default ProfileView;
