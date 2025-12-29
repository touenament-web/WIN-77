
import React from 'react';
import { User, TabType, AppNotification } from '../types';
import { Plus, Bell, Megaphone, Sun, Moon } from 'lucide-react';

interface Props {
  user: User;
  onTabChange: (tab: TabType) => void;
  notifications: AppNotification[];
  onOpenNotifications: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const HomeHeader: React.FC<Props> = ({ 
  user, 
  onTabChange, 
  notifications, 
  onOpenNotifications,
  darkMode,
  onToggleDarkMode
}) => {
  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="sticky top-0 z-40 bg-slate-950/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-white/10 p-4">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={onOpenNotifications}
            className="relative p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 active:scale-95 transition-all"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-slate-950">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mb-1">Total Balance</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-white italic tracking-tighter">৳{user.balance.toFixed(2)}</span>
              <button 
                onClick={() => onTabChange('WALLET')}
                className="bg-blue-600 p-1 rounded-full text-white active:scale-90 transition-transform shadow-lg shadow-blue-600/20"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={onToggleDarkMode}
            className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 active:scale-95 transition-all shadow-xl"
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-indigo-400" />}
          </button>
          
          <div className="hidden xs:flex items-center px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full">
             <span className="text-[10px] font-black text-amber-500 uppercase tracking-tight">V.I.P 77</span>
          </div>
        </div>
      </div>

      {/* Advertisement / Notice Box */}
      <div className="relative flex items-center gap-3 bg-indigo-600/10 border border-indigo-500/20 px-3 py-2 rounded-xl overflow-hidden">
        <div className="bg-indigo-600 p-1.5 rounded shadow-lg shadow-indigo-600/20 shrink-0 z-10">
          <Megaphone size={12} className="text-white" />
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="animate-marquee inline-block">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide">
              স্বাগতম Win 77 এ! আপনার প্রথম ডিপোজিটে ১০০% বোনাস পেতে আজই ডিপোজিট করুন। যেকোনো সমস্যায় ২৪/৭ সাপোর্ট এজেন্টের সাথে যোগাযোগ করুন।
            </span>
            <span className="mx-8 text-[11px] font-bold text-indigo-400">•</span>
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide">
              Welcome to Win 77! Join our official Telegram channel for daily promo codes and giveaways. Next big draw at 8:00 PM.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeHeader;
