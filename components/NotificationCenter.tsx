
import React from 'react';
import { AppNotification } from '../types';
import { X, Bell, Info, CheckCircle2, Megaphone, AlertTriangle, Clock } from 'lucide-react';

interface Props {
  notifications: AppNotification[];
  onClose: () => void;
}

const NotificationCenter: React.FC<Props> = ({ notifications, onClose }) => {
  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'SUCCESS': return <CheckCircle2 size={20} className="text-green-500" />;
      case 'PROMO': return <Megaphone size={20} className="text-purple-500" />;
      case 'ALERT': return <AlertTriangle size={20} className="text-red-500" />;
      default: return <Info size={20} className="text-blue-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="max-w-md mx-auto h-full flex flex-col">
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
              <Bell size={24} className="text-blue-500" />
            </div>
            <h2 className="text-2xl font-black text-white">Notifications</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 hide-scrollbar">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 opacity-50">
              <Bell size={48} className="mb-4 text-slate-600" />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={`p-4 rounded-2xl border transition-all ${
                  notif.isRead 
                  ? 'bg-slate-900/50 border-white/5' 
                  : 'bg-slate-900 border-blue-500/30 shadow-lg shadow-blue-500/5'
                }`}
              >
                <div className="flex gap-4">
                  <div className="shrink-0 mt-1">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-bold text-white text-sm truncate">{notif.title}</h3>
                      <div className="flex items-center gap-1 text-[9px] text-slate-500 whitespace-nowrap">
                        <Clock size={10} />
                        {notif.timestamp.split(',')[1].trim()}
                      </div>
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed">{notif.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-slate-900/50 border-t border-white/5">
          <button 
            onClick={onClose}
            className="w-full py-4 bg-blue-600 text-white font-black rounded-xl active:scale-[0.98] transition-all"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
