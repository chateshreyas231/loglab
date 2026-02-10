import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { analyzeError } from '@/lib/gemini';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { error, stack, context, source, userId, timestamp } = body;

        if (!error) {
            return NextResponse.json({ error: 'Missing error message' }, { status: 400 });
        }

        // 1. AI Analysis (The "Master" Agent)
        console.log("Analyzing error with Gemini...");
        const analysis = await analyzeError(error, stack || 'unknown', context);
        console.log("Analysis complete:", analysis.title);

        // 2. Save to DB with AI-enriched metadata
        const newThread = await db.logError({
            error,
            stack: stack || 'unknown',
            context: context || '',
            // @ts-ignore
            source: source || 'web',
            userId: userId || 'anonymous',
            // Use AI generated fields
            title: analysis.title,
            summary: analysis.summary,
            tags: analysis.tags,
            solution: analysis.solution,
            analysis: analysis // Store full raw object if needed
        });

        return NextResponse.json({ success: true, threadId: newThread.id }, { status: 200 });

    } catch (err: any) {
        console.error('CRITICAL ERROR in /api/report:', err);
        return NextResponse.json({
            error: 'Internal Server Error',
            details: err.message,
            stack: err.stack
        }, { status: 500 });
    }
}
