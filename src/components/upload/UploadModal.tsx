/**
 * @file UploadModal.tsx
 * @description Professional Studio Upload interface supporting drag-and-drop video ingestion,
 * simulated HLS transcoding pipelines, thumbnail selection, metadata tagging, and visibility controls.
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Upload,
  Film,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  FileVideo,
  Sparkles,
  Layers,
  Lock,
  Globe,
  EyeOff
} from 'lucide-react';
import { VideoCategory, VideoVisibility } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete?: (videoId: string) => void;
}

const CATEGORIES: VideoCategory[] = [
  'Technology',
  'Gaming',
  'Music',
  'Education',
  'Design',
  'Cinematic',
  'Podcasts',
  'Travel'
];

const PRESET_THUMBNAILS = [
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80'
];

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onUploadComplete
}) => {
  const { user, uploadVideo, showToast } = useAuth();

  const [step, setStep] = useState<'select' | 'processing' | 'details' | 'success'>('select');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStage, setProcessingStage] = useState('');

  // Form Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<VideoCategory>('Technology');
  const [tagsInput, setTagsInput] = useState('tech, tutorial, coding');
  const [visibility, setVisibility] = useState<VideoVisibility>('public');
  const [selectedThumbnail, setSelectedThumbnail] = useState(PRESET_THUMBNAILS[0]);
  const [customThumbnailUrl, setCustomThumbnailUrl] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      startProcessing(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      startProcessing(e.target.files[0]);
    }
  };

  const startProcessing = (file: File) => {
    setSelectedFileName(file.name);
    setTitle(file.name.replace(/\.[^/.]+$/, ''));
    setStep('processing');
    setUploadProgress(0);

    const stages = [
      { progress: 25, label: 'Uploading raw video chunk payload...' },
      { progress: 50, label: 'Transcoding multi-bitrate HLS streams (1080p, 720p, 480p)...' },
      { progress: 75, label: 'Extracting AAC audio & generating preview keyframes...' },
      { progress: 100, label: 'HLS manifest ready. Complete metadata to publish!' }
    ];

    let currentStage = 0;
    const interval = setInterval(() => {
      if (currentStage < stages.length) {
        setUploadProgress(stages[currentStage].progress);
        setProcessingStage(stages[currentStage].label);
        currentStage++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setStep('details');
        }, 500);
      }
    }, 650);
  };

  const handlePublish = () => {
    if (!title.trim()) {
      showToast('Please provide a video title');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const createdVideo = uploadVideo({
      title: title.trim(),
      description: description.trim() || 'Uploaded via StreamHub Creator Studio.',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnailUrl: customThumbnailUrl.trim() || selectedThumbnail,
      duration: 360,
      category,
      tags: tags.length ? tags : ['StreamHub', 'Video'],
      channelId: user?.channelId || user?.id || 'ch-my-channel',
      channelName: user?.name || 'Creator Studio',
      channelAvatar: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      visibility,
      qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
    });

    setStep('success');
    if (onUploadComplete) {
      onUploadComplete(createdVideo.id);
    }
  };

  const resetModal = () => {
    setStep('select');
    setSelectedFileName('');
    setUploadProgress(0);
    setTitle('');
    setDescription('');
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
          className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          id="upload-modal-window"
          initial={{ scale: 0.94, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 15 }}
          className="relative w-full max-w-2xl bg-[#16161B] border border-[#27272E] rounded-2xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[#1F1F24] shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-rose-600 text-white font-bold shadow-md shadow-rose-600/30">
                <Upload className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-[#EDEDED]">
                StreamHub Creator Studio
              </h2>
            </div>
            <button
              id="close-upload-modal-btn"
              onClick={onClose}
              className="p-1.5 text-[#71717A] hover:text-[#EDEDED] hover:bg-[#1E1E26] rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content Body */}
          <div className="p-6 overflow-y-auto space-y-6">
            {/* Step 1: File Dropzone */}
            {step === 'select' && (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 ${
                  dragActive
                    ? 'border-rose-500 bg-rose-950/20 scale-[0.99]'
                    : 'border-[#27272E] hover:border-rose-500/70 hover:bg-[#121215]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  id="video-file-picker-input"
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-rose-950/40 text-rose-400 mb-4 shadow-inner border border-rose-500/20">
                  <Film className="w-8 h-8" />
                </div>
                <h3 className="text-base font-semibold text-[#EDEDED] mb-1">
                  Drag and drop video files to upload
                </h3>
                <p className="text-xs text-[#71717A] mb-4 text-center max-w-sm">
                  Supports MP4, WebM, MOV, and MKV. Automatic multi-bitrate HLS encoding.
                </p>
                <button
                  type="button"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors"
                >
                  Select Files
                </button>
              </div>
            )}

            {/* Step 2: Transcoding & HLS Processing */}
            {step === 'processing' && (
              <div className="py-8 text-center space-y-6">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-rose-500/10 text-rose-400 mx-auto">
                  <Layers className="w-8 h-8 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#EDEDED]">
                    Processing "{selectedFileName}"
                  </h3>
                  <p className="text-xs text-[#71717A] mt-1">
                    {processingStage}
                  </p>
                </div>
                <div className="w-full bg-[#121215] rounded-full h-3 overflow-hidden border border-[#27272E]">
                  <motion.div
                    className="bg-rose-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-[#A1A1AA]">
                  {uploadProgress}% Complete
                </span>
              </div>
            )}

            {/* Step 3: Video Details & Metadata */}
            {step === 'details' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Video Title *
                  </label>
                  <input
                    id="upload-video-title-input"
                    type="text"
                    required
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Enter an engaging video title"
                    className="w-full px-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Description
                  </label>
                  <textarea
                    id="upload-video-description-input"
                    rows={3}
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Tell viewers about your video..."
                    className="w-full px-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none"
                  />
                </div>

                {/* Category & Visibility */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                      Category
                    </label>
                    <select
                      id="upload-category-select"
                      value={category}
                      onChange={e => setCategory(e.target.value as VideoCategory)}
                      className="w-full px-3 py-2 bg-[#121215] text-[#EDEDED] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none"
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat} className="bg-[#16161B] text-[#EDEDED]">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                      Visibility
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setVisibility('public')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-xl border transition-all ${
                          visibility === 'public'
                            ? 'border-rose-500 bg-rose-950/30 text-rose-400'
                            : 'border-[#27272E] text-[#71717A] hover:text-[#EDEDED] bg-[#121215]'
                        }`}
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Public</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibility('unlisted')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-xl border transition-all ${
                          visibility === 'unlisted'
                            ? 'border-rose-500 bg-rose-950/30 text-rose-400'
                            : 'border-[#27272E] text-[#71717A] hover:text-[#EDEDED] bg-[#121215]'
                        }`}
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Unlisted</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Thumbnail Picker */}
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-2">
                    Select Thumbnail Frame
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {PRESET_THUMBNAILS.map((thumb, idx) => (
                      <div
                        key={idx}
                        onClick={() => setSelectedThumbnail(thumb)}
                        className={`relative aspect-video rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          selectedThumbnail === thumb && !customThumbnailUrl
                            ? 'border-rose-500 ring-2 ring-rose-500/30'
                            : 'border-[#27272E] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={thumb} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Tags (Comma Separated)
                  </label>
                  <input
                    id="upload-tags-input"
                    type="text"
                    value={tagsInput}
                    onChange={e => setTagsInput(e.target.value)}
                    placeholder="react, tailwind, webdev"
                    className="w-full px-3 py-2 bg-[#121215] text-[#EDEDED] placeholder-[#71717A] rounded-xl text-sm border border-[#27272E] focus:border-rose-500 focus:outline-none"
                  />
                </div>

                {/* Publish Button */}
                <div className="pt-3">
                  <button
                    id="publish-video-btn"
                    type="button"
                    onClick={handlePublish}
                    className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 active:scale-[0.99] text-white font-bold rounded-xl text-sm shadow-md shadow-rose-600/30 transition-all"
                  >
                    Publish to StreamHub 🚀
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Success */}
            {step === 'success' && (
              <div className="py-8 text-center space-y-4">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-[#EDEDED]">
                  Your video is published!
                </h3>
                <p className="text-xs text-[#71717A] max-w-sm mx-auto">
                  It is now live on your channel and distributed across StreamHub's global edge network.
                </p>
                <button
                  id="finish-upload-btn"
                  onClick={resetModal}
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs transition-all shadow-sm"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
