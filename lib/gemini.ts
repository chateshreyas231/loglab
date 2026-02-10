import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export const geminiModel = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
            type: SchemaType.OBJECT,
            properties: {
                title: { type: SchemaType.STRING },
                summary: { type: SchemaType.STRING },
                tags: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
                solution: { type: SchemaType.STRING },
                severity: { type: SchemaType.STRING }
            },
            required: ["title", "summary", "tags", "solution"]
        }
    }
});

export async function analyzeError(errorLog: string, stack: string, context?: string) {
    const prompt = `
    You are an expert Senior DevOps and Software Engineer.
    Analyze the following error log and provide a structured solution.

    Tech Stack: ${stack}
    Context: ${context || "None provided"}
    Error Log:
    ${errorLog}

    Instructions:
    1. Title: Create a concise, human-readable title for this error (max 10 words).
    2. Summary: Explain what caused this error in simple terms (2-3 sentences).
    3. Tags: detailed technical tags (e.g. "React", "Next.js", "Hydration Error", "pnpm").
    4. Solution: A detailed, step-by-step markdown solution to fix it. Include code blocks if needed.
    5. Severity: "low", "medium", "high", or "critical".
    `;

    try {
        const result = await geminiModel.generateContent(prompt);
        return JSON.parse(result.response.text());
    } catch (e) {
        console.error("Gemini Analysis Failed:", e);
        // Fallback
        return {
            title: "Error Analysis Failed",
            summary: "Could not generate analysis at this time.",
            tags: [stack],
            solution: "Please try again later.",
            severity: "unknown"
        };
    }
}
