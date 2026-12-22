'use client';

import { useRef, useState } from 'react';
import { Upload, Link2, X, Film, ImageIcon, Loader2 } from 'lucide-react';
import { getVideoEmbedUrl, isVideoUrl } from '@/lib/academy-shared';

export interface UploadResult {
  url: string;
  type: 'image' | 'video';
}

/** Uploads one file to /api/academy/upload, reporting progress (0–100). */
export function uploadAcademyFile(file: File, onProgress?: (p: number) => void): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append('file', file);
    xhr.open('POST', '/api/academy/upload');
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status === 401) {
        reject(new Error('وارد پنل نشده‌اید — لطفاً ابتدا از صفحه ورود ادمین وارد شوید'));
        setTimeout(() => (window.location.href = '/admin/login'), 1500);
        return;
      }
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.success) resolve({ url: data.url, type: data.type });
        else reject(new Error(data.error || `خطا (${xhr.status})`));
      } catch {
        reject(new Error(xhr.status === 413 ? 'حجم فایل بیش از حد مجاز سرور است' : `خطا در آپلود (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error('اتصال به سرور برقرار نشد'));
    xhr.send(form);
  });
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
      <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

/** A single image or video field: upload a file or paste a link (Aparat / YouTube / direct). */
export default function MediaField({
  label,
  value,
  onChange,
  kind,
  hint,
  compact,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  kind: 'image' | 'video';
  hint?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [linkMode, setLinkMode] = useState(false);

  const handleFile = async (file?: File) => {
    if (!file) return;
    setError('');
    setProgress(0);
    try {
      const res = await uploadAcademyFile(file, setProgress);
      onChange(res.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطا در آپلود');
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const embed = kind === 'video' ? getVideoEmbedUrl(value) : null;
  const Icon = kind === 'video' ? Film : ImageIcon;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        {kind === 'video' && (
          <button
            type="button"
            onClick={() => setLinkMode((v) => !v)}
            className="flex items-center gap-1 text-xs text-amber-700 hover:underline"
          >
            <Link2 className="h-3.5 w-3.5" />
            {linkMode ? 'آپلود فایل' : 'لینک آپارات / یوتیوب'}
          </button>
        )}
      </div>

      {value ? (
        <div className={`group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-900 ${compact ? 'aspect-video max-w-xs' : 'aspect-video'}`}>
          {kind === 'image' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : embed ? (
            <iframe src={embed} className="h-full w-full" allowFullScreen title="preview" />
          ) : isVideoUrl(value) || value.startsWith('/api/academy/media/') ? (
            <video src={value} controls preload="metadata" className="h-full w-full object-contain" />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center text-xs text-gray-300" dir="ltr">
              {value}
            </div>
          )}
          <div className="absolute left-2 top-2 flex gap-2 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg bg-white/90 px-3 py-1.5 text-xs font-medium text-gray-800 shadow hover:bg-white"
            >
              تعویض
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="rounded-lg bg-red-600 p-1.5 text-white shadow hover:bg-red-700"
              aria-label="حذف"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : linkMode ? (
        <input
          type="url"
          dir="ltr"
          placeholder="https://www.aparat.com/v/..."
          onBlur={(e) => e.target.value && onChange(e.target.value.trim())}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const v = (e.target as HTMLInputElement).value.trim();
              if (v) onChange(v);
            }
          }}
          className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          disabled={progress !== null}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-500 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700 ${
            compact ? 'py-5' : 'aspect-video'
          }`}
        >
          {progress !== null ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
              <span className="text-sm">در حال آپلود... {progress}٪</span>
              <div className="w-1/2">
                <ProgressBar value={progress} />
              </div>
            </>
          ) : (
            <>
              <span className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm">برای آپلود کلیک کنید یا فایل را اینجا رها کنید</span>
              {hint && <span className="text-xs text-gray-400">{hint}</span>}
            </>
          )}
        </button>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={kind === 'image' ? 'image/*' : 'video/*'}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
