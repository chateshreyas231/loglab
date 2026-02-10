import { Header } from "@/components/header";
import { db } from "@/lib/db";
import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { notFound } from "next/navigation";
import { CheckCircle2, AlertTriangle, Terminal, Search } from "lucide-react";
import Markdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

dayjs.extend(relativeTime);

export const dynamic = 'force-dynamic';

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const thread = await db.getErrorById(id);

    if (!thread) {
        notFound();
    }

    // Find related threads (simple tag matching for now, as we don't have explicit related_threads in new schema yet)
    // We can implement a smarter recommendation later
    const allThreads = await db.getErrors();
    const relatedThreadsList = allThreads
        .filter(t => t.id !== thread.id && t.tags.some(tag => thread.tags.includes(tag)))
        .slice(0, 5);

    return (
        <div className="min-h-screen bg-transparent text-foreground flex flex-col">
            <Header />
            <main className="container max-w-screen-2xl py-8 flex-1 w-full flex flex-col lg:flex-row gap-10">

                {/* Main Content: Error & Analysis */}
                <div className="flex-1 space-y-8">
                    <div className="flex items-center gap-2 text-sm text-neutral-500 mb-6">
                        <Link href="/" className="hover:text-white transition-colors">Home</Link>
                        <span>/</span>
                        <Link href={`/?stack=${thread.stack}`} className="hover:text-white transition-colors capitalize">{thread.stack}</Link>
                        <span>/</span>
                        <span className="text-neutral-300">Thread</span>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">{thread.title}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-400">
                            <span className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                {dayjs(thread.timestamp).format("MMM D, YYYY h:mm A")}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-neutral-700"></span>
                            <span className="capitalize px-2 py-0.5 rounded bg-white/5 border border-white/10 text-xs font-mono text-neutral-300">{thread.stack}</span>
                        </div>
                        <div className="flex gap-2 mt-2">
                            {thread.tags.map(tag => (
                                <span key={tag} className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs border border-blue-500/20 font-medium">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Error Log */}
                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 overflow-hidden backdrop-blur-sm">
                        <div className="bg-red-500/10 px-4 py-3 text-xs font-mono font-bold flex items-center gap-2 text-red-400 border-b border-red-500/20">
                            <AlertTriangle className="w-3.5 h-3.5" /> Error Log
                        </div>
                        <SyntaxHighlighter
                            language="bash"
                            style={vscDarkPlus}
                            customStyle={{ margin: 0, padding: '1.5rem', fontSize: '0.9rem', backgroundColor: 'transparent' }}
                            wrapLongLines={true}
                        >
                            {thread.error}
                        </SyntaxHighlighter>
                    </div>

                    {/* Context/Code */}
                    {thread.context && (
                        <div className="rounded-xl border border-white/10 bg-black/40 overflow-hidden">
                            <div className="bg-white/5 px-4 py-3 text-xs font-mono font-bold flex items-center gap-2 text-neutral-400 border-b border-white/10">
                                <Terminal className="w-3.5 h-3.5" /> Context / Code
                            </div>
                            <SyntaxHighlighter
                                language={thread.stack.toLowerCase()}
                                style={vscDarkPlus}
                                customStyle={{ margin: 0, padding: '1.5rem', fontSize: '0.9rem', backgroundColor: 'transparent' }}
                                showLineNumbers={true}
                            >
                                {thread.context}
                            </SyntaxHighlighter>
                        </div>
                    )}

                    {/* AI Analysis - Summary */}
                    <div className="space-y-4 pt-4">
                        <h2 className="text-xl font-bold flex items-center gap-2 text-blue-400">
                            <Search className="w-5 h-5" />
                            Use Case Context
                        </h2>
                        <div className="prose prose-invert max-w-none text-neutral-300 leading-relaxed bg-white/5 p-6 rounded-xl border border-white/10">
                            <p>{thread.summary}</p>
                        </div>
                    </div>

                    {/* Solution */}
                    <div className="space-y-4 pt-6 mt-8 border-t border-white/10">
                        <h2 className="text-2xl font-bold flex items-center gap-3 text-green-400">
                            <CheckCircle2 className="w-6 h-6" />
                            Suggested Solution
                        </h2>
                        <div className="prose prose-invert max-w-none bg-green-500/5 p-8 rounded-2xl border border-green-500/10 shadow-inner">
                            <Markdown>
                                {thread.solution}
                            </Markdown>
                        </div>
                    </div>
                </div>

                {/* Sidebar: Related Threads */}
                <div className="lg:w-80 space-y-6">
                    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 sticky top-24">
                        <h3 className="font-bold text-white mb-5 flex items-center gap-2">
                            <Search className="w-4 h-4 text-neutral-400" />
                            Related Threads
                        </h3>
                        {relatedThreadsList.length > 0 ? (
                            <div className="space-y-1">
                                {relatedThreadsList.map(rt => (
                                    <Link key={rt.id} href={`/thread/${rt.id}`} className="block group p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <h4 className="text-sm font-medium text-neutral-300 group-hover:text-blue-400 transition-colors line-clamp-2">
                                            {rt.title}
                                        </h4>
                                        <div className="flex gap-2 mt-2">
                                            <span className="text-[10px] text-neutral-500 font-mono">
                                                {dayjs(rt.timestamp).fromNow()}
                                            </span>
                                            <span className="text-[10px] text-neutral-600 border border-neutral-800 px-1 rounded uppercase">
                                                {rt.stack}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-neutral-500 italic">No related threads found nearby.</p>
                        )}
                    </div>
                </div>

            </main>
        </div>
    );
}
