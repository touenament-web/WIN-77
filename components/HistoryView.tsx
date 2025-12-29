
import React from 'react';
import { Transaction } from '../types';
import { ArrowDownLeft, ArrowUpRight, Clock, CheckCircle2, XCircle } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

const HistoryView: React.FC<Props> = ({ transactions }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-white">Transaction Logs</h2>
        <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-900 px-2 py-1 rounded">Latest 50</span>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-900 rounded-3xl border border-dashed border-white/10">
          <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
            <Clock size={32} className="text-slate-600" />
          </div>
          <p className="text-slate-500 font-medium">No transactions found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div key={tx.id} className="bg-slate-900 p-4 rounded-2xl border border-white/5 flex items-center gap-4 group transition-all hover:bg-slate-800/80">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tx.type === 'DEPOSIT' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                {tx.type === 'DEPOSIT' ? <ArrowDownLeft size={24} /> : <ArrowUpRight size={24} />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-black text-white text-sm uppercase">{tx.type}</span>
                  <span className="text-[10px] font-bold text-slate-500 px-1.5 py-0.5 bg-slate-950 rounded border border-white/5">{tx.method}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-medium truncate">{tx.date} • ID: {tx.id}</div>
              </div>

              <div className="text-right">
                <div className={`font-black text-lg ${tx.type === 'DEPOSIT' ? 'text-green-500' : 'text-orange-500'}`}>
                  {tx.type === 'DEPOSIT' ? '+' : '-'}৳{tx.amount}
                </div>
                <div className={`flex items-center justify-end gap-1 text-[10px] font-black uppercase ${
                  tx.status === 'SUCCESS' ? 'text-green-500' : 
                  tx.status === 'CANCEL' ? 'text-red-500' : 
                  'text-blue-500 animate-pulse'
                }`}>
                  {tx.status === 'SUCCESS' ? <CheckCircle2 size={12} /> : 
                   tx.status === 'CANCEL' ? <XCircle size={12} /> : 
                   <Clock size={12} />}
                  {tx.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryView;
