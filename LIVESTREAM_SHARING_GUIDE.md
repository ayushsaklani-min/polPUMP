# 📺 How to Share Your Live Stream Link

## 🚀 Quick Start Guide

### 1. **Start Your Stream**
1. Connect your wallet at http://localhost:3000
2. Navigate to **Live Streams** → **Go Live** (or visit `/live/start`)
3. Enter your stream title
4. Click **"Go Live"** button
5. **Your stream link will be automatically generated!**

### 2. **Get Your Stream Link**
Once your stream starts, you'll get a unique URL like:
```
http://localhost:3000/live/[your-stream-id]
```

**Example:**
```
http://localhost:3000/live/live_83910bd9_1767437958248
```

## 📋 Multiple Ways to Share

### **Method 1: Automatic Copy (Recommended)**
- When you start streaming, a popup will appear with your stream link
- Click **"OK"** to automatically copy the link to your clipboard
- Paste it anywhere you want to share!

### **Method 2: Dashboard Share Button**
1. Go to **Live** → **Dashboard** tab
2. Find the **"Share Your Stream"** section
3. Click **"Copy"** button next to your stream URL
4. Use the social media buttons for quick sharing

### **Method 3: Stream Page Share**
1. While streaming, look for the **"Share"** button in the header
2. Click it to copy your stream link
3. Or use the share section that appears below your stream

### **Method 4: Stream Card Share**
- On the main `/live` page, each stream card has a share button (📤)
- Click the blue share icon to copy any stream's link

## 🌐 Social Media Sharing

### **Built-in Social Sharing**
The platform includes one-click sharing for:

#### **X (Twitter)**
- Automatically creates a tweet with your stream title
- Includes the stream link
- Opens in a new window for easy posting

#### **Telegram**
- Creates a formatted message for Telegram
- Perfect for sharing in groups or channels
- Opens Telegram's share interface

#### **Discord**
- Copies a Discord-formatted message to clipboard
- Paste directly into any Discord channel
- Includes stream title and link

### **Manual Social Sharing**
Copy your stream link and share on:
- **Instagram Stories**: Add as a link sticker
- **Facebook**: Post as a status update
- **TikTok**: Add to your bio or comments
- **YouTube Community**: Share as a community post
- **Reddit**: Post in relevant communities
- **WhatsApp**: Send to groups or contacts

## 📱 Stream Link Format

### **URL Structure**
```
https://your-domain.com/live/[stream-id]
```

### **Stream ID Format**
```
live_[wallet-suffix]_[timestamp]
```

**Example Breakdown:**
- `live_` - Prefix for all streams
- `83910bd9` - Last 8 characters of your wallet address
- `1767437958248` - Timestamp when stream started

### **Link Properties**
- ✅ **Unique**: Each stream gets a unique ID
- ✅ **Permanent**: Links work as long as stream is active
- ✅ **Shareable**: Works on any device with a browser
- ✅ **Direct**: No login required for viewers

## 🎯 Best Practices for Sharing

### **Before Going Live**
1. **Prepare Your Audience**: Announce your stream in advance
2. **Set a Good Title**: Make it descriptive and engaging
3. **Test Your Setup**: Check camera, microphone, and internet

### **When Sharing**
1. **Add Context**: Explain what you'll be streaming about
2. **Include Time**: Mention when you're going live
3. **Use Hashtags**: Add relevant hashtags for discovery
4. **Pin Messages**: Pin your stream link in Discord/Telegram

### **During Stream**
1. **Share Regularly**: Remind viewers to share with friends
2. **Engage Viewers**: Ask them to invite others
3. **Cross-Promote**: Mention your other social accounts

## 📊 Tracking Your Shares

### **Dashboard Analytics**
Monitor your stream performance:
- **Current Viewers**: Real-time viewer count
- **Peak Viewers**: Highest concurrent viewers
- **Stream Duration**: How long you've been live
- **Chat Messages**: Engagement level

### **Share Metrics** (Coming Soon)
- Click tracking on shared links
- Referral sources (Twitter, Telegram, etc.)
- Conversion rates from shares to viewers

## 🔧 Technical Details

### **WebRTC P2P Streaming**
- **Direct Connection**: Viewers connect directly to your browser
- **Low Latency**: Ultra-fast streaming (< 500ms delay)
- **No Servers**: No external streaming services needed
- **Free**: No costs for streaming or viewing

### **Browser Requirements**
**For Streamers:**
- Chrome 80+, Firefox 75+, Safari 14+, Edge 80+
- Camera and microphone access
- Stable internet connection (2+ Mbps upload)

**For Viewers:**
- Any modern browser
- 1+ Mbps download speed
- No plugins or downloads required

### **Viewer Limits**
- **Current**: Up to 10 concurrent viewers (P2P mesh)
- **Future**: Unlimited viewers with SFU upgrade
- **Performance**: Scales with your upload bandwidth

## 🎨 Customization Options

### **Stream Appearance**
- Custom stream titles
- Thumbnail images (coming soon)
- Stream descriptions
- Creator branding

### **Sharing Customization**
- Custom share messages
- Branded share cards (coming soon)
- QR codes for mobile sharing (coming soon)
- Embed codes for websites (coming soon)

## 🚨 Troubleshooting

### **Link Not Working?**
1. **Check Stream Status**: Make sure you're still live
2. **Verify URL**: Ensure the full URL is copied correctly
3. **Browser Compatibility**: Try a different browser
4. **Network Issues**: Check internet connection

### **Can't Copy Link?**
1. **Manual Copy**: Select and copy the URL manually
2. **Browser Permissions**: Allow clipboard access
3. **Fallback Method**: Use the text selection method

### **Sharing Issues?**
1. **Social Media Limits**: Some platforms limit external links
2. **URL Shorteners**: Use bit.ly or similar if needed
3. **Direct Messages**: Share via DM if public posts don't work

## 📞 Support

### **Getting Help**
- Check the main README.md for setup issues
- Review the WebRTC troubleshooting section
- Test with different browsers and networks

### **Feature Requests**
- QR code generation for mobile sharing
- Custom share messages and branding
- Analytics and tracking improvements
- Integration with more social platforms

---

## 🎉 Start Sharing Your Streams!

Your live stream link is your gateway to building an audience. Share it widely, engage with your viewers, and grow your community through real-time P2P streaming!

**Ready to go live?** Visit http://localhost:3000/live/start and start streaming now! 🚀