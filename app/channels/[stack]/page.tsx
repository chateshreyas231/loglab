import { Header } from "@/components/header";
import { db } from "@/lib/db";
import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const dynamic = 'force-dynamic';

export default async function ChannelPage({ params }: { params: { stack: string } }) {
    // Await the params object before accessing its properties to satisfy Next.js 15+ requirements if applicable, 
    // though here we just follow the pattern. 
    // Actually, simply making the component async and awaiting the DB call is the key fix.
    const { stack } = await params;
    const threads = await db.getErrors({ stack });

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col">
            <Header />
            <main className="container max-w-screen-2xl py-6 flex-1">
                <div className="flex flex-col space-y-8">
                    <div className="flex flex-col space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight capitalize">Channel: {stack}</h1>
                        <p className="text-muted-foreground">
                            Recent errors in the {stack} ecosystem.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        {threads.length === 0 ? (
                            <div className="text-center py-20 border rounded-lg border-dashed">
                                <p className="text-muted-foreground">No errors reported in this channel yet.</p>
                            </div>
                        ) : (
                            threads.map((thread) => (
                                <Link
                                    key={thread.id}
                                    href={`/thread/${thread.id}`}
                                    className="group block p-6 border rounded-lg hover:border-primary/50 transition-colors bg-card hover:bg-accent/5"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono bg-secondary text-secondary-foreground px-2 py-1 rounded uppercase">
                                                {thread.stack}
                                            </span>
                                            {thread.tags.map(tag => (
                                                <span key={tag} className="text-xs text-muted-foreground">#{tag}</span>
                                            ))}
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {dayjs(thread.timestamp).fromNow()}
                                        </span>
                                    </div>
                                    <h3 className="text-xl font-semibold group-hover:text-primary mb-2">
                                        {thread.title}
                                    </h3>
                                    <p className="text-muted-foreground line-clamp-2 text-sm">
                                        {thread.summary || "No summary available."}
                                    </p>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
