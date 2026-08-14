/**
 * @file ShareModal.tsx
 * @description Rich share dialog with copyable URL, start-at-timestamp toggle, embed code, and social share links.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, Share2, Code, Twitter, Facebook, Send, Linkedin } from 'lucide-react';
import { Video } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { formatDuration } from '../../utils/formatters';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: Video;
  currentTime?: number;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  video,
  currentTime = 0
}) => {
  const { showToast } = useAuth();
  const [includeTimestamp, setIncludeTimestamp] = useState(false);
  const [copied, setCopied] = useState(false);
  const [embedCopied, setEmbedCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'link' | 'embed'>('link');

  if (!isOpen) return null;

  const currentSeconds = Math.floor(currentTime);
  const baseUrl = window.location.origin;
  const shareUrl = includeTimestamp && currentSeconds > 0
    ? `${baseUrl}/watch/${video.id}?t=${currentSeconds}`
    : `${baseUrl}/watch/${video.id}`;

  const embedCode = `<iframe width="560" height="315" src="${video.videoUrl}" title="${video.title}" frameborder="0" allowfullscreen></iframe>`;

  const copyToClipboard = (text: string, isEmbed = false) => {
    navigator.clipboard.writeText(text);
    if (isEmbed) {
      setEmbedCopied(true);
      setTimeout(() => setEmbedCopied(false), 2000);
      showToast('Embed code copied to clipboard!');
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast('Link copied to clipboard! 📋');
    }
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
          id="share-modal-window"
          initial={{ scale: 0.94, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md bg-[#16161B] border border-[#27272E] rounded-2xl shadow-2xl overflow-hidden z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[#1F1F24]">
            <div className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-rose-500" />
              <h2 className="text-base font-bold text-[#EDEDED]">
                Share Video
              </h2>
            </div>
            <button
              id="close-share-modal-btn"
              onClick={onClose}
              className="p-1.5 text-[#71717A] hover:text-[#EDEDED] hover:bg-[#1E1E26] rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* Tabs */}
            <div className="flex border-b border-[#1F1F24]">
              <button
                id="share-tab-link"
                onClick={() => setActiveTab('link')}
                className={`pb-2.5 px-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'link'
                    ? 'border-rose-500 text-rose-400'
                    : 'border-transparent text-[#71717A] hover:text-[#EDEDED]'
                }`}
              >
                Share Link
              </button>
              <button
                id="share-tab-embed"
                onClick={() => setActiveTab('embed')}
                className={`pb-2.5 px-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'embed'
                    ? 'border-rose-500 text-rose-400'
                    : 'border-transparent text-[#71717A] hover:text-[#EDEDED]'
                }`}
              >
                Embed Video
              </button>
            </div>

            {activeTab === 'link' ? (
              <>
                {/* Social Buttons */}
                <div className="grid grid-cols-4 gap-2 pt-1">
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(video.title)}&url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center justify-center p-3 bg-[#121215] border border-[#27272E] hover:border-sky-500/40 text-[#EDEDED] hover:text-sky-400 rounded-xl transition-all"
                  >
                    <Twitter className="w-5 h-5 mb-1 text-sky-400" />
                    <span className="text-xs">X / Twitter</span>
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center justify-center p-3 bg-[#121215] border border-[#27272E] hover:border-blue-500/40 text-[#EDEDED] hover:text-blue-400 rounded-xl transition-all"
                  >
                    <Facebook className="w-5 h-5 mb-1 text-blue-500" />
                    <span className="text-xs">Facebook</span>
                  </a>
                  <a
                    href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(video.title)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center justify-center p-3 bg-[#121215] border border-[#27272E] hover:border-sky-500/40 text-[#EDEDED] hover:text-sky-400 rounded-xl transition-all"
                  >
                    <Send className="w-5 h-5 mb-1 text-sky-400" />
                    <span className="text-xs">Telegram</span>
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center justify-center p-3 bg-[#121215] border border-[#27272E] hover:border-indigo-500/40 text-[#EDEDED] hover:text-indigo-400 rounded-xl transition-all"
                  >
                    <Linkedin className="w-5 h-5 mb-1 text-indigo-400" />
                    <span className="text-xs">LinkedIn</span>
                  </a>
                </div>

                {/* URL Input Box */}
                <div className="flex items-center gap-2 p-1.5 bg-[#121215] rounded-xl border border-[#27272E]">
                  <input
                    id="share-link-input"
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 bg-transparent px-2.5 text-xs text-[#EDEDED] outline-none select-all truncate"
                  />
                  <button
                    id="copy-share-url-btn"
                    onClick={() => copyToClipboard(shareUrl)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold active:scale-95 transition-all shrink-0 shadow-sm"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {/* Timestamp Checkbox */}
                {currentTime > 0 && (
                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      id="share-timestamp-checkbox"
                      type="checkbox"
                      checked={includeTimestamp}
                      onChange={e => setIncludeTimestamp(e.target.checked)}
                      className="w-4 h-4 accent-rose-600 rounded border-[#27272E]"
                    />
                    <span className="text-xs text-[#A1A1AA]">
                      Start at <strong className="font-semibold text-[#EDEDED]">{formatDuration(currentSeconds)}</strong>
                    </span>
                  </label>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <textarea
                  id="share-embed-textarea"
                  readOnly
                  rows={4}
                  value={embedCode}
                  className="w-full p-2.5 bg-[#121215] text-[#EDEDED] font-mono text-xs rounded-xl border border-[#27272E] focus:outline-none select-all"
                />
                <button
                  id="copy-embed-code-btn"
                  onClick={() => copyToClipboard(embedCode, true)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold active:scale-98 transition-all shadow-sm"
                >
                  {embedCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Code className="w-4 h-4" />}
                  <span>{embedCopied ? 'Embed Code Copied!' : 'Copy Embed Code'}</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
