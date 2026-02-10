import { Header } from "@/components/header";
import { Download, Terminal, Zap, CheckCircle2, Bot } from "lucide-react";
import Link from "next/link";

export default function DownloadPage() {
    return (
        <div className="min-h-screen bg-black text-white flex flex-col font-sans">
            <Header />

            <main className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">

                <div className="bg-blue-600/10 border border-blue-500/20 rounded-full px-4 py-1.5 flex items-center gap-2 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <span className="text-blue-400 text-xs font-bold uppercase tracking-wider">Public Beta</span>
                    <span className="w-1 h-1 rounded-full bg-blue-500"></span>
                    <span className="text-blue-200 text-xs">v0.1.0 available now</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 max-w-4xl bg-clip-text text-transparent bg-gradient-to-br from-white via-white to-white/50 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                    Your AI Copilot for Error Debugging
                </h1>

                <p className="text-xl text-neutral-400 max-w-2xl mb-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                    LogLab integrates directly into your IDE. It detects errors in real-time, analyzes them with Gemini 3, and suggests fixes instantly.
                </p>

                <div className="flex flex-col md:flex-row gap-4 mb-20 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-200">
                    <button className="bg-white text-black hover:bg-neutral-200 px-8 py-4 rounded-lg font-bold flex items-center gap-2 transition-transform hover:scale-105">
                        <Download className="w-5 h-5" />
                        Download for VS Code
                    </button>
                    <button className="bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-white px-8 py-4 rounded-lg font-bold flex items-center gap-2 transition-transform hover:scale-105">
                        <Terminal className="w-5 h-5" />
                        Install via CLI
                    </button>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full text-left">
                    <div className="bg-neutral-900/50 border border-white/5 p-8 rounded-2xl hover:bg-neutral-900 transition-colors group">
                        <div className="bg-purple-500/10 w-12 h-12 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Bot className="w-6 h-6 text-purple-400" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">AI Analysis</h3>
                        <p className="text-neutral-400">Powered by Gemini 1.5 Pro, LogLab understands complex stack traces and provides context-aware solutions.</p>
                    </div>

                    <div className="bg-neutral-900/50 border border-white/5 p-8 rounded-2xl hover:bg-neutral-900 transition-colors group">
                        <div className="bg-blue-500/10 w-12 h-12 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Zap className="w-6 h-6 text-blue-400" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Instant Fixes</h3>
                        <p className="text-neutral-400">Don't just see the error. See the fix. Apply solutions directly to your codebase with one click.</p>
                    </div>

                    <div className="bg-neutral-900/50 border border-white/5 p-8 rounded-2xl hover:bg-neutral-900 transition-colors group">
                        <div className="bg-green-500/10 w-12 h-12 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <CheckCircle2 className="w-6 h-6 text-green-400" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">Community Knowledge</h3>
                        <p className="text-neutral-400">Access a shared database of edge-case errors resolved by other developers in your stack.</p>
                    </div>
                </div>

                <div className="mt-32 border-t border-white/10 pt-10 text-neutral-500 text-sm">
                    <p>Designed for the Google Gemini Developer Competition.</p>
                </div>
            </main>
        </div>
    );
}
