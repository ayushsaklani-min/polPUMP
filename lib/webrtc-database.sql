-- WebRTC Livestream Database Schema
-- Add this to your existing PostgreSQL database

-- WebRTC Streams Table
CREATE TABLE IF NOT EXISTS webrtc_streams (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    creator_address VARCHAR(42) NOT NULL,
    viewer_count INTEGER DEFAULT 0,
    peak_viewers INTEGER DEFAULT 0,
    is_live BOOLEAN DEFAULT false,
    thumbnail_url TEXT,
    stream_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    
    -- Indexes for performance
    INDEX idx_creator_address (creator_address),
    INDEX idx_is_live (is_live),
    INDEX idx_created_at (created_at)
);

-- Stream Analytics Table
CREATE TABLE IF NOT EXISTS webrtc_stream_analytics (
    id SERIAL PRIMARY KEY,
    stream_id INTEGER REFERENCES webrtc_streams(id) ON DELETE CASCADE,
    viewer_address VARCHAR(42),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP,
    watch_duration INTEGER DEFAULT 0, -- in seconds
    
    INDEX idx_stream_id (stream_id),
    INDEX idx_viewer_address (viewer_address),
    INDEX idx_joined_at (joined_at)
);

-- Stream Chat Messages Table
CREATE TABLE IF NOT EXISTS webrtc_chat_messages (
    id SERIAL PRIMARY KEY,
    stream_id INTEGER REFERENCES webrtc_streams(id) ON DELETE CASCADE,
    sender_address VARCHAR(42) NOT NULL,
    message TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text', -- text, emoji, system
    is_deleted BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_stream_id (stream_id),
    INDEX idx_sender_address (sender_address),
    INDEX idx_created_at (created_at)
);

-- Stream Moderators Table
CREATE TABLE IF NOT EXISTS webrtc_stream_moderators (
    id SERIAL PRIMARY KEY,
    stream_id INTEGER REFERENCES webrtc_streams(id) ON DELETE CASCADE,
    moderator_address VARCHAR(42) NOT NULL,
    permissions JSON DEFAULT '{"ban": true, "timeout": true, "delete_messages": true}',
    added_by VARCHAR(42) NOT NULL,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(stream_id, moderator_address),
    INDEX idx_stream_id (stream_id),
    INDEX idx_moderator_address (moderator_address)
);

-- Stream Settings Table
CREATE TABLE IF NOT EXISTS webrtc_stream_settings (
    id SERIAL PRIMARY KEY,
    creator_address VARCHAR(42) UNIQUE NOT NULL,
    default_title VARCHAR(255) DEFAULT 'Live Stream',
    default_description TEXT,
    auto_record BOOLEAN DEFAULT false,
    chat_enabled BOOLEAN DEFAULT true,
    chat_followers_only BOOLEAN DEFAULT false,
    chat_slow_mode INTEGER DEFAULT 0, -- seconds between messages
    max_viewers INTEGER DEFAULT 1000,
    stream_quality VARCHAR(20) DEFAULT 'high', -- low, medium, high
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_creator_address (creator_address)
);

-- Stream Recordings Table (for future use)
CREATE TABLE IF NOT EXISTS webrtc_stream_recordings (
    id SERIAL PRIMARY KEY,
    stream_id INTEGER REFERENCES webrtc_streams(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_size BIGINT DEFAULT 0,
    duration INTEGER DEFAULT 0, -- in seconds
    thumbnail_url TEXT,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_stream_id (stream_id),
    INDEX idx_created_at (created_at)
);

-- Update triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_webrtc_streams_updated_at 
    BEFORE UPDATE ON webrtc_streams 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_webrtc_stream_settings_updated_at 
    BEFORE UPDATE ON webrtc_stream_settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data (optional)
-- INSERT INTO webrtc_stream_settings (creator_address) 
-- VALUES ('0x742d35Cc6634C0532925a3b8D4C9db96590c6C8b');