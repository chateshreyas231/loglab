import { NextRequest, NextResponse } from "next/server";
import { getThreadById, getThreads, updateThread, Thread } from "@/lib/db";
import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `
You are a Knowledge Base Curator.
Compare the "Current Error" with the "Candidate Matching Past Errors".
1. If a past error is a near-exact match, recommend its verified solution.
2. If past errors are different, explain why.
3. Synthesize the "Best Known Solution" based on all available data.

Output JSON:
{
  "match_found": boolean,
  "best_match_id": "string | null",
  "reasoning": "string",
  "synthesized_solution": "markdown string"
}
`;

function findSimilarThreads(target: Thread, allThreads: Thread[]): Thread[] {
    // Exclude self
    const candidates = allThreads.filter(t => t.id !== target.id);
    if (candidates.length === 0) return [];

    // Scoring System
    const scored = candidates.map(candidate => {
        let score = 0;

        // 1. Tag Overlap (High weight)
        const sharedTags = candidate.tags.filter(tag => target.tags.includes(tag));
        score += sharedTags.length * 3;

        // 2. Same Stack (Medium weight)
        if (candidate.stack === target.stack) score += 2;

        // 3. Error Message Similarity (Basic text overlap)
        if (candidate.error && target.error) {
            const targetWords = new Set(target.error.toLowerCase().split(/\W+/));
            const candidateWords = candidate.error.toLowerCase().split(/\W+/);
            const intersection = candidateWords.filter(w => targetWords.has(w)).length;
            // Normalize somewhat by length
            score += Math.min(5, intersection / 10);
        }

        return { thread: candidate, score };
    });

    // Sort by score desc, take top 3
    return scored
        .filter(s => s.score > 1) // Minimum relevance threshold
        .sort((a, b) => b.score - a.score)
        .map(s => s.thread)
        .slice(0, 3);
}

export async function POST(req: NextRequest) {
    try {
        let body;
        try {
            body = await req.json();
        } catch (e) {
            console.error("Failed to parse request body:", e);
            return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
        }

        const { threadId, apiKey } = body;
        console.log("Processing solve request for threadId:", threadId);

        if (!threadId) {
            return NextResponse.json({ error: "Missing threadId in request body" }, { status: 400 });
        }

        const thread = await getThreadById(threadId);
        if (!thread) {
            console.error("Thread not found:", threadId);
            return NextResponse.json({ error: "Thread not found" }, { status: 404 });
        }

        const allThreads = await getThreads();
        const similarThreads = findSimilarThreads(thread, allThreads);
        console.log("Found similar threads:", similarThreads.length);

        if (similarThreads.length === 0) {
            return NextResponse.json({ message: "No similar threads found", analysis: null });
        }

        // Call Gemini to Compare
        const keyToUse = apiKey || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
        if (!keyToUse) {
            console.warn("No API Key provided. Returning similar threads without analysis.");
            // If no key, just return the list of similar threads without AI synthesis for now
            updateThread(thread.id, { related_threads: similarThreads.map(t => t.id) });
            return NextResponse.json({ relatedThreads: similarThreads, analysis: null });
        }

        const genAI = new GoogleGenerativeAI(keyToUse);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", generationConfig: { responseMimeType: "application/json" } });

        const prompt = `
    Current Error:
    ${JSON.stringify({
            title: thread.title,
            error_log: thread.error_log,
            analysis: thread.analysis
        })}

    Candidate Matching Past Errors:
    ${JSON.stringify(similarThreads.map(t => ({
            id: t.id,
            title: t.title,
            error_log: t.error_log,
            solution: t.solution
        })))}

    ${SYSTEM_PROMPT}
    `;

        try {
            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();
            let analysis;

            try {
                analysis = JSON.parse(text);
            } catch (e) {
                console.error("Failed to parse JSON from Gemini response:", text);
            }

            if (analysis) {
                await updateThread(thread.id, {
                    related_threads: similarThreads.map(t => t.id),
                    enhanced_solution: analysis.synthesized_solution
                });
            }

            return NextResponse.json({ relatedThreads: similarThreads, analysis });
        } catch (geminiError: any) {
            console.error("Gemini API Error:", geminiError);
            return NextResponse.json({
                error: "Gemini API Error",
                details: geminiError.message
            }, { status: 500 });
        }

    } catch (error: any) {
        console.error("Solve API Critical Error:", error);
        return NextResponse.json({
            error: "Internal Server Error",
            details: error.message,
            stack: error.stack
        }, { status: 500 });
    }
}
