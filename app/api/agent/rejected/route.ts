import { NextResponse } from 'next/server';
import { getDB } from '@/lib/storage/db';

export async function GET() {
  try {
    const db = getDB();
    return NextResponse.json({
      success: true,
      rejectedTopics: db.memory.rejectedTopics || [],
      totalCount: db.memory.rejectedTopics?.length || 0
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to fetch rejected topics.' },
      { status: 500 }
    );
  }
}
