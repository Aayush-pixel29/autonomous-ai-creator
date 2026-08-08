import { NextResponse } from 'next/server';
import { runAgentTick } from '@/lib/agent/runner';

export async function POST() {
  try {
    const tickResult = await runAgentTick();
    return NextResponse.json(tickResult);
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        rejectedCandidates: [],
        message: error?.message || 'Failed to execute agent tick.',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
