"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { Play, Bug, X, Check, Loader2, Share2, Search, RotateCw } from "lucide-react";
import Markdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from "@/lib/utils";

const SCENARIOS = [
    {
        id: "react-hydration",
        name: "React Hydration Error",
        stack: "react",
        code: `
export default function Page() {
  const time = new Date().toLocaleTimeString();
  return (
    <div>
       <h1>Current Time: {time}</h1>
    </div>
  );
}
`,
        error: `
Error: Text content does not match server-rendered HTML.
Warning: Text content did not match. Server: "10:00:00 AM" Client: "10:00:01 AM"
    at span
    at h1
    at div
    at Page
`,
        context: "User is trying to display the current time in a Next.js Server Component that hydrates on the client."
    },
    {
        id: "python-indent",
        name: "Python Indentation Error",
        stack: "python",
        code: `
def calculate_sum(a, b):
    result = a + b
  return result

print(calculate_sum(5, 10))
`,
        error: `
  File "main.py", line 3
    return result
    ^
IndentationError: unexpected indent
`,
        context: "User is writing a simple python function."
    }
];

export default function IDEDemo() {
    const [activeScenario, setActiveScenario] = useState(SCENARIOS[0]);
    const [terminalOutput, setTerminalOutput] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const [apiKey, setApiKey] = useState("");
    const [showSettings, setShowSettings] = useState(true);

    const runCode = () => {
        setTerminalOutput("");
        setAnalysisResult(null);
        setTimeout(() => {
            setTerminalOutput(activeScenario.error);
        }, 500);
    };

    const analyzeError = async () => {
        if (!apiKey) {
            alert("Please enter your Gemini API Key in settings first.");
            setShowSettings(true);
            return;
        }

        setIsAnalyzing(true);
        try {
            const res = await fetch("/api/report", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    stack: activeScenario.stack,
                    error: activeScenario.error,
                    context: activeScenario.code + "\\n\\n" + activeScenario.context,
                    apiKey
                })
            });
            const data = await res.json();
            setAnalysisResult(data);
        } catch (e) {
            console.error(e);
            alert("Failed to analyze. check console.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="h-screen bg-transparent text-white flex flex-col overflow-hidden font-sans">
            <Header />

            {/* Editor Toolbar */}
            <div className="h-10 bg-black/40 border-b border-white/10 flex items-center px-4 justify-between backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                    <span className="text-xs text-neutral-400">Scenarios:</span>
                    <select
                        suppressHydrationWarning={true}
                        className="bg-neutral-900 text-xs border border-neutral-700 rounded px-2 py-1"
                        onChange={(e) => {
                            const s = SCENARIOS.find(sc => sc.id === e.target.value);
                            if (s) {
                                setActiveScenario(s);
                                setTerminalOutput("");
                                setAnalysisResult(null);
                            }
                        }}
                        value={activeScenario.id}
                    >
                        {SCENARIOS.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <button
                        suppressHydrationWarning={true}
                        onClick={runCode}
                        className="flex items-center space-x-1 text-green-400 hover:bg-neutral-700 px-2 py-1 rounded text-xs ml-4"
                    >
                        <Play className="w-3 h-3" />
                        <span>Run</span>
                    </button>
                </div>
                <div>
                    <button suppressHydrationWarning={true} onClick={() => setShowSettings(!showSettings)} className="text-xs text-neutral-400 hover:text-white">
                        {apiKey ? "API Key Set" : "Set API Key"}
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">

                {/* Left Pane: Code & Terminal */}
                <div className="flex-1 flex flex-col border-r border-white/10">
                    {/* Code */}
                    <div className="flex-1 bg-white/5 p-4 text-sm font-mono overflow-auto relative">
                        <div className="absolute top-0 left-0 text-neutral-500 p-2 text-xs">{activeScenario.stack === 'react' ? 'page.tsx' : 'main.py'}</div>
                        <SyntaxHighlighter
                            language={activeScenario.stack}
                            style={vscDarkPlus}
                            customStyle={{ margin: 0, padding: '1.5rem', fontSize: '0.875rem', backgroundColor: 'transparent', height: '100%' }}
                            showLineNumbers={true}
                        >
                            {activeScenario.code}
                        </SyntaxHighlighter>
                    </div>

                    {/* Terminal */}
                    <div className="h-1/3 bg-black/80 border-t border-white/10 p-4 font-mono text-sm overflow-auto">
                        <div className="flex justify-between items-center mb-2 text-neutral-500 text-xs uppercase tracking-wider">
                            <span>Terminal</span>
                            {terminalOutput && !analysisResult && (
                                <button
                                    onClick={analyzeError}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-2 py-0.5 rounded flex items-center space-x-1 animate-pulse"
                                >
                                    <Bug className="w-3 h-3" />
                                    <span>Ask LogLab</span>
                                </button>
                            )}
                        </div>
                        {terminalOutput ? (
                            <div className="text-red-400 whitespace-pre-wrap">{terminalOutput}</div>
                        ) : (
                            <div className="text-neutral-600">$ Ready depending on {activeScenario.stack === 'react' ? 'npm run dev' : 'python3 main.py'}...</div>
                        )}
                    </div>
                </div>

                {/* Right Pane: Plugin */}
                <div className="w-[400px] bg-black/40 flex flex-col border-l border-white/10 backdrop-blur-lg">
                    <div className="h-10 border-b border-white/10 flex items-center px-4 bg-white/5">
                        <span className="font-semibold text-sm flex items-center gap-2">
                            <RotateCw className="w-4 h-4 text-blue-400" />
                            LogLab Assistant
                        </span>
                    </div>

                    <div className="flex-1 p-4 overflow-auto">
                        {showSettings && !apiKey && (
                            <div className="p-4 border border-yellow-500/30 bg-yellow-500/10 rounded mb-4">
                                <h4 className="text-sm font-bold text-yellow-500 mb-2">Setup Required</h4>
                                <p className="text-xs text-neutral-400 mb-2">Enter your Gemini API Key to use the agent.</p>
                                <input
                                    type="password"
                                    placeholder="sk-..."
                                    className="w-full bg-black border border-neutral-700 rounded px-2 py-1 text-xs mb-2"
                                    onChange={(e) => setApiKey(e.target.value)}
                                    value={apiKey}
                                />
                                <button
                                    suppressHydrationWarning={true}
                                    onClick={() => setShowSettings(false)}
                                    className="w-full bg-neutral-700 hover:bg-neutral-600 text-xs py-1 rounded"
                                    disabled={!apiKey}
                                >
                                    Save Key
                                </button>
                            </div>
                        )}

                        {!analysisResult && !isAnalyzing && (
                            <div className="text-center mt-20 text-neutral-500">
                                <Bug className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                <p className="text-sm">Run code and trigger an error to see LogLab in action.</p>
                            </div>
                        )}

                        {isAnalyzing && (
                            <div className="flex flex-col items-center justify-center mt-20 space-y-4">
                                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                                <p className="text-sm text-neutral-400">Analyzing Error Logs...</p>
                                <p className="text-xs text-neutral-600">Agents: Triage, Librarian</p>
                            </div>
                        )}

                        {analysisResult && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {analysisResult.error ? (
                                    <div className="bg-red-500/10 border border-red-500/20 rounded p-3 text-red-400">
                                        <h3 className="font-bold text-sm mb-1">Analysis Failed</h3>
                                        <p className="text-xs">{analysisResult.error}</p>
                                    </div>
                                ) : analysisResult.analysis ? (
                                    <>
                                        <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
                                            <h3 className="font-bold text-red-400 text-sm mb-1">{analysisResult.analysis.title}</h3>
                                            <p className="text-xs text-neutral-300">{analysisResult.analysis.summary}</p>
                                        </div>

                                        <div className="space-y-2">
                                            <h4 className="text-xs font-bold uppercase text-neutral-500">Root Cause</h4>
                                            <p className="text-sm text-neutral-300 bg-neutral-800/50 p-2 rounded">
                                                {analysisResult.analysis.root_cause}
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            <h4 className="text-xs font-bold uppercase text-neutral-500 flex items-center gap-2">
                                                <Check className="w-3 h-3 text-green-500" /> Suggested Fix
                                            </h4>
                                            <div className="prose prose-invert prose-sm max-w-none text-xs bg-neutral-900 p-2 rounded border border-neutral-800">
                                                <Markdown>{analysisResult.analysis.formatted_solution}</Markdown>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-neutral-700">
                                            <a
                                                href={`/thread/${analysisResult.threadId}`}
                                                target="_blank"
                                                className="flex items-center justify-center w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-sm space-x-2 transition-colors"
                                            >
                                                <Share2 className="w-4 h-4" />
                                                <span>View Thread & Solution</span>
                                            </a>
                                            <p className="text-[10px] text-center text-neutral-500 mt-2">
                                                Thread ID: {analysisResult.threadId?.slice(0, 8)}...
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center text-neutral-500 text-sm p-4">
                                        <p>No analysis results available.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
