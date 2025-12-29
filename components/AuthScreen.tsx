
import React, { useState } from 'react';
import { User } from '../types';
import { Eye, EyeOff, Mail, Lock, User as UserIcon, ShieldCheck } from 'lucide-react';

interface Props {
  onLogin: (user: User) => void;
}

const AuthScreen: React.FC<Props> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate auth
    const newUser: User = {
      firstName: formData.firstName || 'User',
      lastName: formData.lastName || '77',
      email: formData.email,
      balance: 0,
      uid: Math.random().toString().slice(2, 14),
      avatar: 'BOY',
      isVerified: false
    };
    
    onLogin(newUser);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-blue-500 mb-2">Win 77</h1>
          <p className="text-slate-400">{isLogin ? 'Login to your account' : 'Create new account'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <UserIcon className="absolute left-3 top-3.5 text-slate-500" size={18} />
                <input
                  required
                  type="text"
                  placeholder="First Name"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500"
                  value={formData.firstName}
                  onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                />
              </div>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3.5 text-slate-500" size={18} />
                <input
                  required
                  type="text"
                  placeholder="Last Name"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500"
                  value={formData.lastName}
                  onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                />
              </div>
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-slate-500" size={18} />
            <input
              required
              type="email"
              placeholder="Email Address"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-slate-500" size={18} />
            <input
              required
              type={showPassword ? 'text' : 'password'}
              placeholder="6-Digit Password"
              minLength={6}
              maxLength={6}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-12 text-white focus:outline-none focus:border-blue-500"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3.5 text-slate-500 hover:text-white"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
          >
            {isLogin ? 'LOG IN' : 'REGISTER NOW'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span className="text-blue-500 font-semibold">
              {isLogin ? 'Register Here' : 'Login Here'}
            </span>
          </button>
        </div>

        <div className="mt-12 flex justify-center items-center gap-2 text-slate-600 text-xs">
          <ShieldCheck size={14} />
          Secure 256-bit SSL Encrypted
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
