'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Play, Users, Clock, Share2, Copy } from 'lucide-react';
import Link from 'next/link';
import { LiveStream } from '@/lib/webrtcService';

interface LiveStreamCardProps {
  stream: LiveStream;
  index?: number;
}

export default function LiveStreamCard({ stream, index = 0 }: LiveStreamCardProps) {
  const formatDuration = (startTime: string) => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const truncateWallet = (wallet: string) => {
    return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
  };

  const copyShareLink = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const streamUrl = `${window.location.origin}/live/${stream.id}`;
    try {
      await navigator.clipboard.writeText(streamUrl);
      alert('Stream link copied to clipboard!');
    } catch (error) {
      // Fallback for browsers that don't support clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = streamUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Stream link copied to clipboard!');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white/10 backdrop-blur-sm rounded-xl overflow-hidden hover:bg-white/20 transition-all duration-300 group"
    >
      <Link href={`/live/${stream.id}`}>
        {/* Stream Thumbnail */}
        <div className="relative aspect-video bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
          <Play className="text-white/80 group-hover:text-white transition-colors" size={48} />
          
          {/* Live Badge */}
          <div className="absolute top-3 left-3 bg-red-600 text-white px-2 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            LIVE
          </div>
          
          {/* Viewer Count */}
          <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 rounded-full text-sm flex items-center gap-1">
            <Users size={14} />
            {stream.viewerCount}
          </div>
        </div>
        
        {/* Stream Info */}
        <div className="p-4">
          <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2">
            {stream.title}
          </h3>
          
          <div className="flex items-center justify-between text-gray-300 text-sm">
            <span className="font-mono">
              {truncateWallet(stream.streamerWallet)}
            </span>
            
            <div className="flex items-center gap-1">
              <Clock size={14} />
              {formatDuration(stream.startTime)}
            </div>
          </div>
          
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-1 text-gray-400 text-sm">
              <Users size={14} />
              {stream.viewerCount} {stream.viewerCount === 1 ? 'viewer' : 'viewers'}
            </div>
            
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={copyShareLink}
                className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
                title="Share stream"
              >
                <Share2 size={14} />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
              >
                Watch
              </motion.button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}