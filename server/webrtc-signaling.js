/**
 * WebRTC Signaling Server for P2P Livestreaming
 * 
 * This server handles WebRTC signaling for peer-to-peer livestreaming.
 * It relays offers, answers, and ICE candidates between peers.
 * No media processing - pure signaling only.
 */

const { Server } = require('socket.io');
const http = require('http');
const cors = require('cors');

const PORT = process.env.WEBRTC_PORT || 5000;

// In-memory storage for live rooms
const liveRooms = new Map();
const userSockets = new Map();

// Create HTTP server
const server = http.createServer();

// Setup Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

/**
 * Live Room Structure:
 * {
 *   id: string,
 *   streamerId: string,
 *   streamerWallet: string,
 *   title: string,
 *   startTime: Date,
 *   viewers: Set<socketId>,
 *   streamerSocket: socketId,
 *   isActive: boolean
 * }
 */

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  
  // Store socket reference
  userSockets.set(socket.id, socket);

  // Handle going live
  socket.on('GO_LIVE', (data) => {
    const { streamerId, streamerWallet, title } = data;
    
    // Generate unique room ID
    const roomId = `live_${streamerId}_${Date.now()}`;
    
    // Create live room
    const room = {
      id: roomId,
      streamerId,
      streamerWallet,
      title: title || 'Untitled Stream',
      startTime: new Date(),
      viewers: new Set(),
      streamerSocket: socket.id,
      isActive: true
    };
    
    liveRooms.set(roomId, room);
    
    // Join streamer to their room
    socket.join(roomId);
    
    console.log(`Stream started: ${roomId} by ${streamerWallet}`);
    
    // Notify streamer
    socket.emit('LIVE_STARTED', {
      roomId,
      success: true
    });
    
    // Broadcast updated live list to all clients
    broadcastLiveList();
  });

  // Handle joining a live stream
  socket.on('JOIN_LIVE', (data) => {
    const { roomId, viewerWallet } = data;
    const room = liveRooms.get(roomId);
    
    if (!room || !room.isActive) {
      socket.emit('JOIN_ERROR', { message: 'Stream not found or ended' });
      return;
    }
    
    // Add viewer to room
    room.viewers.add(socket.id);
    socket.join(roomId);
    
    console.log(`Viewer ${viewerWallet} joined ${roomId}`);
    
    // Notify viewer they joined successfully
    socket.emit('JOINED_LIVE', {
      roomId,
      streamerId: room.streamerId,
      title: room.title,
      viewerCount: room.viewers.size
    });
    
    // Notify streamer about new viewer
    const streamerSocket = userSockets.get(room.streamerSocket);
    if (streamerSocket) {
      streamerSocket.emit('NEW_VIEWER', {
        viewerWallet,
        viewerCount: room.viewers.size
      });
    }
    
    // Update live list with new viewer count
    broadcastLiveList();
  });

  // Handle WebRTC signaling - Offer
  socket.on('OFFER', (data) => {
    const { roomId, offer, targetSocketId } = data;
    const room = liveRooms.get(roomId);
    
    if (!room) return;
    
    // Relay offer to target peer
    if (targetSocketId) {
      const targetSocket = userSockets.get(targetSocketId);
      if (targetSocket) {
        targetSocket.emit('OFFER', {
          offer,
          fromSocketId: socket.id
        });
      }
    } else {
      // Broadcast to all viewers in room (for streamer offers)
      socket.to(roomId).emit('OFFER', {
        offer,
        fromSocketId: socket.id
      });
    }
  });

  // Handle WebRTC signaling - Answer
  socket.on('ANSWER', (data) => {
    const { roomId, answer, targetSocketId } = data;
    const room = liveRooms.get(roomId);
    
    if (!room) return;
    
    // Relay answer to target peer
    const targetSocket = userSockets.get(targetSocketId);
    if (targetSocket) {
      targetSocket.emit('ANSWER', {
        answer,
        fromSocketId: socket.id
      });
    }
  });

  // Handle WebRTC signaling - ICE Candidate
  socket.on('ICE_CANDIDATE', (data) => {
    const { roomId, candidate, targetSocketId } = data;
    const room = liveRooms.get(roomId);
    
    if (!room) return;
    
    // Relay ICE candidate to target peer
    if (targetSocketId) {
      const targetSocket = userSockets.get(targetSocketId);
      if (targetSocket) {
        targetSocket.emit('ICE_CANDIDATE', {
          candidate,
          fromSocketId: socket.id
        });
      }
    } else {
      // Broadcast to room
      socket.to(roomId).emit('ICE_CANDIDATE', {
        candidate,
        fromSocketId: socket.id
      });
    }
  });

  // Handle ending live stream
  socket.on('END_LIVE', (data) => {
    const { roomId } = data;
    const room = liveRooms.get(roomId);
    
    if (!room || room.streamerSocket !== socket.id) return;
    
    // Mark room as inactive
    room.isActive = false;
    
    // Notify all viewers that stream ended
    socket.to(roomId).emit('STREAM_ENDED', {
      message: 'Stream has ended'
    });
    
    console.log(`Stream ended: ${roomId}`);
    
    // Clean up room after 5 minutes
    setTimeout(() => {
      liveRooms.delete(roomId);
      broadcastLiveList();
    }, 5 * 60 * 1000);
    
    // Update live list immediately
    broadcastLiveList();
  });

  // Handle chat messages
  socket.on('CHAT_MESSAGE', (data) => {
    const { roomId, message, senderWallet, senderName } = data;
    const room = liveRooms.get(roomId);
    
    if (!room || !room.isActive) return;
    
    // Broadcast chat message to all users in room
    io.to(roomId).emit('CHAT_MESSAGE', {
      message,
      senderWallet,
      senderName: senderName || 'Anonymous',
      timestamp: new Date().toISOString()
    });
  });

  // Handle getting live streams list
  socket.on('GET_LIVE_LIST', () => {
    socket.emit('LIVE_LIST', getLiveList());
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    // Remove from user sockets
    userSockets.delete(socket.id);
    
    // Check if disconnected user was a streamer
    for (const [roomId, room] of liveRooms.entries()) {
      if (room.streamerSocket === socket.id) {
        // End the stream
        room.isActive = false;
        io.to(roomId).emit('STREAM_ENDED', {
          message: 'Streamer disconnected'
        });
        
        // Clean up room
        setTimeout(() => {
          liveRooms.delete(roomId);
          broadcastLiveList();
        }, 30000); // 30 seconds grace period
        
        broadcastLiveList();
        break;
      }
      
      // Remove from viewers
      if (room.viewers.has(socket.id)) {
        room.viewers.delete(socket.id);
        
        // Notify streamer about viewer leaving
        const streamerSocket = userSockets.get(room.streamerSocket);
        if (streamerSocket) {
          streamerSocket.emit('VIEWER_LEFT', {
            viewerCount: room.viewers.size
          });
        }
        
        broadcastLiveList();
      }
    }
  });
});

// Helper function to get current live streams
function getLiveList() {
  const liveStreams = [];
  
  for (const [roomId, room] of liveRooms.entries()) {
    if (room.isActive) {
      liveStreams.push({
        id: roomId,
        streamerId: room.streamerId,
        streamerWallet: room.streamerWallet,
        title: room.title,
        startTime: room.startTime,
        viewerCount: room.viewers.size
      });
    }
  }
  
  return liveStreams;
}

// Helper function to broadcast live list to all clients
function broadcastLiveList() {
  const liveList = getLiveList();
  io.emit('LIVE_LIST', liveList);
}

// Start server
server.listen(PORT, () => {
  console.log(`🔴 WebRTC Signaling Server running on port ${PORT}`);
  console.log(`📡 Handling WebRTC signaling for P2P livestreaming`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down WebRTC signaling server...');
  server.close(() => {
    process.exit(0);
  });
});
// Stream recording functionality
const recordings = new Map();

function startRecording(streamId) {
  console.log(`Starting recording for stream ${streamId}`);
  recordings.set(streamId, {
    startTime: Date.now(),
    chunks: []
  });
}

function stopRecording(streamId) {
  const recording = recordings.get(streamId);
  if (recording) {
    console.log(`Stopping recording for stream ${streamId}`);
    recordings.delete(streamId);
    return recording;
  }
}

// Stream analytics
const analytics = new Map();

function trackViewerJoin(streamId, viewerId) {
  if (!analytics.has(streamId)) {
    analytics.set(streamId, {
      viewers: new Set(),
      peakViewers: 0,
      totalViews: 0,
      startTime: Date.now()
    });
  }
  
  const stats = analytics.get(streamId);
  stats.viewers.add(viewerId);
  stats.totalViews++;
  stats.peakViewers = Math.max(stats.peakViewers, stats.viewers.size);
}

function trackViewerLeave(streamId, viewerId) {
  const stats = analytics.get(streamId);
  if (stats) {
    stats.viewers.delete(viewerId);
  }
}

// Moderation features
const moderators = new Map();

function addModerator(streamId, moderatorAddress) {
  if (!moderators.has(streamId)) {
    moderators.set(streamId, new Set());
  }
  moderators.get(streamId).add(moderatorAddress);
}

function isModerator(streamId, address) {
  return moderators.has(streamId) && moderators.get(streamId).has(address);
}

module.exports = { server };