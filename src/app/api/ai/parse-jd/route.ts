import { NextRequest, NextResponse } from 'next/server';
// use Gemini
import { parseJobDescriptionGemini } from '@/app/AI/geminiService';

// use OpenAI
// import { parseJobDescriptionOpenAI } from '@/app/AI/openaiService';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';

export const dynamic = 'force-dynamic';

// POST /api/ai/parse-jd
export async function POST(request: NextRequest) {
  try {
    // Auth guard — only logged-in users can use the AI
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { jobDescription, jobDescriptionLink, notes } = body as {
      jobDescription?: string;
      jobDescriptionLink?: string;
      notes?: string;
    };

    if (!jobDescription?.trim()) {
      return NextResponse.json(
        { success: false, message: 'jobDescription is required' },
        { status: 400 }
      );
    }

    // All AI logic lives in the service layer, not here
    const parsedData = await parseJobDescriptionGemini(jobDescription);

    // Combine parsed data with user-provided metadata
    const data = {
      ...parsedData,
      jobDescriptionLink: jobDescriptionLink?.trim() || '',
      notes: notes?.trim() || '',
    };

    return NextResponse.json({ success: true, data }, { status: 200 });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unexpected error';
    console.error('[parse-jd] error:', message);

    // Surface a clean error to the client without leaking internals
    return NextResponse.json(
      { success: false, message: 'AI parsing failed. Please try again.' },
      { status: 500 }
    );
  }
}