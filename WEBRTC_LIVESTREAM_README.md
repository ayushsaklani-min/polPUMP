# WebRTC Livestream Feature

This document describes the native WebRTC peer-to-peer livestreaming feature integrated into the POL Pump platform.

## 🎯 Overview

The WebRTC livestream feature enables users to:
- **Go Live**: Stream directly from their browser using camera/microphone
- **Watch Streams**: View live streams from other users in real-time
- **Chat**: Interact with streamers and other viewers via live chat
- **Zero Cost**: No external services or media servers required

## 🏗️ Architecture

### P2P Mesh Network
```
Streamer (Initiator)
    ├── Viewer 1 (Non-initiator)
    ├── Viewer 2 (Non-initiator)
    ├── Viewer 3 (Non-initiator)
    └── ... (up to 10 viewers)
```

### Components
- **Frontend**: React components with SimplePeer WebRTC
- **Signaling Server**: WebSocket server for peer coordination
- **No Media Server**: Direct peer-to-peer streaming

## 📁 File Structure

```
polPUMP/
├── server/
│   └── webrtc-signaling.js          # WebSocket signaling server
├── lib/
│   └── webrtcService.ts             # WebRTC service layer
├── app/
│   ├── live/
│   │   ├── page.tsx                 # Live streams list
│   │   ├── start/
│   │   │   └── page.tsx             # Go Live page
│   │   └── [id]/
│   │       └── page.tsx             # Watch stream page
├── components/webrtc/
│   ├── LiveStreamCard.tsx           # Stream card component
│   ├── ChatBox.tsx                  # Live chat component
│   └── VideoPlayer.tsx              # Video player component
└── package.json                     # Updated with WebRTC deps
```

## 🚀 Getting Started

### 1. Install Dependencies
```bash
cd polPUMP
npm install
```

New dependencies added:
- `simple-peer`: WebRTC helper library
- `socket.io`: WebSocket client
- `socket.io-client`: WebSocket server
- `ws`: WebSocket implementation

### 2. Start Services
```bash
# Start all services (includes WebRTC signaling)
npm run dev:all

# Or start individually:
npm run dev              # Next.js frontend (port 3000)
npm run dev:webrtc       # WebRTC signaling server (port 5000)
npm run dev:api          # API server (port 4000)
```

### 3. Environment Configuration
Create/update `.env.local`:
```env
NEXT_PUBLIC_WEBRTC_URL=http://localhost:5000
```

## 📊 Stream Dashboard

### Dashboard Features
The integrated dashboard provides comprehensive stream management:

#### Analytics Tab
- **Real-time Metrics**: Live viewer count, peak viewers, stream duration
- **Platform Stats**: Total active streams, total viewers across platform
- **Personal Stats**: Your stream count and performance
- **Engagement Data**: Chat message count and interaction rates

#### Stream Management
- **Quick Controls**: Start/stop streaming with one click
- **Stream Settings**: Configure title, description, quality settings
- **Viewer Management**: See who's watching, manage moderators
- **Performance Monitoring**: Track stream health and connection quality

#### Moderation Tools
- **Chat Moderation**: Delete messages, timeout users, ban viewers
- **Moderator Management**: Add/remove stream moderators
- **Content Filtering**: Automatic spam detection and filtering
- **Reporting System**: Handle viewer reports and complaints

#### Settings & Configuration
- **Stream Quality**: Adjust video quality (low/medium/high)
- **Privacy Controls**: Public/private streams, follower-only chat
- **Recording Options**: Enable/disable stream recording
- **Chat Settings**: Slow mode, emote-only mode, subscriber-only

### Dashboard Navigation
Access the dashboard through the main live page (`/live`):
- **Browse Tab**: View all active streams
- **Dashboard Tab**: Your personal streaming dashboard (wallet required)
- **Analytics Tab**: Platform-wide statistics and insights

### Real-time Updates
- Live viewer count updates every second
- Chat messages appear instantly
- Stream status changes reflected immediately
- Analytics update in real-time during streams

## 🎮 Usage

### For Streamers
1. **Connect Wallet**: Required for authentication
2. **Go Live**: Navigate to `/live` → Click "Go Live"
3. **Grant Permissions**: Allow camera/microphone access
4. **Set Title**: Enter stream title
5. **Start Stream**: Click "Go Live" button
6. **Interact**: Chat with viewers in real-time

### For Viewers
1. **Browse Streams**: Visit `/live` to see active streams
2. **Join Stream**: Click on any live stream card
3. **Watch**: Video streams directly peer-to-peer
4. **Chat**: Participate in live chat

## 🔧 Technical Details

### WebRTC Flow
1. **Streamer**: Creates offer, sends via WebSocket
2. **Signaling Server**: Relays offers/answers/ICE candidates
3. **Viewers**: Receive offer, create answer
4. **P2P Connection**: Direct media streaming established
5. **Chat**: Real-time messaging via WebSocket

### Message Types
- `GO_LIVE`: Start streaming
- `JOIN_LIVE`: Join as viewer
- `OFFER`: WebRTC offer
- `ANSWER`: WebRTC answer
- `ICE_CANDIDATE`: ICE candidate exchange
- `CHAT_MESSAGE`: Live chat message
- `END_LIVE`: End stream

### Limitations
- **Max Viewers**: ~10 concurrent (P2P mesh limitation)
- **No Recording**: Live-only streaming
- **Browser Support**: Chrome, Firefox, Safari
- **Network**: Requires good upload bandwidth for streamer

## 🔒 Security & Privacy

### Web3 Integration
- **Wallet Required**: Connect wallet to stream/view
- **Identity**: Streamer wallet address displayed
- **Decentralized**: No central media servers

### WebRTC Security
- **STUN Servers**: Google STUN for NAT traversal
- **No TURN**: Reduces costs but may limit connectivity
- **Encrypted**: WebRTC provides built-in encryption

## 🎨 UI/UX Features

### Live Streams List (`/live`)
- Grid of active streams
- Live badges and viewer counts
- Stream duration display
- "Go Live" call-to-action

### Go Live Page (`/live/start`)
- Camera preview
- Stream settings (title)
- Live controls (mute/video toggle)
- Real-time chat
- Viewer count display

### Watch Stream (`/live/[id]`)
- Full-screen video player
- Live chat sidebar
- Stream information
- Viewer controls (mute/fullscreen)

## 🔄 Integration with Existing Features

### Navigation
- Added "Live" section to main navigation
- Updated `PremiumNavbar.tsx` to point to `/live`

### Wallet Integration
- Uses existing Wagmi/RainbowKit setup
- Wallet connection required for streaming
- Streamer identity via wallet address

### Styling
- Consistent with existing Tailwind CSS theme
- Framer Motion animations
- Glass morphism design elements

## 🐛 Troubleshooting

### Common Issues

**Camera/Mic Access Denied**
- Check browser permissions
- Ensure HTTPS in production
- Try different browser

**Connection Failed**
- Check WebRTC signaling server is running
- Verify firewall settings
- Test with different network

**No Video/Audio**
- Check device permissions
- Verify media devices available
- Test in different browser

### Debug Mode
Enable console logging:
```javascript
// In webrtcService.ts
console.log('WebRTC Debug:', data);
```

## 🚀 Production Deployment

### Environment Variables
```env
# Production
NEXT_PUBLIC_WEBRTC_URL=wss://your-domain.com
WEBRTC_PORT=5000
```

### Server Deployment
- Deploy signaling server separately
- Use WSS (WebSocket Secure) in production
- Consider load balancing for multiple signaling servers

### Scaling Considerations
- P2P mesh limits to ~10 viewers per stream
- For larger audiences, consider SFU upgrade path
- Monitor bandwidth usage

## 🔮 Future Enhancements

### Planned Features
- **Token-Gated Streams**: Require token ownership to view
- **NFT Badges**: Special badges for streamers
- **Stream Recording**: Save streams to IPFS
- **Mobile App**: React Native implementation

### SFU Upgrade Path
The architecture is designed to easily upgrade to SFU (Selective Forwarding Unit):
- Replace P2P mesh with star topology
- Add media server for better scaling
- Maintain same UI/UX experience

## 📊 Performance Metrics

### Recommended Specs
- **Streamer Upload**: 2+ Mbps
- **Viewer Download**: 1+ Mbps per stream
- **Latency**: <500ms typical
- **CPU**: Modern browser with hardware acceleration

### Monitoring
- Track active streams via signaling server
- Monitor peer connection success rates
- Measure chat message delivery

## 🤝 Contributing

### Development Setup
1. Fork repository
2. Install dependencies: `npm install`
3. Start dev servers: `npm run dev:all`
4. Make changes and test
5. Submit pull request

### Code Style
- TypeScript for type safety
- ESLint configuration
- Consistent component structure
- Comprehensive error handling

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review browser console for errors
3. Test with different browsers/networks
4. Open GitHub issue with details

**Note**: This is an MVP implementation focused on small communities. For enterprise-scale streaming, consider upgrading to SFU architecture.