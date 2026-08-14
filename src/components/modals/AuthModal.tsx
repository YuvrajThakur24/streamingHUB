/**
 * @file AuthModal.tsx
 * @description Authentication modal supporting user registration, sign in, and instant one-click demo role switching.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User as UserIcon, Sparkles, Video, Eye, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin'
}) => {
  const { login, register, loginAsDemo } = useAuth();
  const [isSignUp, setIsSignUp] = useState(initialMode === 'signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [handle, setHandle] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp) {
      if (!name || !email) return;
      register(name, email, handle || name.toLowerCase().replace(/\s+/g, ''));
    } else {
      if (!email) return;
      login(email, password);
    }
    onClose();
  };

  const handleDemoClick = (role: 'creator' | 'viewer' | 'premium') => {
    loginAsDemo(role);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          id="auth-modal-window"
          initial={{ scale: 0.94, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-[#16161B] border border-[#27272E] rounded-2xl shadow-2xl overflow-hidden z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[#1F1F24]">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-rose-600 text-white font-bold shadow-md shadow-rose-600/30">
                <Video className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-[#EDEDED]">
                {isSignUp ? 'Join StreamHub' : 'Sign in to StreamHub'}
              </h2>
            </div>
            <button
              id="close-auth-modal-btn"
              onClick={onClose}
              className="p-1.5 text-[#71717A] hover:text-[#EDEDED] hover:bg-[#1E1E26] rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Quick Demo Switcher */}
            <div className="p-3.5 bg-[#121215] rounded-xl border border-[#27272E]">
              <p className="text-xs font-semibold text-[#71717A] uppercase tracking-wider mb-2.5">
                Instant Test Profiles (One-Click)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  id="quick-demo-creator-btn"
                  onClick={() => handleDemoClick('creator')}
                  className="flex flex-col items-center justify-center p-2.5 bg-[#16161B] hover:bg-rose-950/20 hover:border-rose-500 border border-[#27272E] rounded-xl text-xs font-medium text-[#EDEDED] transition-all group"
                >
                  <Video className="w-4 h-4 text-rose-500 mb-1 group-hover:scale-110 transition-transform" />
                  <span>Creator</span>
                </button>
                <button
                  id="quick-demo-premium-btn"
                  onClick={() => handleDemoClick('premium')}
                  className="flex flex-col items-center justify-center p-2.5 bg-[#16161B] hover:bg-amber-950/20 hover:border-amber-500 border border-[#27272E] rounded-xl text-xs font-medium text-[#EDEDED] transition-all group"
                >
                  <Sparkles className="w-4 h-4 text-amber-500 mb-1 group-hover:scale-110 transition-transform" />
                  <span>Pro Member</span>
                </button>
                <button
                  id="quick-demo-viewer-btn"
                  onClick={() => handleDemoClick('viewer')}
                  className="flex flex-col items-center justify-center p-2.5 bg-[#16161B] hover:bg-rose-950/20 hover:border-rose-500 border border-[#27272E] rounded-xl text-xs font-medium text-[#EDEDED] transition-all group"
                >
                  <Eye className="w-4 h-4 text-rose-400 mb-1 group-hover:scale-110 transition-transform" />
                  <span>Viewer</span>
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {isSignUp && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                      Display Name
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-2.5 w-4 h-4 text-[#71717A]" />
                      <input
                        id="auth-name-input"
                        type="text"
                        required
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Elena Vance"
                        className="w-full pl-9 pr-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                      Channel Handle
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-xs font-bold text-[#71717A]">@</span>
                      <input
                        id="auth-handle-input"
                        type="text"
                        value={handle}
                        onChange={e => setHandle(e.target.value)}
                        placeholder="elenavance"
                        className="w-full pl-8 pr-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-[#71717A]" />
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-[#71717A]" />
                  <input
                    id="auth-password-input"
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                id="auth-submit-btn"
                type="submit"
                className="w-full mt-2 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white font-semibold rounded-xl text-sm shadow-md shadow-rose-600/25 transition-all"
              >
                {isSignUp ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            {/* Toggle */}
            <div className="text-center pt-2">
              <button
                id="toggle-auth-mode-btn"
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs text-[#71717A] hover:text-rose-400 transition-colors"
              >
                {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
