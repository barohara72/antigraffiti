'use client';

// 게시글 작성 페이지
import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Send, Eye } from 'lucide-react';
import SafeContent from '@/components/SafeContent';

export default function NewPostPage() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [email, setEmail] = useState('');
    const [contentType, setContentType] = useState<'markdown' | 'html'>('markdown');
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [preview, setPreview] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email.trim()) {
            setError('이메일을 입력해주세요.');
            return;
        }

        setLoading(true);
        setError('');

        // 현재 사용자 확인 (비로그인도 허용)
        const { data: { user } } = await supabase.auth.getUser();

        const { error: insertError } = await supabase
            .from('posts')
            .insert({
                author_id: user?.id ?? null,
                title,
                content,
                content_type: contentType,
                is_anonymous: !user || isAnonymous,
                email,
            });

        if (insertError) {
            setError('게시글 작성에 실패했습니다: ' + insertError.message);
            setLoading(false);
        } else {
            router.push('/posts');
            router.refresh();
        }
    };

    return (
        <div className="mx-auto max-w-3xl px-4 py-8">
            <h1 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                새 글 작성
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">
                        {error}
                    </div>
                )}

                {/* 이메일 */}
                <div className="space-y-1.5">
                    <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        이메일
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="이메일을 입력하세요 (필수)"
                        required
                        className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-colors focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
                    />
                </div>

                {/* 제목 */}
                <div className="space-y-1.5">
                    <label htmlFor="title" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        제목
                    </label>
                    <input
                        id="title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="제목을 입력하세요"
                        required
                        className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none transition-colors focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
                    />
                </div>

                {/* 콘텐츠 타입 선택 + 프리뷰 토글 */}
                <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setContentType('markdown')}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${contentType === 'markdown'
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700'
                                }`}
                        >
                            Markdown
                        </button>
                        <button
                            type="button"
                            onClick={() => setContentType('html')}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${contentType === 'html'
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700'
                                }`}
                        >
                            HTML
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => setPreview(!preview)}
                        className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50"
                    >
                        <Eye size={14} />
                        {preview ? '편집' : '미리보기'}
                    </button>
                </div>

                {/* 본문 */}
                <div className="space-y-1.5">
                    {preview ? (
                        <div className="min-h-[300px] rounded-lg border border-zinc-300 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
                            <SafeContent content={content} type={contentType} />
                        </div>
                    ) : (
                        <textarea
                            id="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="내용을 입력하세요 (마크다운 지원)"
                            required
                            rows={15}
                            className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition-colors focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-400 dark:focus:ring-zinc-400"
                        />
                    )}
                </div>

                {/* 익명 체크박스 */}
                <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                    <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900 dark:border-zinc-600 dark:bg-zinc-800"
                    />
                    익명으로 작성
                </label>

                {/* 제출 */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                    >
                        <Send size={16} />
                        {loading ? '작성 중...' : '게시'}
                    </button>
                </div>
            </form>
        </div>
    );
}
