import { NextResponse } from 'next/server';
import { getDB, setAutoRunning } from '@/lib/storage/db';

export async function GET() {
  try {
    const db = getDB();
    return NextResponse.json({
      success: true,
      persona: db.persona,
      isAutoRunning: db.isAutoRunning,
      totalPublished: db.posts.length,
      totalRejected: db.memory.rejectedTopics.length,
      lastTickAt: db.memory.lastTickAt,
      totalTicks: db.memory.totalTicks
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to fetch status.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (typeof body.isAutoRunning === 'boolean') {
      setAutoRunning(body.isAutoRunning);
    }
    const db = getDB();
    return NextResponse.json({
      success: true,
      isAutoRunning: db.isAutoRunning,
      message: `Auto publishing status set to ${db.isAutoRunning}`
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to update status.' },
      { status: 500 }
    );
  }
}
