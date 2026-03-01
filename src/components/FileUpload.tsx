'use client';

// 파일 업로드 컴포넌트 (Supabase Storage)
import { useState } from 'react';
import { createClient } from '@/lib/supabase';
import { Upload, X, FileIcon } from 'lucide-react';

interface FileUploadProps {
    onUpload: (url: string) => void;
    bucket?: string;
    maxSizeMB?: number;
}

export default function FileUpload({
    onUpload,
    bucket = 'antigraffiti-files',
    maxSizeMB = 5,
}: FileUploadProps) {
    const [uploading, setUploading] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);
    const [error, setError] = useState('');
    const supabase = createClient();

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 파일 크기 제한
        if (file.size > maxSizeMB * 1024 * 1024) {
            setError(`파일 크기는 ${maxSizeMB}MB 이하여야 합니다.`);
            return;
        }

        setUploading(true);
        setError('');

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            setError('로그인이 필요합니다.');
            setUploading(false);
            return;
        }

        // 유저별 폴더에 업로드
        const fileExt = file.name.split('.').pop();
        const filePath = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(filePath, file);

        if (uploadError) {
            setError('업로드 실패: ' + uploadError.message);
            setUploading(false);
            return;
        }

        // 공개 URL 가져오기
        const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
        setFileName(file.name);
        onUpload(data.publicUrl);
        setUploading(false);
    };

    const clear = () => {
        setFileName(null);
        setError('');
    };

    return (
        <div className="space-y-2">
            {error && (
                <p className="text-xs text-red-500">{error}</p>
            )}

            {fileName ? (
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800">
                    <FileIcon size={14} className="text-zinc-500" />
                    <span className="flex-1 truncate text-zinc-700 dark:text-zinc-300">{fileName}</span>
                    <button onClick={clear} className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200">
                        <X size={14} />
                    </button>
                </div>
            ) : (
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-4 py-3 text-sm text-zinc-500 transition-colors hover:border-zinc-500 hover:text-zinc-700 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-300">
                    <Upload size={16} />
                    {uploading ? '업로드 중...' : `파일 첨부 (최대 ${maxSizeMB}MB)`}
                    <input
                        type="file"
                        className="hidden"
                        onChange={handleUpload}
                        disabled={uploading}
                    />
                </label>
            )}
        </div>
    );
}
