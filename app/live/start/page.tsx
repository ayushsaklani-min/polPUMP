'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAccount } from 'wagmi';
import { motion } from 'framer-motion';
import { Video, VideoOff, Mic, MicOff, Users, MessageCircle, Settings, X, Share2, Copy, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getWebRTCService } from '@/lib/webrtcService';

export default function GoLivePage() {
  const { address, isConnected } = useAccount();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [isLive, setIsLive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [streamTitle, setStreamTitle] = useState('');
  const [viewerCount, setViewerCount] = useState(0);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatMessage, setChatMessage] = useState('');
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streamId, setStreamId] = useState<string | null>(null);

  const copyShareLink = async () => {
    if (!streamId) return;
    
    const streamUrl = `${window.location.origin}/live/${streamId}`;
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

  const shareToSocial = (platform: string) => {
    if (!streamId) return;
    
    const streamUrl = `${window.location.origin}/live/${streamId}`;
    const text = `🔴 LIVE NOW: ${streamTitle} - Watch my live stream!`;
    
    let shareLink = '';
    switch (platform) {
      case 'twitter':
        shareLink = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(streamUrl)}`;
        break;
      case 'telegram':
        shareLink = `https://t.me/share/url?url=${encodeURIComponent(streamUrl)}&text=${encodeURIComponent(text)}`;
        break;
      case 'discord':
        // Discord doesn't have a direct share URL, so we'll copy the message
        const discordMessage = `${text}\n${streamUrl}`;
        navigator.clipboard.writeText(discordMessage);
        alert('Discord message copied to clipboard! Paste it in your Discord channel.');
        return;
    }
    
    if (shareLink) {
      window.open(shareLink, '_blank', 'width=600,height=400');
    }
  };

  useEffect(() => {
    if (!isConnected) {
      router.push('/live');
      return;
    }

    const webrtcService = getWebRTCService();

    // Setup event listeners
    webrtcService.onStreamStarted = (roomId) => {
      setIsLive(true);
      setIsLoading(false);
      setStreamId(roomId);
      console.log('Stream started:', roomId);
      
      // Show share notification
      const streamUrl = `${window.location.origin}/live/${roomId}`;
      setTimeout(() => {
        if (confirm(`🔴 Stream is LIVE!\n\nShare link: ${streamUrl}\n\nClick OK to copy link to clipboard`)) {
          navigator.clipboard.writeText(streamUrl).catch(() => {
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = streamUrl;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
          });
        }
      }, 1000);
    };

    webrtcService.onViewerJoined = (count) => {
      setViewerCount(count);
    };

    webrtcService.onViewerLeft = (count) => {
      setViewerCount(count);
    };

    webrtcService.onChatMessage = (message) => {
      setChatMessages(prev => [...prev, message]);
    };

    webrtcService.onError = (errorMsg) => {
      setError(errorMsg);
      setIsLoading(false);
    };

    return () => {
      // Cleanup
      webrtcService.onStreamStarted = undefined;
      webrtcService.onViewerJoined = undefined;
      webrtcService.onViewerLeft = undefined;
      webrtcService.onChatMessage = undefined;
      webrtcService.onError = undefined;
    };
  }, [isConnected, router]);

  const startPreview = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      setLocalStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError('Failed to access camera/microphone. Please check permissions.');
    }
  };

  const startLiveStream = async () => {
    if (!streamTitle.trim()) {
      setError('Please enter a stream title');
      return;
    }

    setIsLoading(true);
    setError(null);

    const webrtcService = getWebRTCService();
    const success = await webrtcService.startLiveStream(address!, streamTitle);

    if (!success) {
      setIsLoading(false);
    }
  };

  const endLiveStream = () => {
    const webrtcService = getWebRTCService();
    webrtcService.endLiveStream();
    
    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }
    
    setIsLive(false);
    router.push('/live');
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const sendChatMessage = () => {
    if (!chatMessage.trim() || !isLive) return;

    const webrtcService = getWebRTCService();
    webrtcService.sendChatMessage(
      chatMessage,
      address!,
      'Streamer'
    );

    setChatMessage('');
  };

  useEffect(() => {
    if (!localStream) {
      startPreview();
    }
  }, [localStream]);

  if (!isConnected) {
    return null;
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
          <h1 className="text-4xl font-bold text-white flex items-center gap-3">
            <Video className="text-red-500" size={40} />
            {isLive ? 'Live Stream' : 'Go Live'}
          </h1>
          
          {isLive && (
            <div className="flex items-center gap-4">
              <div className="bg-red-600 text-white px-4 py-2 rounded-full font-semibold flex items-center gap-2">
                <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                LIVE
              </div>
              <div className="bg-white/10 text-white px-4 py-2 rounded-full flex items-center gap-2">
                <Users size={18} />
                {viewerCount} viewers
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={copyShareLink}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full flex items-center gap-2 font-semibold"
              >
                <Share2 size={16} />
                Share
              </motion.button>
            </div>
          )}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Stream Area */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-black rounded-xl overflow-hidden aspect-video relative"
            >
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              
              {!videoEnabled && (
                <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                  <VideoOff className="text-gray-400" size={64} />
                </div>
              )}
              
              {/* Stream Controls */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleVideo}
                    className={`p-3 rounded-full ${videoEnabled ? 'bg-white/20' : 'bg-red-600'} text-white`}
                  >
                    {videoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleAudio}
                    className={`p-3 rounded-full ${audioEnabled ? 'bg-white/20' : 'bg-red-600'} text-white`}
                  >
                    {audioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
                  </motion.button>
                </div>
                
                {isLive && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={endLiveStream}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold"
                  >
                    End Stream
                  </motion.button>
                )}
              </div>
            </motion.div>

            {/* Stream Setup */}
            {!isLive && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-6 bg-white/10 backdrop-blur-sm rounded-xl p-6"
              >
                <h2 className="text-2xl font-bold text-white mb-4">Stream Settings</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-white font-semibold mb-2">
                      Stream Title
                    </label>
                    <input
                      type="text"
                      value={streamTitle}
                      onChange={(e) => setStreamTitle(e.target.value)}
                      placeholder="Enter your stream title..."
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                      maxLength={100}
                    />
                  </div>
                  
                  {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
                      {error}
                    </div>
                  )}
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startLiveStream}
                    disabled={isLoading || !streamTitle.trim()}
                    className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-4 rounded-lg font-semibold text-lg flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Starting Stream...
                      </>
                    ) : (
                      <>
                        <Video size={24} />
                        Go Live
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Share Section - Only show when live */}
            {isLive && streamId && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-6 bg-white/10 backdrop-blur-sm rounded-xl p-6"
              >
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <Share2 size={24} />
                  Share Your Live Stream
                </h2>
                
                <div className="space-y-4">
                  {/* Stream URL */}
                  <div>
                    <label className="block text-white font-semibold mb-2">
                      Stream Link
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={`${window.location.origin}/live/${streamId}`}
                        readOnly
                        className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-blue-500"
                      />
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={copyShareLink}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg flex items-center gap-2 font-semibold"
                      >
                        <Copy size={16} />
                        Copy
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => window.open(`/live/${streamId}`, '_blank')}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg flex items-center gap-2 font-semibold"
                      >
                        <ExternalLink size={16} />
                      </motion.button>
                    </div>
                  </div>

                  {/* Social Share Buttons */}
                  <div>
                    <label className="block text-white font-semibold mb-2">
                      Share on Social Media
                    </label>
                    <div className="flex gap-3">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => shareToSocial('twitter')}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold flex-1"
                      >
                        Share on X
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => shareToSocial('telegram')}
                        className="bg-blue-400 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold flex-1"
                      >
                        Telegram
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => shareToSocial('discord')}
                        className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold flex-1"
                      >
                        Discord
                      </motion.button>
                    </div>
                  </div>

                  {/* Tip */}
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-gray-300 text-sm">
                      💡 Tip: Share the link with your community to get more viewers!
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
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
                    <p className="text-sm">Start chatting with your viewers!</p>
                  </div>
                ) : (
                  chatMessages.map((msg, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-blue-400 text-sm">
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
              {isLive && (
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
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}