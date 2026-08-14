/**
 * @file Toast.tsx
 * @description Toast snackbar component for real-time user action feedback with smooth entrance animations.
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Toast: React.FC = () => {
  const { toast } = useAuth();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          id="global-toast-notification"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-[#16161B]/95 text-white backdrop-blur-md rounded-2xl shadow-2xl border border-[#27272E]"
        >
          <div className="flex items-center justify-center w-7 h-7 rounded-xl bg-rose-600/20 text-rose-400 shrink-0 border border-rose-500/20">
            {toast.includes('Pro') || toast.includes('🎉') ? (
              <Sparkles className="w-4 h-4 text-amber-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-rose-400" />
            )}
          </div>
          <p className="text-xs font-semibold pr-2 text-[#EDEDED]">{toast}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
