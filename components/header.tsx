"use client";

import Link from "next/link";
import { Zap, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth-provider";

export function Header() {
    const { user, signInWithGoogle, logout } = useAuth();

    return (
        <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center space-x-2 group">
                    <div className="bg-transparent p-1.5 rounded-lg group-hover:bg-white/5 transition-colors">
                        <img
                            src="/loglab-black.png"
                            alt="LogLab Logo"
                            className="h-8 w-8 object-contain"
                        />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white group-hover:text-blue-400 transition-colors">
                        LogLab
                    </span>
                </Link>
                <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
                    <Link
                        href="/"
                        className="text-neutral-400 hover:text-white transition-colors"
                    >
                        Search Solution
                    </Link>
                    <Link
                        href="/submit"
                        className="text-neutral-400 hover:text-white transition-colors"
                    >
                        Submit Error
                    </Link>
                    <Link
                        href="/ide-demo"
                        className="text-neutral-400 hover:text-white transition-colors"
                    >
                        IDE Plugin
                    </Link>
                </nav>
                <div className="flex items-center space-x-4">
                    {!user ? (
                        <button
                            onClick={signInWithGoogle}
                            className="text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition-colors"
                        >
                            Sign In with Google
                        </button>
                    ) : (
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-neutral-300 hidden sm:inline-block">
                                {user.displayName}
                            </span>
                            {user.photoURL && (
                                <img
                                    src={user.photoURL}
                                    alt={user.displayName || "User"}
                                    className="w-8 h-8 rounded-full border border-white/10"
                                />
                            )}
                            <button
                                onClick={logout}
                                className="text-neutral-400 hover:text-white transition-colors"
                                title="Sign Out"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
