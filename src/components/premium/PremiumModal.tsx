/**
 * @file PremiumModal.tsx
 * @description Subscription upgrade modal for StreamHub Pro / Creator tier with plan switchers and simulated Stripe checkout.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, Sparkles, Zap, Shield, Download, MonitorPlay, Users, CreditCard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose }) => {
  const { user, upgradeToPremium } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleSubscribe = () => {
    setIsProcessing(true);
    setTimeout(() => {
      upgradeToPremium();
      setIsProcessing(false);
      onClose();
    }, 1500);
  };

  const perks = [
    {
      icon: MonitorPlay,
      title: 'Ad-Free Playback',
      desc: 'Watch millions of videos uninterrupted without pre-roll or banner interruptions.'
    },
    {
      icon: Sparkles,
      title: 'Ultra 4K 60FPS & HDR',
      desc: 'Unlock uncompressed bitrate streams and immersive Dolby 5.1 spatial audio.'
    },
    {
      icon: Users,
      title: 'Unlimited Live Watch Parties',
      desc: 'Host rooms with up to 100 synchronized friends and priority low-latency audio.'
    },
    {
      icon: Download,
      title: 'Offline Video Downloads',
      desc: 'Save full high-definition videos directly to your browser cache for offline travel.'
    }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          id="premium-modal-window"
          initial={{ scale: 0.94, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 20 }}
          className="relative w-full max-w-xl bg-[#16161B] border border-[#27272E] rounded-3xl shadow-2xl overflow-hidden z-10"
        >
          {/* Header Banner */}
          <div className="relative p-6 md:p-8 bg-gradient-to-r from-rose-700 via-rose-600 to-amber-700 text-white overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
            <button
              id="close-premium-modal-btn"
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold tracking-wide uppercase backdrop-blur-sm">
                StreamHub Pro
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Elevate Your Streaming Experience
            </h2>
            <p className="text-sm text-white/90 mt-1 max-w-md">
              Zero ads, synchronized ultra HD watch parties, and exclusive creator badges.
            </p>
          </div>

          <div className="p-6 space-y-6">
            {/* Billing Cycle Toggle */}
            <div className="flex justify-center">
              <div className="inline-flex p-1 bg-[#121215] rounded-2xl border border-[#27272E]">
                <button
                  id="billing-monthly-btn"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    billingCycle === 'monthly'
                      ? 'bg-[#1E1E26] text-[#EDEDED] shadow-sm border border-[#27272E]'
                      : 'text-[#71717A] hover:text-[#EDEDED]'
                  }`}
                >
                  Monthly ($11.99/mo)
                </button>
                <button
                  id="billing-yearly-btn"
                  onClick={() => setBillingCycle('yearly')}
                  className={`relative px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    billingCycle === 'yearly'
                      ? 'bg-[#1E1E26] text-[#EDEDED] shadow-sm border border-[#27272E]'
                      : 'text-[#71717A] hover:text-[#EDEDED]'
                  }`}
                >
                  Yearly ($99/yr)
                  <span className="ml-1.5 px-1.5 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded-full">
                    SAVE 30%
                  </span>
                </button>
              </div>
            </div>

            {/* Perks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {perks.map((perk, idx) => {
                const Icon = perk.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#121215] border border-[#27272E]"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-rose-950/40 text-rose-400 border border-rose-500/20 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#EDEDED]">
                        {perk.title}
                      </h4>
                      <p className="text-[11px] text-[#A1A1AA] mt-0.5 leading-relaxed">
                        {perk.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stripe Checkout Action */}
            <div className="pt-2">
              <button
                id="subscribe-now-btn"
                onClick={handleSubscribe}
                disabled={isProcessing || user?.isPremium}
                className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-rose-600 hover:bg-rose-700 active:scale-[0.99] disabled:opacity-75 text-white font-bold rounded-xl shadow-lg shadow-rose-600/30 transition-all"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing Stripe Checkout...</span>
                  </>
                ) : user?.isPremium ? (
                  <>
                    <Check className="w-5 h-5 text-emerald-300" />
                    <span>Already a Pro Member</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>
                      Start 14-Day Free Trial ({billingCycle === 'yearly' ? '$99/year' : '$11.99/month'})
                    </span>
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-[#71717A] mt-2">
                Cancel anytime in 1-click. Secure 256-bit encrypted checkout.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
