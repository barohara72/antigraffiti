// 게시글 목록 페이지 (서버 컴포넌트)
import { createServerSupabaseClient } from '@/lib/supabase-server';
import Link from 'next/link';
import { Eye, User, Clock } from 'lucide-react';
import type { PostWithAuthor } from '@/types/database';

export const dynamic = 'force-dynamic';


export default async function PostsPage() {
    const supabase = await createServerSupabaseClient();

    // 게시글 목록 조회 (최신순, 작성자 프로필 포함)
    const { data: posts, error } = await supabase
        .from('posts')
        .select('*, profiles(username, avatar_url)')
        .order('created_at', { ascending: false })
        .limit(20);

    if (error) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-12">
                <p className="text-red-500">게시글을 불러오는 데 실패했습니다: {error.message}</p>
            </div>
        );
    }

    const typedPosts = (posts ?? []) as PostWithAuthor[];

    return (
        <div className="mx-auto max-w-5xl px-4 py-8">
            {/* 헤더 */}
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">게시판</h1>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        자유롭게 의견을 나눠보세요
                    </p>
                </div>
                <Link
                    href="/posts/new"
                    className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                    글쓰기
                </Link>
            </div>

            {/* 게시글 리스트 */}
            {typedPosts.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900">
                    <p className="text-zinc-500 dark:text-zinc-400">아직 작성된 게시글이 없습니다.</p>
                    <Link
                        href="/posts/new"
                        className="mt-4 inline-block text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-50"
                    >
                        첫 번째 글을 작성해보세요 →
                    </Link>
                </div>
            ) : (
                <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
                    {typedPosts.map((post) => {
                        // 날짜 포맷
                        const date = new Date(post.created_at);
                        const dateStr = date.toLocaleDateString('ko-KR', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                        });

                        // 작성자 표시
                        const authorName = post.is_anonymous
                            ? '익명'
                            : post.profiles?.username ?? '알 수 없음';

                        return (
                            <Link
                                key={post.id}
                                href={`/posts/${post.id}`}
                                className="flex items-center justify-between px-5 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
                            >
                                <div className="min-w-0 flex-1">
                                    <h2 className="truncate text-base font-medium text-zinc-900 dark:text-zinc-50">
                                        {post.title}
                                    </h2>
                                    <div className="mt-1.5 flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                                        <span className="flex items-center gap-1">
                                            <User size={12} />
                                            {authorName}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock size={12} />
                                            {dateStr}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Eye size={12} />
                                            {post.view_count}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
