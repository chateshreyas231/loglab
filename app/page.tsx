import { Header } from "@/components/header";
import { db, Thread } from "@/lib/db";
import Link from "next/link";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Search, Filter, X } from "lucide-react";
import { redirect } from "next/navigation";

dayjs.extend(relativeTime);

export const dynamic = 'force-dynamic';

const TECH_STACKS = ["React", "Python", "Node.js", "Next.js", "Java", "Go", "Rust"];

export default async function Home({ searchParams }: { searchParams: Promise<{ search?: string; stack?: string }> }) {
  const params = await searchParams;
  const search = params.search || "";
  const stack = params.stack || "";

  let errorsResult: Thread[] = [];
  try {
    errorsResult = await db.getErrors({ search, stack });
  } catch (error) {
    console.error("Failed to fetch errors:", error);
  }
  const threads = Array.isArray(errorsResult) ? errorsResult : [];
  console.log({ errorsResult, threadsType: typeof threads, threadsIsArray: Array.isArray(threads), threads });

  async function searchAction(formData: FormData) {
    "use server";
    const searchTerm = formData.get("search") as string;
    // Preserve stack filter if exists, but we can't easily access it here without hidden input or passing current params
    // Simply redirecting to search
    redirect(`/?search=${encodeURIComponent(searchTerm)}`);
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col">
      <Header />
      <main className="container max-w-screen-2xl py-6 flex-1">
        <div className="flex flex-col space-y-8">

          {/* Hero / Search Section */}
          <div className="flex flex-col space-y-6 items-center justify-center py-20 text-center relative">

            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-blue-500/20 blur-[100px] rounded-full pointer-events-none" />

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-blue-400 z-10">
              Global Error Intelligence
            </h1>
            <p className="text-neutral-400 max-w-2xl text-lg z-10">
              Search millions of error logs and AI-generated solutions. Stop debugging alone.
            </p>

            {/* Search Bar */}
            <form action={searchAction} className="w-full max-w-xl relative z-10">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 h-5 w-5 group-focus-within:text-blue-400 transition-colors" />
                <input
                  suppressHydrationWarning
                  name="search"
                  defaultValue={search}
                  placeholder="Search error messages, codes, or libraries..."
                  className="w-full h-14 pl-12 pr-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl text-white placeholder:text-neutral-500 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all outline-none shadow-xl"
                />
              </div>
            </form>

            {/* Tech Stack Filters */}
            <div className="flex flex-wrap gap-2 justify-center z-10">
              {stack && (
                <Link href={`/?search=${search}`} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 transition-colors border border-blue-500">
                  <X className="h-3 w-3" /> {stack}
                </Link>
              )}
              {TECH_STACKS.map(t => (
                <Link
                  key={t}
                  href={`/?search=${search}&stack=${t}`}
                  className={`px-3 py-1.5 rounded-full border border-white/10 text-xs font-medium transition-all ${stack === t ? 'hidden' : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10 hover:border-white/20'}`}
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2 text-white">
              <Filter className="h-4 w-4 text-blue-400" />
              {search || stack ? "Search Results" : "Recent Errors"}
            </h2>
            <span className="text-sm text-neutral-500 font-mono">{threads.length} reports</span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {threads.length === 0 ? (
              <div className="text-center py-24 border border-dashed border-white/10 rounded-2xl bg-white/5 backdrop-blur-sm">
                <Search className="h-12 w-12 text-neutral-600 mx-auto mb-4" />
                <p className="text-neutral-400 text-lg">No matching error reports found.</p>
                {search && <p className="text-sm text-neutral-500 mt-2">Try adjusting your search queries.</p>}
                <Link href="/ide-demo" className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors">
                  Submit a new error &rarr;
                </Link>
              </div>
            ) : (
              threads.map((thread) => (
                <Link
                  key={thread.id}
                  href={`/thread/${thread.id}`}
                  className="group block p-6 border border-white/10 rounded-2xl bg-white/5 hover:bg-white/10 transition-all backdrop-blur-md hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-medium bg-blue-500/10 text-blue-400 px-2 py-1 rounded border border-blue-500/20 uppercase tracking-wider">
                        {thread.stack}
                      </span>
                      {thread.tags.map(tag => (
                        <span key={tag} className="text-xs text-neutral-500 px-1.5 py-0.5">#{tag}</span>
                      ))}
                    </div>
                    <span suppressHydrationWarning className="text-xs text-neutral-500 font-mono">
                      {dayjs(thread.timestamp).fromNow()}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors mb-2">
                    {thread.title}
                  </h3>
                  <p className="text-neutral-400 line-clamp-2 text-sm leading-relaxed">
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
