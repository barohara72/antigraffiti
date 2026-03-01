'use client';

// 댓글 섹션 (클라이언트 컴포넌트)
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { Send, CornerDownRight, User } from 'lucide-react';
import type { CommentWithUser } from '@/types/database';

interface CommentSectionProps {
    postId: string;
}

export default function CommentSection({ postId }: CommentSectionProps) {
    const [comments, setComments] = useState<CommentWithUser[]>([]);
    const [newComment, setNewComment] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [replyEmail, setReplyEmail] = useState('');
    const [replyTo, setReplyTo] = useState<string | null>(null);
    const [replyContent, setReplyContent] = useState('');
    const [loading, setLoading] = useState(false);
    const supabase = createClient();

    // 댓글 로드
    const loadComments = useCallback(async () => {
        const { data } = await supabase
            .from('comments')
            .select('*, profiles(username, avatar_url)')
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        if (data) {
            // 트리 구조로 변환 (parent_id가 null인 것이 최상위)
            const commentMap = new Map<string, CommentWithUser>();
            const rootComments: CommentWithUser[] = [];

            (data as CommentWithUser[]).forEach((comment) => {
                comment.replies = [];
                commentMap.set(comment.id, comment);
            });

            (data as CommentWithUser[]).forEach((comment) => {
                if (comment.parent_id && commentMap.has(comment.parent_id)) {
                    commentMap.get(comment.parent_id)!.replies!.push(comment);
                } else {
                    rootComments.push(comment);
                }
            });

            setComments(rootComments);
        }
    }, [postId, supabase]);

    useEffect(() => {
        loadComments();
    }, [loadComments]);

    // 댓글 작성
    const submitComment = async (parentId: string | null = null) => {
        const content = parentId ? replyContent : newComment;
        const email = parentId ? replyEmail : newEmail;

        if (!content.trim()) return;
        if (!email.trim()) {
            alert('이메일은 필수입니다.');
            return;
        }

        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();

        await supabase.from('comments').insert({
            post_id: postId,
            user_id: user?.id ?? null,
            parent_id: parentId,
            content: content.trim(),
            email: email.trim(),
        });

        if (parentId) {
            setReplyContent('');
            setReplyEmail('');
            setReplyTo(null);
        } else {
            setNewComment('');
            setNewEmail('');
        }

        setLoading(false);
        loadComments();
    };

    // 날짜 포맷
    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('ko-KR', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // 단일 댓글 렌더링
    const renderComment = (comment: CommentWithUser, depth = 0) => (
        <div key={comment.id} className={`${depth > 0 ? 'ml-6 border-l-2 border-zinc-200 pl-4 dark:border-zinc-700' : ''}`}>
            <div className="py-3">
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <User size={12} />
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {comment.profiles?.username ?? '익명'}
                    </span>
                    <span>·</span>
                    <span>{formatDate(comment.created_at)}</span>
                </div>
                <p className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">
                    {comment.content}
                </p>
                <button
                    onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                    className="mt-1 flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300"
                >
                    <CornerDownRight size={12} />
                    답글
                </button>

                {/* 대댓글 입력 */}
                {replyTo === comment.id && (
                    <div className="mt-2 flex flex-col gap-2">
                        <input
                            type="email"
                            value={replyEmail}
                            onChange={(e) => setReplyEmail(e.target.value)}
                            placeholder="이메일을 입력하세요 (필수)"
                            required
                            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400"
                        />
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                placeholder="답글을 입력하세요"
                                required
                                className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400"
                                onKeyDown={(e) => e.key === 'Enter' && submitComment(comment.id)}
                            />
                            <button
                                onClick={() => submitComment(comment.id)}
                                disabled={loading}
                                className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                            >
                                <Send size={12} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* 대댓글 재귀 렌더링 */}
            {comment.replies?.map((reply) => renderComment(reply, depth + 1))}
        </div>
    );

    return (
        <div>
            <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                댓글
            </h2>

            {/* 댓글 입력 */}
            <div className="mb-6 flex flex-col gap-3">
                <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="이메일을 입력하세요 (필수)"
                    required
                    className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
                />
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="댓글을 입력하세요"
                        required
                        className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
                        onKeyDown={(e) => e.key === 'Enter' && submitComment()}
                    />
                    <button
                        onClick={() => submitComment()}
                        disabled={loading}
                        className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                    >
                        <Send size={14} />
                        작성
                    </button>
                </div>
            </div>

            {/* 댓글 목록 */}
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {comments.length === 0 ? (
                    <p className="py-8 text-center text-sm text-zinc-400">
                        아직 댓글이 없습니다. 첫 번째 댓글을 남겨보세요!
                    </p>
                ) : (
                    comments.map((comment) => renderComment(comment))
                )}
            </div>
        </div>
    );
}
