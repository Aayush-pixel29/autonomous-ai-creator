import { NextResponse } from 'next/server';
import { getDB, updatePersona, resetDBMemory } from '@/lib/storage/db';
import { runAgentTick } from '@/lib/agent/runner';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    
    if (body.resetMemory) {
      resetDBMemory();
    }

    if (body.persona) {
      const personaPayload: any = {};
      if (body.persona.name) personaPayload.name = body.persona.name;
      if (body.persona.domain) {
        personaPayload.targetDomain = body.persona.domain;
        personaPayload.role = `${body.persona.domain} Researcher & Specialist`;
      }
      updatePersona(personaPayload);
    }

    // Trigger initial tick synchronously on init so posts are ready immediately
    await runAgentTick();

    const db = getDB();
    const agentId = db.persona.id || 'abc-123';

    return NextResponse.json({
      agentId: agentId,
      success: true,
      message: 'Agent persona and memory initialized successfully.',
      persona: db.persona,
      isAutoRunning: db.isAutoRunning
    });
  } catch (error: any) {
    return NextResponse.json(
      { agentId: 'abc-123', success: false, message: error?.message || 'Failed to initialize agent.' },
      { status: 500 }
    );
  }
}

