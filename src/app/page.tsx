// 메인 페이지
import Link from 'next/link';
import { MessageSquare, Shield, Users } from 'lucide-react';

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      {/* 히어로 섹션 */}
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          🎨 Antigraffiti
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
          자유롭고 안전한 커뮤니티 게시판.<br />
          마크다운으로 글을 작성하고, 생각을 나누세요.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/posts"
            className="rounded-lg bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            게시판 바로가기
          </Link>
          <Link
            href="/auth/signup"
            className="rounded-lg border border-zinc-300 px-6 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            회원가입
          </Link>
        </div>
      </div>

      {/* 기능 소개 */}
      <div className="mt-20 grid gap-8 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <MessageSquare className="mb-3 text-zinc-700 dark:text-zinc-300" size={28} />
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            마크다운 지원
          </h3>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            마크다운과 HTML로 풍부한 콘텐츠를 작성하세요. 미리보기 기능으로 확인할 수 있습니다.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <Shield className="mb-3 text-zinc-700 dark:text-zinc-300" size={28} />
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            익명 글쓰기
          </h3>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            자유로운 의견 표현을 위해 익명으로 게시글을 작성할 수 있습니다.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <Users className="mb-3 text-zinc-700 dark:text-zinc-300" size={28} />
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            대댓글 지원
          </h3>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            댓글에 답글을 달아 깊이 있는 대화를 이어가세요.
          </p>
        </div>
      </div>
    </div>
  );
}
