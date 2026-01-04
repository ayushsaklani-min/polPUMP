'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  Square, 
  Users, 
  Eye, 
  Clock, 
  Settings,
  BarChart3,
  MessageSquare,
  Shield,
  Share2,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useAccount } from 'wagmi';

interface StreamStats {
  id: string;
  title: string;
  viewerCount: number;
  peakViewers: number;
  duration: number;
  isLive: boolean;
  chatMessages: number;
}

interface StreamDashboardProps {
  streamId?: string;
}

export default function StreamDashboard({ streamId }: StreamDashboardProps) {
  const { address } = useAccount();
  const [streams, setStreams] = useState<StreamStats[]>([]);
  const [activeStream, setActiveStream] = useState<StreamStats | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState('');

  const copyShareLink = async () => {
    if (!activeStream) return;
    
    const streamUrl = `${window.location.origin}/live/${activeStream.id}`;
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
    if (!activeStream) return;
    
    const streamUrl = `${window.location.origin}/live/${activeStream.id}`;
    const text = `🔴 LIVE NOW: ${activeStream.title} - Watch my live stream!`;
    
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
    fetchStreams();
    if (streamId) {
      fetchStreamDetails(streamId);
    }
  }, [streamId]);

  const fetchStreams = async () => {
    try {
      const response = await fetch('/api/webrtc/streams');
      const data = await response.json();
      setStreams(data.streams || []);
    } catch (error) {
      console.error('Error fetching streams:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStreamDetails = async (id: string) => {
    try {
      const response = await fetch(`/api/webrtc/streams/${id}`);
      const data = await response.json();
      setActiveStream(data.stream);
      setIsStreaming(data.stream?.isLive || false);
    } catch (error) {
      console.error('Error fetching stream details:', error);
    }
  };

  const startStream = async () => {
    try {
      const response = await fetch('/api/webrtc/streams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${address}'s Stream`,
          description: 'Live trading stream',
          creatorAddress: address
        })
      });
      
      const data = await response.json();
      if (data.stream) {
        setActiveStream(data.stream);
        setIsStreaming(true);
        fetchStreams();
        
        // Show share link notification
        const streamUrl = `${window.location.origin}/live/${data.stream.id}`;
        navigator.clipboard.writeText(streamUrl).then(() => {
          alert(`Stream started! Link copied to clipboard:\n${streamUrl}`);
        }).catch(() => {
          alert(`Stream started! Share this link:\n${streamUrl}`);
        });
      }
    } catch (error) {
      console.error('Error starting stream:', error);
    }
  };

  const stopStream = async () => {
    if (!activeStream) return;
    
    try {
      await fetch(`/api/webrtc/streams/${activeStream.id}`, {
        method: 'DELETE'
      });
      
      setIsStreaming(false);
      setActiveStream(null);
      fetchStreams();
    } catch (error) {
      console.error('Error stopping stream:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stream Control Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Stream Dashboard
            </CardTitle>
            <div className="flex items-center gap-2">
              {isStreaming ? (
                <Badge variant="destructive" className="animate-pulse">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  LIVE
                </Badge>
              ) : (
                <Badge variant="secondary">Offline</Badge>
              )}
              {isStreaming ? (
                <Button onClick={stopStream} variant="destructive" size="sm">
                  <Square className="h-4 w-4 mr-2" />
                  Stop Stream
                </Button>
              ) : (
                <Button onClick={startStream} className="bg-purple-600 hover:bg-purple-700" size="sm">
                  <Play className="h-4 w-4 mr-2" />
                  Start Stream
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        {activeStream && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{activeStream.viewerCount}</div>
                <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                  <Users className="h-3 w-3" />
                  Current Viewers
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{activeStream.peakViewers}</div>
                <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                  <Eye className="h-3 w-3" />
                  Peak Viewers
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {Math.floor(activeStream.duration / 60)}m
                </div>
                <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                  <Clock className="h-3 w-3" />
                  Duration
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{activeStream.chatMessages}</div>
                <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  Chat Messages
                </div>
              </div>
            </div>

            {/* Share Section */}
            <div className="bg-gray-50 rounded-lg p-4 border">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Share2 className="h-4 w-4" />
                Share Your Stream
              </h3>
              
              <div className="space-y-3">
                {/* Stream URL */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={`${window.location.origin}/live/${activeStream.id}`}
                    readOnly
                    className="flex-1 px-3 py-2 border rounded-md bg-white text-sm"
                  />
                  <Button onClick={copyShareLink} size="sm" variant="outline">
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </Button>
                  <Button 
                    onClick={() => window.open(`/live/${activeStream.id}`, '_blank')}
                    size="sm" 
                    variant="outline"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>

                {/* Social Share Buttons */}
                <div className="flex gap-2">
                  <Button 
                    onClick={() => shareToSocial('twitter')}
                    size="sm" 
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    Share on X
                  </Button>
                  <Button 
                    onClick={() => shareToSocial('telegram')}
                    size="sm" 
                    className="bg-blue-400 hover:bg-blue-500 text-white"
                  >
                    Share on Telegram
                  </Button>
                  <Button 
                    onClick={() => shareToSocial('discord')}
                    size="sm" 
                    className="bg-indigo-500 hover:bg-indigo-600 text-white"
                  >
                    Share on Discord
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Dashboard Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="moderation">Moderation</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Active Streams */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Streams</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {streams.length > 0 ? (
                    streams.map((stream) => (
                      <div key={stream.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{stream.title}</div>
                          <div className="text-sm text-gray-500 flex items-center gap-2">
                            <Users className="h-3 w-3" />
                            {stream.viewerCount} viewers
                          </div>
                        </div>
                        <Badge variant={stream.isLive ? "destructive" : "secondary"}>
                          {stream.isLive ? "LIVE" : "Offline"}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      No active streams
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" variant="outline">
                  <Settings className="h-4 w-4 mr-2" />
                  Stream Settings
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Shield className="h-4 w-4 mr-2" />
                  Moderation Tools
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  View Analytics
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Stream Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center text-gray-500 py-8">
                Analytics dashboard coming soon...
                <br />
                <small>Will include viewer graphs, engagement metrics, and revenue tracking</small>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="moderation">
          <Card>
            <CardHeader>
              <CardTitle>Moderation Tools</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center text-gray-500 py-8">
                Moderation tools coming soon...
                <br />
                <small>Will include chat moderation, viewer management, and reporting</small>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Stream Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center text-gray-500 py-8">
                Stream settings coming soon...
                <br />
                <small>Will include quality settings, privacy controls, and integrations</small>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}