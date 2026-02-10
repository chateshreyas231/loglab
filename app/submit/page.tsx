"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { Loader2, Send, AlertCircle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

const TECH_STACKS = ["React", "Python", "Node.js", "Next.js", "Java", "Go", "Rust", "Other"];

export default function SubmitPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        stack: "React",
        error: "",
        context: "",
        apiKey: "" // Optional if user wants to override env
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/report", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (!res.ok) {
                console.error("Submission failed:", data);
                throw new Error(data.error || "Failed to submit error report");
            }

            // Redirect to the new thread
            router.push(`/thread/${data.threadId}`);

        } catch (err: any) {
            setError(err.message);
            setIsLoading(false);
        }
        // Don't set loading false on success, as we are redirecting
    };

    return (
        <div className="min-h-screen bg-transparent text-foreground flex flex-col">
            <Header />
            <main className="container max-w-2xl py-12 flex-1">
                <div className="space-y-8">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Submit Error Log</h1>
                        <p className="text-neutral-400">
                            Paste your error log below. Our AI agents will analyze it and provide a solution.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 border border-white/10 rounded-2xl p-8 bg-white/5 backdrop-blur-md shadow-2xl">

                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400 flex items-center gap-3">
                                <AlertCircle className="w-5 h-5 shrink-0" /> {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Technology Stack</label>
                            <select
                                className="w-full h-11 px-3 rounded-xl border border-white/10 bg-black/40 text-white text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none transition-all placeholder:text-neutral-600 appearance-none"
                                value={formData.stack}
                                onChange={(e) => setFormData({ ...formData, stack: e.target.value })}
                            >
                                {TECH_STACKS.map(s => <option key={s} value={s} className="bg-neutral-900 text-white">{s}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Error Log <span className="text-red-500">*</span></label>
                            <textarea
                                required
                                className="w-full h-40 p-4 rounded-xl border border-white/10 bg-black/40 text-white font-mono text-xs focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none resize-y transition-all placeholder:text-neutral-600"
                                placeholder="Paste the full error stack trace here..."
                                value={formData.error}
                                onChange={(e) => setFormData({ ...formData, error: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-neutral-300">Code Context (Optional)</label>
                            <textarea
                                className="w-full h-32 p-4 rounded-xl border border-white/10 bg-black/40 text-white font-mono text-xs focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 outline-none resize-y transition-all placeholder:text-neutral-600"
                                placeholder="Paste the relevant code snippet where the error occurred..."
                                value={formData.context}
                                onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 h-12 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" /> Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" /> Analyze & Submit
                                    </>
                                )}
                            </button>
                            <p className="text-[10px] text-center text-neutral-500 mt-4">
                                By submitting, you agree that your error log (excluding PII) will be public and searchable.
                            </p>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
