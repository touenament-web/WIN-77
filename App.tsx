
import React, { useState, useEffect, useCallback } from 'react';
import { User, TabType, Transaction, AppNotification } from './types';
import SplashScreen from './components/SplashScreen';
import AuthScreen from './components/AuthScreen';
import BottomNav from './components/BottomNav';
import HomeHeader from './components/HomeHeader';
import GameView from './components/GameView';
import WalletView from './components/WalletView';
import HistoryView from './components/HistoryView';
import ProfileView from './components/ProfileView';
import AdminPanel from './components/AdminPanel';
import NotificationCenter from './components/NotificationCenter';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('GAME');
  const [darkMode, setDarkMode] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  // Persistence
  useEffect(() => {
    const savedUser = localStorage.getItem('win77_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    const savedTx = localStorage.getItem('win77_tx');
    if (savedTx) setTransactions(JSON.parse(savedTx));

    const savedTheme = localStorage.getItem('win77_theme');
    if (savedTheme) setDarkMode(savedTheme === 'dark');

    const savedUsers = localStorage.getItem('win77_all_users');
    if (savedUsers) setAllUsers(JSON.parse(savedUsers));

    const savedNotifs = localStorage.getItem('win77_notifications');
    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs));
    } else {
      const initialNotif: AppNotification = {
        id: 'welcome',
        title: 'Welcome to Win 77!',
        message: 'Join our official telegram for daily promo codes and giveaways.',
        type: 'PROMO',
        timestamp: new Date().toLocaleString(),
        isRead: false
      };
      setNotifications([initialNotif]);
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('win77_user', JSON.stringify(user));
      // Update the user in the allUsers list
      setAllUsers(prev => {
        const index = prev.findIndex(u => u.uid === user.uid);
        if (index === -1) return [...prev, user];
        const newList = [...prev];
        newList[index] = user;
        return newList;
      });
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('win77_all_users', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('win77_tx', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('win77_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('win77_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const addNotification = useCallback((title: string, message: string, type: AppNotification['type']) => {
    const newNotif: AppNotification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      timestamp: new Date().toLocaleString(),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const handleSplashEnd = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleLogin = (userData: User) => {
    // Check for admin creds (simulated)
    if (userData.email === 'admin@win77.com') {
      userData.isAdmin = true;
    }
    setUser(userData);
    addNotification('Login Successful', `Welcome back, ${userData.firstName}!`, 'SUCCESS');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('win77_user');
    setActiveTab('GAME');
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashEnd} />;
  }

  if (!user) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-md mx-auto relative min-h-screen pb-20 overflow-x-hidden shadow-2xl">
        {activeTab !== 'ADMIN' && (
          <HomeHeader 
            user={user} 
            onTabChange={setActiveTab} 
            notifications={notifications} 
            onOpenNotifications={() => setShowNotificationCenter(true)}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
          />
        )}

        <div className={activeTab === 'ADMIN' ? '' : 'p-4'}>
          {activeTab === 'GAME' && (
            <GameView 
              user={user} 
              setUser={setUser} 
              darkMode={darkMode}
              addNotification={addNotification}
            />
          )}
          {activeTab === 'WALLET' && (
            <WalletView 
              user={user} 
              setUser={setUser} 
              onTransactionAdded={(tx) => {
                const txWithMeta = { 
                  ...tx, 
                  userEmail: user.email, 
                  userName: `${user.firstName} ${user.lastName}` 
                };
                setTransactions([txWithMeta, ...transactions]);
                addNotification(
                  `${tx.type === 'DEPOSIT' ? 'Deposit' : 'Withdrawal'} Requested`,
                  `Your ৳${tx.amount} ${tx.type.toLowerCase()} via ${tx.method} is being processed.`,
                  'INFO'
                );
              }}
            />
          )}
          {activeTab === 'HISTORY' && (
            <HistoryView transactions={transactions.filter(t => t.userEmail === user.email)} />
          )}
          {activeTab === 'PROFILE' && (
            <ProfileView user={user} setUser={setUser} onLogout={handleLogout} onGoAdmin={() => setActiveTab('ADMIN')} />
          )}
          {activeTab === 'ADMIN' && user.isAdmin && (
            <AdminPanel 
              onBack={() => setActiveTab('PROFILE')} 
              users={allUsers}
              setUsers={setAllUsers}
              transactions={transactions}
              setTransactions={setTransactions}
            />
          )}
        </div>

        {activeTab !== 'ADMIN' && <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />}

        {showNotificationCenter && (
          <NotificationCenter 
            notifications={notifications} 
            onClose={() => {
              setShowNotificationCenter(false);
              markAllAsRead();
            }}
          />
        )}
      </div>
    </div>
  );
};

export default App;
