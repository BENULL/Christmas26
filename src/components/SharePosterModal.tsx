import { useEffect } from 'react';
import { Check, Download, Link2, X } from 'lucide-react';

interface SharePosterModalProps {
  open: boolean;
  dessertName: string;
  posterUrl: string | null;
  loading: boolean;
  error: boolean;
  copied: boolean;
  onRetry: () => void;
  onDownload: () => void;
  onCopyLink: () => void;
  onClose: () => void;
}

/**
 * 点击「分享」后弹出的单屏高清海报预览窗：
 * 完整海报与保存/复制操作均在一屏内呈现，无需上下滚动。
 */
export function SharePosterModal({
  open,
  dessertName,
  posterUrl,
  loading,
  error,
  copied,
  onRetry,
  onDownload,
  onCopyLink,
  onClose,
}: SharePosterModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d2b1e]/82 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="分享海报"
      onClick={onClose}
    >
      <div
        className="animate-editorial-in relative flex max-h-[94dvh] w-full max-w-[420px] flex-col items-center border border-gold/55 bg-evergreen-deep p-3.5 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.75)] sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部标题与关闭 */}
        <div className="mb-2.5 flex w-full items-center justify-between">
          <span className="font-serif text-sm font-semibold tracking-[0.06em] text-gold-bright">
            分享我的圣诞甜品
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭分享海报"
            className="flex h-9 w-9 items-center justify-center text-ivory/75 transition-colors hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-gold"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 海报预览区：按视口高度自适应，保证整张图一屏完整可见 */}
        <div className="flex w-full flex-1 items-center justify-center overflow-hidden bg-evergreen-deep/60">
          {loading && !posterUrl && (
            <div className="flex aspect-[2/3] max-h-[64dvh] w-full items-center justify-center border border-gold/25 text-gold-bright">
              <span className="font-serif text-sm tracking-[0.08em]">生成海报中…</span>
            </div>
          )}

          {error && (
            <div className="flex aspect-[2/3] max-h-[64dvh] w-full flex-col items-center justify-center gap-3 border border-gold/25 p-6 text-center text-sm text-ivory">
              <p>海报生成失败</p>
              <button
                type="button"
                onClick={onRetry}
                className="border border-gold px-4 py-2 text-xs font-medium text-gold-bright transition-colors hover:bg-gold hover:text-evergreen"
              >
                重试
              </button>
            </div>
          )}

          {posterUrl && (
            <img
              src={posterUrl}
              alt={`${dessertName}圣诞测试结果海报`}
              data-testid="result-poster-img"
              className="block max-h-[64dvh] w-auto max-w-full object-contain shadow-md"
            />
          )}
        </div>

        <p className="mt-2 text-center text-[11px] text-ivory/70">
          长按保存 · 扫码同测
        </p>

        {/* 操作按钮 */}
        <div className="mt-3 grid w-full grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!posterUrl}
            onClick={onDownload}
            className="flex h-11 items-center justify-center gap-1.5 border border-gold-bright/60 bg-crimson px-3 text-sm font-medium text-ivory transition-colors hover:bg-crimson-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-gold"
          >
            <Download className="h-4 w-4 text-gold-bright" aria-hidden="true" />
            <span>保存海报</span>
          </button>

          <button
            type="button"
            onClick={onCopyLink}
            className="flex h-11 items-center justify-center gap-1.5 border border-gold/45 bg-transparent px-3 text-sm font-medium text-ivory/95 transition-colors hover:border-gold-bright hover:bg-evergreen-soft focus-visible:outline-2 focus-visible:outline-gold"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-gold-bright" aria-hidden="true" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Link2 className="h-4 w-4 text-gold-bright" aria-hidden="true" />
                <span>复制链接</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
