
export type TabType = 'GAME' | 'WALLET' | 'HISTORY' | 'PROFILE' | 'ADMIN';

export interface User {
  firstName: string;
  lastName: string;
  email: string;
  balance: number;
  uid: string;
  avatar: 'BOY' | 'GIRL' | 'OLD';
  isVerified: boolean;
  isAdmin?: boolean;
  phone?: string;
  age?: string;
  address?: string;
  gender?: string;
}

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAW';
  method: 'BKASH' | 'NAGAD' | 'ROCKET' | 'AGENT';
  amount: number;
  status: 'PENDING' | 'SUCCESS' | 'CANCEL';
  date: string;
  userEmail: string;
  userName: string;
}

export interface BetRecord {
  id: string;
  user: string;
  amount: number;
  multiplier?: number;
  payout?: number;
  status: 'WIN' | 'LOSS' | 'PENDING';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'PROMO' | 'ALERT';
  timestamp: string;
  isRead: boolean;
}

export interface AdminSettings {
  minDeposit: number;
  minWithdraw: number;
  supportLink: string;
  noticeText: string;
}
