import { NextRequest, NextResponse } from 'next/server';
import { getSql } from '@/lib/postgresManager';

// GET /api/webrtc/streams - Get all active streams
export async function GET() {
  try {
    const sql = await getSql();
    
    if (!sql) {
      // Fallback to mock data if no database connection
      return NextResponse.json({ 
        streams: [],
        message: 'Database not available - using fallback'
      });
    }
    
    const result = await sql`
      SELECT 
        id,
        title,
        description,
        creator_address,
        viewer_count,
        is_live,
        created_at,
        thumbnail_url
      FROM webrtc_streams 
      WHERE is_live = true 
      ORDER BY viewer_count DESC, created_at DESC
    `;
    
    return NextResponse.json({ streams: result });
  } catch (error) {
    console.error('Error fetching streams:', error);
    return NextResponse.json({ 
      streams: [],
      error: 'Failed to fetch streams' 
    }, { status: 500 });
  }
}

// POST /api/webrtc/streams - Create new stream
export async function POST(request: NextRequest) {
  try {
    const { title, description, creatorAddress, thumbnailUrl } = await request.json();
    
    if (!title || !creatorAddress) {
      return NextResponse.json({ error: 'Title and creator address required' }, { status: 400 });
    }
    
    const sql = await getSql();
    
    if (!sql) {
      // Mock response if no database
      const mockStream = {
        id: Date.now().toString(),
        title,
        description,
        creator_address: creatorAddress,
        thumbnail_url: thumbnailUrl,
        is_live: true,
        viewer_count: 0,
        created_at: new Date().toISOString()
      };
      return NextResponse.json({ stream: mockStream });
    }
    
    const result = await sql`
      INSERT INTO webrtc_streams (title, description, creator_address, thumbnail_url, is_live)
      VALUES (${title}, ${description}, ${creatorAddress}, ${thumbnailUrl}, true)
      RETURNING *
    `;
    
    return NextResponse.json({ stream: result[0] });
  } catch (error) {
    console.error('Error creating stream:', error);
    return NextResponse.json({ error: 'Failed to create stream' }, { status: 500 });
  }
}