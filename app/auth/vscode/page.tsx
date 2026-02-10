"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Zap } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function VSCodeAuthContent() {
    const { user, signInWithGoogle, loading } = useAuth();
    const [status, setStatus] = useState("Checking authentication...");
    const searchParams = useSearchParams();

    useEffect(() => {
        if (loading) return;

        if (user) {
            setStatus(`Logged in as ${user.displayName || user.email}. Redirecting to VS Code...`);

            // Redirect to VS Code Extension URI scheme
            // URI Scheme: vscode://loglab-user.loglab-vscode/auth?userId=<USER_ID>
            const userId = user.uid;
            const callback = `vscode://loglab-user.loglab-vscode/auth?userId=${userId}`;

            // Attempt redirect
            window.location.href = callback;

            // Fallback message
            setTimeout(() => {
                setStatus("If VS Code didn't open, please click the button below.");
            }, 3000);

        } else {
            setStatus("Please sign in to connect LogLab with VS Code.");
        }
    }, [user, loading]);


    if (loading) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-neutral-400">Loading LogLab...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

            <div className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center relative z-10">
                <div className="flex justify-center mb-6">
                    <div className="bg-blue-600 p-3 rounded-xl">
                        <Zap className="h-8 w-8 text-white" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold mb-2">Connect to VS Code</h1>
                <p className="text-neutral-400 mb-8">{status}</p>

                {!user ? (
                    <button
                        onClick={signInWithGoogle}
                        className="w-full bg-white text-black font-medium py-3 rounded-lg hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
                    >
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="h-5 w-5" />
                        Sign in with Google
                    </button>
                ) : (
                    <div className="space-y-4">
                        <a
                            href={`vscode://loglab-user.loglab-vscode/auth?userId=${user.uid}`}
                            className="block w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-500 transition-colors"
                        >
                            Open VS Code
                        </a>
                        <p className="text-xs text-neutral-500">
                            Logged in as {user.email}
                        </p>
                    </div>
                )}

                <div className="mt-8 pt-6 border-t border-white/10">
                    <Link href="/" className="text-sm text-neutral-500 hover:text-white transition-colors">
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function VSCodeAuthPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-neutral-400">Loading...</p>
            </div>
        }>
            <VSCodeAuthContent />
        </Suspense>
    );
}
