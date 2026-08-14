/**
 * @file VoiceSearchModal.tsx
 * @description Interactive Voice Search modal with speech visualizer animations and voice command simulation.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, X, Sparkles, Volume2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface VoiceSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => void;
}

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({
  isOpen,
  onClose,
  onSearch
}) => {
  const { showToast } = useAuth();
  const [isListening, setIsListening] = useState(true);
  const [transcript, setTranscript] = useState('');

  const sampleQueries = [
    'Next-generation AI architecture',
    'Lo-Fi coding beats',
    'Unreal Engine 5 physics',
    'TypeScript 5.8 masterclass',
    'Swiss Alps 4K cinematic'
  ];

  useEffect(() => {
    if (!isOpen) {
      setTranscript('');
      return;
    }

    setIsListening(true);
    // Simulate real speech recognition capture after 2 seconds
    const timer = setTimeout(() => {
      const selected = sampleQueries[Math.floor(Math.random() * sampleQueries.length)];
      setTranscript(selected);
      setIsListening(false);

      setTimeout(() => {
        onSearch(selected);
        showToast(`Voice Search: "${selected}"`);
        onClose();
      }, 1200);
    }, 2400);

    return () => clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          id="voice-search-modal-window"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-sm bg-[#16161B] border border-[#27272E] rounded-3xl shadow-2xl p-6 text-center z-10 overflow-hidden"
        >
          <button
            id="close-voice-search-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-[#71717A] hover:text-[#EDEDED] rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-lg font-bold text-[#EDEDED] mb-2">
            {isListening ? 'Listening...' : 'Searching'}
          </h3>

          <p className="text-xs text-[#A1A1AA] mb-8">
            Speak naturally to search videos, creators, and topics
          </p>

          {/* Animated Mic Ring */}
          <div className="relative flex items-center justify-center w-28 h-28 mx-auto mb-6">
            {isListening && (
              <>
                <motion.div
                  animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                  className="absolute inset-0 bg-rose-500/20 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.7, 1], opacity: [0.4, 0, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1.8, delay: 0.4, ease: 'easeInOut' }}
                  className="absolute inset-0 bg-rose-500/15 rounded-full"
                />
              </>
            )}
            <div className="relative flex items-center justify-center w-20 h-20 bg-rose-600 text-white rounded-full shadow-lg shadow-rose-600/30">
              <Mic className="w-9 h-9" />
            </div>
          </div>

          {/* Dynamic Transcript text */}
          <div className="min-h-12 flex items-center justify-center">
            {transcript ? (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-base font-semibold text-[#EDEDED]"
              >
                "{transcript}"
              </motion.div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-[#71717A]">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce delay-200" />
                <span>Say something like "lo-fi beats"</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
