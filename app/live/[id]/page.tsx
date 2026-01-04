'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAccount } from 'wagmi';
import { motion } from 'framer-motion';
import { Video, Users, MessageCircle, ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getWebRTCService, ChatMessage } from '@/lib/webrtcService';

export default function LiveStreamPage() {
  const { address, isConnected } = useAccount();
  const router = useRouter();
  const params = useParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const roomId = params.id as string;
  const [streamInfo, setStreamInfo] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatMessage, setChatMessage] = useState('');
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isConnected_, setIsConnected_] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isConnected) {
      router.push('/live');
      return;
    }

    const webrtcService = getWebRTCService();

    // Setup event listeners
    webrtcService.onRemoteStream = (stream, peerId) => {
      console.log('Received remote stream:', peerId);
      setRemoteStream(stream);
      setIsConnected_(true);
      setLoading(false);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    };

    webrtcService.onChatMessage = (message) => {
      setChatMessages(prev => [...prev, message]);
    };

    webrtcService.onStreamEnded = () => {
      setError('Stream has ended');
      setTimeout(() => {
        router.push('/live');
      }, 3000);
    };

    webrtcService.onError = (errorMsg) => {
      setError(errorMsg);
      setLoading(false);
    };

    // Join the live stream
    webrtcService.joinLiveStream(roomId, address!);

    // Set stream info from room ID (basic parsing)
    const streamerId = roomId.split('_')[1] || 'Unknown';
    setStreamInfo({
      id: roomId,
      streamerId,
      title: 'Live Stream', // This would come from server in real implementation
      startTime: new Date().toISOString()
    });

    return () => {
      // Cleanup
      webrtcService.onRemoteStream = undefined;
      webrtcService.onChatMessage = undefined;
      webrtcService.onStreamEnded = undefined;
      webrtcService.onError = undefined;
    };
  }, [isConnected, router, roomId, address]);

  const sendChatMessage = () => {
    if (!chatMessage.trim() || !isConnected_) return;

    const webrtcService = getWebRTCService();
    const userName = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Anonymous';
    
    webrtcService.sendChatMessage(
      chatMessage,
      address!,
      userName
    );

    setChatMessage('');
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
    }
  };

  if (!isConnected) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/10 backdrop-blur-sm rounded-xl p-8 text-center max-w-md"
        >
          <Video className="mx-auto text-red-500 mb-4" size={64} />
          <h2 className="text-2xl font-bold text-white mb-2">Stream Error</h2>
          <p className="text-gray-300 mb-6">{error}</p>
          <Link href="/live">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Back to Live Streams
            </motion.button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <Link href="/live">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white"
              >
                <ArrowLeft size={24} />
              </motion.button>
            </Link>
            
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Video className="text-red-500" size={32} />
                {streamInfo?.title || 'Live Stream'}
              </h1>
              <p className="text-gray-300">
                Streamer: {streamInfo?.streamerId}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-red-600 text-white px-4 py-2 rounded-full font-semibold flex items-center gap-2">
              <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              LIVE
            </div>
            <div className="bg-white/10 text-white px-4 py-2 rounded-full flex items-center gap-2">
              <Users size={18} />
              {viewerCount} viewers
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Video Area */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-black rounded-xl overflow-hidden aspect-video relative"
            >
              {loading ? (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                    <p className="text-white">Connecting to stream...</p>
                  </div>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}
              
              {/* Video Controls */}
              <div className="absolute bottom-4 right-4">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleMute}
                  className="p-3 bg-black/50 hover:bg-black/70 rounded-full text-white"
                >
                  {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </motion.button>
              </div>
            </motion.div>

            {/* Stream Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-6 bg-white/10 backdrop-blur-sm rounded-xl p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-2">
                {streamInfo?.title || 'Live Stream'}
              </h2>
              <div className="flex items-center justify-between text-gray-300">
                <div className="flex items-center gap-4">
                  <span>Streamer: {streamInfo?.streamerId}</span>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Users size={16} />
                    {viewerCount} watching
                  </div>
                </div>
                <div className="text-sm">
                  Started {streamInfo?.startTime && new Date(streamInfo.startTime).toLocaleTimeString()}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Chat Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl h-[600px] flex flex-col"
            >
              <div className="p-4 border-b border-white/20">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <MessageCircle size={24} />
                  Live Chat
                </h3>
              </div>
              
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.length === 0 ? (
                  <div className="text-center text-gray-400 mt-8">
                    <MessageCircle size={48} className="mx-auto mb-2 opacity-50" />
                    <p>No messages yet</p>
                    <p className="text-sm">Be the first to say hello!</p>
                  </div>
                ) : (
                  chatMessages.map((msg, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`font-semibold text-sm ${
                          msg.senderName === 'Streamer' ? 'text-red-400' : 'text-blue-400'
                        }`}>
                          {msg.senderName}
                        </span>
                        <span className="text-gray-500 text-xs">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-white text-sm">{msg.message}</p>
                    </div>
                  ))
                )}
              </div>
              
              {/* Chat Input */}
              <div className="p-4 border-t border-white/20">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 text-sm"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={sendChatMessage}
                    disabled={!chatMessage.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg font-semibold text-sm"
                  >
                    Send
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Connection Status */}
        {!isConnected_ && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 bg-yellow-500/20 border border-yellow-500 text-yellow-200 px-6 py-4 rounded-lg text-center"
          >
            <p className="font-semibold">Connecting to stream...</p>
            <p className="text-sm">Please wait while we establish the connection.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}