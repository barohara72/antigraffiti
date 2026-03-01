// 게시글 상세 페이지 (서버 컴포넌트)
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { notFound } from 'next/navigation';
import { User, Clock, Eye } from 'lucide-react';
import SafeContent from '@/components/SafeContent';
import CommentSection from '@/components/CommentSection';
import type { PostWithAuthor } from '@/types/database';

export const dynamic = 'force-dynamic';

interface Props {
    params: Promise<{ id: string }>;
}

export default async function PostDetailPage({ params }: Props) {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();

    // 게시글 조회
    const { data: post, error } = await supabase
        .from('posts')
        .select('*, profiles(username, avatar_url)')
        .eq('id', id)
        .single();

    if (error || !post) {
        notFound();
    }

    const typedPost = post as PostWithAuthor;

    // 조회수 증가 (fire-and-forget)
    supabase
        .from('posts')
        .update({ view_count: typedPost.view_count + 1 })
        .eq('id', id)
        .then();

    // 날짜 포맷
    const date = new Date(typedPost.created_at);
    const dateStr = date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    // 작성자
    const authorName = typedPost.is_anonymous
        ? '익명'
        : typedPost.profiles?.username ?? '알 수 없음';

    return (
        <div className="mx-auto max-w-3xl px-4 py-8">
            {/* 게시글 헤더 */}
            <article>
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                    {typedPost.title}
                </h1>

                <div className="mt-3 flex items-center gap-4 border-b border-zinc-200 pb-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <span className="flex items-center gap-1">
                        <User size={14} />
                        {authorName}
                    </span>
                    <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {dateStr}
                    </span>
                    <span className="flex items-center gap-1">
                        <Eye size={14} />
                        {typedPost.view_count}
                    </span>
                </div>

                {/* 본문 */}
                <div className="mt-6 pb-8">
                    <SafeContent
                        content={typedPost.content}
                        type={typedPost.content_type}
                    />
                </div>
            </article>

            {/* 댓글 영역 */}
            <div className="border-t border-zinc-200 pt-8 dark:border-zinc-800">
                <CommentSection postId={typedPost.id} />
            </div>
        </div>
    );
}
