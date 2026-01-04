/**
 * WebRTC Service for P2P Livestreaming
 * 
 * This service handles WebRTC peer connections using SimplePeer
 * for direct peer-to-peer video streaming with WebSocket signaling.
 */

import SimplePeer from 'simple-peer';
import { io, Socket } from 'socket.io-client';

export interface LiveStream {
  id: string;
  streamerId: string;
  streamerWallet: string;
  title: string;
  startTime: string;
  viewerCount: number;
}

export interface ChatMessage {
  message: string;
  senderWallet: string;
  senderName: string;
  timestamp: string;
}

export class WebRTCService {
  private socket: Socket | null = null;
  private peers: Map<string, SimplePeer.Instance> = new Map();
  private localStream: MediaStream | null = null;
  private isStreamer: boolean = false;
  private currentRoomId: string | null = null;
  
  // Event callbacks
  public onLiveListUpdate?: (streams: LiveStream[]) => void;
  public onStreamStarted?: (roomId: string) => void;
  public onStreamEnded?: () => void;
  public onViewerJoined?: (viewerCount: number) => void;
  public onViewerLeft?: (viewerCount: number) => void;
  public onRemoteStream?: (stream: MediaStream, peerId: string) => void;
  public onChatMessage?: (message: ChatMessage) => void;
  public onError?: (error: string) => void;

  constructor() {
    this.connect();
  }

  /**
   * Connect to WebRTC signaling server
   */
  private connect() {
    const serverUrl = process.env.NEXT_PUBLIC_WEBRTC_URL || 'http://localhost:5000';
    
    this.socket = io(serverUrl, {
      transports: ['websocket', 'polling']
    });

    this.setupSocketListeners();
  }

  /**
   * Setup Socket.IO event listeners
   */
  private setupSocketListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('Connected to WebRTC signaling server');
      this.requestLiveList();
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from WebRTC signaling server');
      this.cleanup();
    });

    // Live stream events
    this.socket.on('LIVE_LIST', (streams: LiveStream[]) => {
      this.onLiveListUpdate?.(streams);
    });

    this.socket.on('LIVE_STARTED', (data: { roomId: string; success: boolean }) => {
      if (data.success) {
        this.currentRoomId = data.roomId;
        this.isStreamer = true;
        this.onStreamStarted?.(data.roomId);
      }
    });

    this.socket.on('JOINED_LIVE', (data: any) => {
      this.currentRoomId = data.roomId;
      console.log(`Joined live stream: ${data.title}`);
    });

    this.socket.on('STREAM_ENDED', () => {
      this.onStreamEnded?.();
      this.cleanup();
    });

    // Viewer events
    this.socket.on('NEW_VIEWER', (data: { viewerWallet: string; viewerCount: number }) => {
      this.onViewerJoined?.(data.viewerCount);
      
      // If we're the streamer, create peer connection for new viewer
      if (this.isStreamer && this.localStream) {
        this.createPeerConnection(this.socket!.id, true);
      }
    });

    this.socket.on('VIEWER_LEFT', (data: { viewerCount: number }) => {
      this.onViewerLeft?.(data.viewerCount);
    });

    // WebRTC signaling events
    this.socket.on('OFFER', (data: { offer: any; fromSocketId: string }) => {
      this.handleOffer(data.offer, data.fromSocketId);
    });

    this.socket.on('ANSWER', (data: { answer: any; fromSocketId: string }) => {
      this.handleAnswer(data.answer, data.fromSocketId);
    });

    this.socket.on('ICE_CANDIDATE', (data: { candidate: any; fromSocketId: string }) => {
      this.handleIceCandidate(data.candidate, data.fromSocketId);
    });

    // Chat events
    this.socket.on('CHAT_MESSAGE', (message: ChatMessage) => {
      this.onChatMessage?.(message);
    });

    // Error events
    this.socket.on('JOIN_ERROR', (data: { message: string }) => {
      this.onError?.(data.message);
    });
  }

  /**
   * Start livestreaming (become streamer)
   */
  async startLiveStream(streamerWallet: string, title: string): Promise<boolean> {
    try {
      // Get user media (camera + microphone)
      this.localStream = await navigator.mediaDevices.getUserMedia({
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

      // Generate streamer ID from wallet
      const streamerId = streamerWallet.slice(-8);

      // Notify server about going live
      this.socket?.emit('GO_LIVE', {
        streamerId,
        streamerWallet,
        title
      });

      return true;
    } catch (error) {
      console.error('Failed to start live stream:', error);
      this.onError?.('Failed to access camera/microphone');
      return false;
    }
  }

  /**
   * Join a live stream as viewer
   */
  joinLiveStream(roomId: string, viewerWallet: string) {
    if (!this.socket) return;

    this.socket.emit('JOIN_LIVE', {
      roomId,
      viewerWallet
    });

    // Create peer connection as viewer (non-initiator)
    this.createPeerConnection(roomId, false);
  }

  /**
   * End live stream (streamer only)
   */
  endLiveStream() {
    if (!this.isStreamer || !this.currentRoomId) return;

    this.socket?.emit('END_LIVE', {
      roomId: this.currentRoomId
    });

    this.cleanup();
  }

  /**
   * Send chat message
   */
  sendChatMessage(message: string, senderWallet: string, senderName?: string) {
    if (!this.currentRoomId) return;

    this.socket?.emit('CHAT_MESSAGE', {
      roomId: this.currentRoomId,
      message,
      senderWallet,
      senderName
    });
  }

  /**
   * Get current live streams
   */
  requestLiveList() {
    this.socket?.emit('GET_LIVE_LIST');
  }

  /**
   * Create WebRTC peer connection
   */
  private createPeerConnection(peerId: string, initiator: boolean) {
    const peer = new SimplePeer({
      initiator,
      trickle: true,
      stream: this.localStream || undefined,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    });

    // Handle peer events
    peer.on('signal', (data) => {
      if (data.type === 'offer') {
        this.socket?.emit('OFFER', {
          roomId: this.currentRoomId,
          offer: data,
          targetSocketId: initiator ? undefined : peerId
        });
      } else if (data.type === 'answer') {
        this.socket?.emit('ANSWER', {
          roomId: this.currentRoomId,
          answer: data,
          targetSocketId: peerId
        });
      } else if (data.candidate) {
        this.socket?.emit('ICE_CANDIDATE', {
          roomId: this.currentRoomId,
          candidate: data,
          targetSocketId: peerId
        });
      }
    });

    peer.on('stream', (stream) => {
      console.log('Received remote stream from peer:', peerId);
      this.onRemoteStream?.(stream, peerId);
    });

    peer.on('connect', () => {
      console.log('Peer connected:', peerId);
    });

    peer.on('error', (error) => {
      console.error('Peer error:', error);
      this.peers.delete(peerId);
    });

    peer.on('close', () => {
      console.log('Peer disconnected:', peerId);
      this.peers.delete(peerId);
    });

    this.peers.set(peerId, peer);
  }

  /**
   * Handle incoming WebRTC offer
   */
  private handleOffer(offer: any, fromSocketId: string) {
    const peer = this.peers.get(fromSocketId);
    if (peer) {
      peer.signal(offer);
    } else {
      // Create new peer connection for incoming offer
      this.createPeerConnection(fromSocketId, false);
      setTimeout(() => {
        const newPeer = this.peers.get(fromSocketId);
        if (newPeer) {
          newPeer.signal(offer);
        }
      }, 100);
    }
  }

  /**
   * Handle incoming WebRTC answer
   */
  private handleAnswer(answer: any, fromSocketId: string) {
    const peer = this.peers.get(fromSocketId);
    if (peer) {
      peer.signal(answer);
    }
  }

  /**
   * Handle incoming ICE candidate
   */
  private handleIceCandidate(candidate: any, fromSocketId: string) {
    const peer = this.peers.get(fromSocketId);
    if (peer) {
      peer.signal(candidate);
    }
  }

  /**
   * Get local stream for preview
   */
  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  /**
   * Cleanup resources
   */
  private cleanup() {
    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    // Close all peer connections
    this.peers.forEach(peer => peer.destroy());
    this.peers.clear();

    // Reset state
    this.isStreamer = false;
    this.currentRoomId = null;
  }

  /**
   * Disconnect from service
   */
  disconnect() {
    this.cleanup();
    this.socket?.disconnect();
    this.socket = null;
  }
}

// Singleton instance
let webrtcService: WebRTCService | null = null;

export function getWebRTCService(): WebRTCService {
  if (!webrtcService) {
    webrtcService = new WebRTCService();
  }
  return webrtcService;
}