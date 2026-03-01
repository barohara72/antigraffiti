'use client';

// ReactMarkdown + DOMPurify를 활용한 안전한 콘텐츠 렌더링
import ReactMarkdown from 'react-markdown';
import DOMPurify from 'dompurify';

interface SafeContentProps {
    content: string;
    type: 'markdown' | 'html';
}

export default function SafeContent({ content, type }: SafeContentProps) {
    if (type === 'html') {
        // HTML인 경우 XSS 방지를 위해 DOMPurify로 필터링 후 렌더링
        const cleanHtml = DOMPurify.sanitize(content);
        return (
            <div
                className="prose dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
        );
    }

    // 마크다운인 경우
    return (
        <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
        </div>
    );
}
