'use client';

// 네비게이션 바 컴포넌트
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';
import { LogIn, LogOut, PenSquare, Home } from 'lucide-react';

export default function Navbar() {
    const [user, setUser] = useState<User | null>(null);
    const supabase = createClient();

    useEffect(() => {
        // 현재 세션 확인
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user);
        });

        // 인증 상태 변경 리스너
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        window.location.href = '/';
    };

    return (
        <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
                {/* 로고 */}
                <Link
                    href="/"
                    className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
                >
                    🎨 Antigraffiti
                </Link>

                {/* 메뉴 */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/"
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                    >
                        <Home size={16} />
                        홈
                    </Link>

                    <Link
                        href="/posts"
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                    >
                        게시판
                    </Link>

                    {user ? (
                        <>
                            <Link
                                href="/posts/new"
                                className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                            >
                                <PenSquare size={16} />
                                글쓰기
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                            >
                                <LogOut size={16} />
                                로그아웃
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/auth/login"
                            className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                        >
                            <LogIn size={16} />
                            로그인
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
