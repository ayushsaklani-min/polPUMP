'use client';

import React, { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { motion } from 'framer-motion';
import { Video, Users, Clock, Play, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getWebRTCService, LiveStream } from '@/lib/webrtcService';
import LiveStreamCard from '@/components/webrtc/LiveStreamCard';
import StreamDashboard from '@/components/webrtc/StreamDashboard';

export default function LivePage() {
  const { address, isConnected } = useAccount();
  const [liveStreams, setLiveStreams] = useState<LiveStream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const webrtcService = getWebRTCService();

    // Setup event listeners
    webrtcService.onLiveListUpdate = (streams) => {
      setLiveStreams(streams);
      setLoading(false);
    };

    // Request initial live list
    webrtcService.requestLiveList();

    return () => {
      // Cleanup listeners
      webrtcService.onLiveListUpdate = undefined;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
          </div>
        </div>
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
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-4 flex items-center justify-center gap-3">
            <Video className="text-red-500" size={48} />
            WebRTC Live Streams
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Real-time P2P streaming with ultra-low latency
          </p>
          
          {/* Go Live Button */}
          {isConnected && (
            <Link href="/live/start">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl font-semibold text-lg flex items-center gap-2 mx-auto transition-colors"
              >
                <Video size={24} />
                Go Live
              </motion.button>
            </Link>
          )}
        </motion.div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/10 backdrop-blur-sm">
            <TabsTrigger value="browse" className="text-white data-[state=active]:bg-white/20">
              Browse Streams
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="text-white data-[state=active]:bg-white/20">
              My Dashboard
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-white data-[state=active]:bg-white/20">
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Browse Streams Tab */}
          <TabsContent value="browse" className="mt-8">
            {liveStreams.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <Video className="mx-auto text-gray-500 mb-4" size={64} />
                <h3 className="text-2xl font-semibold text-white mb-2">No Live Streams</h3>
                <p className="text-gray-400 mb-8">Be the first to go live!</p>
                
                {isConnected ? (
                  <Link href="/live/start">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 mx-auto"
                    >
                      <Video size={20} />
                      Start Streaming
                    </motion.button>
                  </Link>
                ) : (
                  <p className="text-gray-500">Connect your wallet to start streaming</p>
                )}
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liveStreams.map((stream, index) => (
                  <LiveStreamCard
                    key={stream.id}
                    stream={stream}
                    index={index}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="mt-8">
            {isConnected ? (
              <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6">
                <StreamDashboard />
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-white/5 backdrop-blur-sm rounded-xl"
              >
                <Users className="mx-auto text-gray-500 mb-4" size={64} />
                <h3 className="text-2xl font-semibold text-white mb-2">Connect Wallet</h3>
                <p className="text-gray-400">Connect your wallet to access the streaming dashboard</p>
              </motion.div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-8">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6">
              {/* Platform Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white/10 rounded-lg p-6 text-center">
                  <div className="text-2xl font-bold text-red-400 mb-2">
                    {liveStreams.filter(s => s.isLive).length}
                  </div>
                  <div className="text-sm text-gray-300 flex items-center justify-center gap-1">
                    <Video className="h-3 w-3" />
                    Active Streams
                  </div>
                </div>
                
                <div className="bg-white/10 rounded-lg p-6 text-center">
                  <div className="text-2xl font-bold text-blue-400 mb-2">
                    {liveStreams.reduce((total, stream) => total + (stream.viewerCount || 0), 0)}
                  </div>
                  <div className="text-sm text-gray-300 flex items-center justify-center gap-1">
                    <Users className="h-3 w-3" />
                    Total Viewers
                  </div>
                </div>
                
                <div className="bg-white/10 rounded-lg p-6 text-center">
                  <div className="text-2xl font-bold text-green-400 mb-2">
                    {liveStreams.length}
                  </div>
                  <div className="text-sm text-gray-300 flex items-center justify-center gap-1">
                    <BarChart3 className="h-3 w-3" />
                    Total Streams
                  </div>
                </div>

                <div className="bg-white/10 rounded-lg p-6 text-center">
                  <div className="text-2xl font-bold text-purple-400 mb-2">
                    {isConnected ? liveStreams.filter(s => s.creatorAddress === address).length : 0}
                  </div>
                  <div className="text-sm text-gray-300 flex items-center justify-center gap-1">
                    <Play className="h-3 w-3" />
                    Your Streams
                  </div>
                </div>
              </div>

              {/* Detailed Analytics */}
              <div className="bg-white/10 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Platform Analytics
                </h3>
                <div className="text-center text-gray-400 py-8">
                  Detailed analytics coming soon...
                  <br />
                  <small>Will include viewer trends, engagement metrics, and streaming statistics</small>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-16 bg-white/5 backdrop-blur-sm rounded-xl p-8"
        >
          <h2 className="text-2xl font-bold text-white mb-4">About WebRTC Live Streaming</h2>
          <div className="grid md:grid-cols-2 gap-6 text-gray-300">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">For Streamers</h3>
              <ul className="space-y-2 text-sm">
                <li>• Connect your wallet to start streaming</li>
                <li>• Stream directly from your browser (no OBS needed)</li>
                <li>• Interact with your community in real-time</li>
                <li>• 100% free - no external platforms required</li>
                <li>• Peer-to-peer streaming for low latency</li>
                <li>• Built-in dashboard for stream management</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">For Viewers</h3>
              <ul className="space-y-2 text-sm">
                <li>• Watch streams directly in your browser</li>
                <li>• Chat with other viewers and streamers</li>
                <li>• Support your favorite creators</li>
                <li>• Ultra-low latency WebRTC streaming</li>
                <li>• No downloads or plugins required</li>
                <li>• Real-time interaction with streamers</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg">
            <h4 className="text-white font-semibold mb-2">🚀 WebRTC Technology</h4>
            <p className="text-sm text-gray-300">
              This feature uses cutting-edge WebRTC technology for peer-to-peer streaming. 
              No media servers, no external costs - just direct browser-to-browser communication 
              for the fastest possible streaming experience with built-in analytics and moderation tools.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}