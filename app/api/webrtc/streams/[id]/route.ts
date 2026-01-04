import { NextRequest, NextResponse } from 'next/server';
import { getSql } from '@/lib/postgresManager';

// GET /api/webrtc/streams/[id] - Get specific stream
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sql = await getSql();
    
    if (!sql) {
      // Mock response if no database
      const mockStream = {
        id: params.id,
        title: 'Mock Stream',
        description: 'Test stream',
        creator_address: '0x123...',
        viewer_count: 0,
        is_live: true,
        created_at: new Date().toISOString()
      };
      return NextResponse.json({ stream: mockStream });
    }
    
    const result = await sql`
      SELECT * FROM webrtc_streams WHERE id = ${params.id}
    `;
    
    if (result.length === 0) {
      return NextResponse.json({ error: 'Stream not found' }, { status: 404 });
    }
    
    return NextResponse.json({ stream: result[0] });
  } catch (error) {
    console.error('Error fetching stream:', error);
    return NextResponse.json({ error: 'Failed to fetch stream' }, { status: 500 });
  }
}

// PUT /api/webrtc/streams/[id] - Update stream
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { title, description, viewerCount, isLive } = await request.json();
    const sql = await getSql();
    
    if (!sql) {
      // Mock response if no database
      return NextResponse.json({ 
        stream: { id: params.id, title, description, viewer_count: viewerCount, is_live: isLive }
      });
    }
    
    const result = await sql`
      UPDATE webrtc_streams 
      SET title = COALESCE(${title}, title),
          description = COALESCE(${description}, description),
          viewer_count = COALESCE(${viewerCount}, viewer_count),
          is_live = COALESCE(${isLive}, is_live),
          updated_at = NOW()
      WHERE id = ${params.id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return NextResponse.json({ error: 'Stream not found' }, { status: 404 });
    }
    
    return NextResponse.json({ stream: result[0] });
  } catch (error) {
    console.error('Error updating stream:', error);
    return NextResponse.json({ error: 'Failed to update stream' }, { status: 500 });
  }
}

// DELETE /api/webrtc/streams/[id] - End stream
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sql = await getSql();
    
    if (!sql) {
      // Mock response if no database
      return NextResponse.json({ message: 'Stream ended successfully (mock)' });
    }
    
    const result = await sql`
      UPDATE webrtc_streams 
      SET is_live = false, ended_at = NOW()
      WHERE id = ${params.id}
      RETURNING *
    `;
    
    if (result.length === 0) {
      return NextResponse.json({ error: 'Stream not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Stream ended successfully' });
  } catch (error) {
    console.error('Error ending stream:', error);
    return NextResponse.json({ error: 'Failed to end stream' }, { status: 500 });
  }
}