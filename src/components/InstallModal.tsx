import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  QrCode,
  Smartphone,
  X,
} from 'lucide-react';
import { ThemeWallpaper } from '../types/theme';

export interface GeneratedProfilePayload {
  id?: string;
  filename: string;
  downloadUrl?: string;
  xml: string;
  includedCount: number;
  sizeBytes: number;
}

interface InstallModalProps {
  open: boolean;
  onClose: () => void;
  themeName: string;
  isGenerating: boolean;
  progress: { current: number; total: number } | null;
  error: string | null;
  payload: GeneratedProfilePayload | null;
  onDirectXmlDownload: () => void;
  activeHomeWallpaper?: ThemeWallpaper;
  onDownloadWallpaper?: (wp: ThemeWallpaper) => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const InstallModal: React.FC<InstallModalProps> = ({
  open,
  onClose,
  themeName,
  isGenerating,
  progress,
  error,
  payload,
  onDirectXmlDownload,
  activeHomeWallpaper,
  onDownloadWallpaper,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fullProfileUrl = payload?.downloadUrl
    ? payload.downloadUrl.startsWith('http')
      ? payload.downloadUrl
      : `${window.location.origin}${payload.downloadUrl}`
    : null;

  useEffect(() => {
    let cancelled = false;
    if (!open || !fullProfileUrl) {
      setQrDataUrl(null);
      return;
    }

    QRCode.toDataURL(fullProfileUrl, {
      width: 220,
      margin: 2,
      color: {
        dark: '#111113',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR generation failed:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [open, fullProfileUrl]);

  if (!open) return null;

  const handleCopyUrl = async () => {
    if (!fullProfileUrl) return;
    try {
      await navigator.clipboard.writeText(fullProfileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-[#E6E6EA] shadow-xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="sm:hidden w-10 h-1.5 bg-[#D4D4D8] rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-[#EFEFF2]">
          <div>
            <h3 className="font-display text-lg font-bold text-[#111113]">
              Cài đặt chủ đề lên iPhone
            </h3>
            <p className="text-xs text-[#64646E] mt-0.5 truncate max-w-sm">
              {themeName}
              {payload
                ? ` · ${payload.includedCount} biểu tượng · ${formatSize(payload.sizeBytes)}`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ"
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#64646E] hover:bg-[#F2F2F5] hover:text-[#111113] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {isGenerating ? (
            <div className="py-10 flex flex-col items-center justify-center text-center gap-3">
              <Loader2 className="w-8 h-8 text-[#0A66FF] animate-spin" />
              <p className="text-sm font-semibold text-[#111113]">
                Đang đóng gói hồ sơ cấu hình iOS...
              </p>
              <p className="text-xs text-[#64646E] tabular-nums">
                {progress && progress.total > 0
                  ? `Đang xử lý biểu tượng chuẩn Retina ${progress.current}/${progress.total}`
                  : 'Đang chuẩn hóa hình ảnh và tạo tệp .mobileconfig'}
              </p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              {error}
            </div>
          ) : payload ? (
            <>
              {/* Dual Install Methods: Direct Safari vs QR Scan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
                {/* Method 1: Directly on iPhone */}
                <div className="rounded-xl border border-[#E6E6EA] p-4 flex flex-col justify-between gap-4 bg-[#FAFAFB]">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#111113]">
                      <Smartphone className="w-4 h-4 text-[#0A66FF]" />
                      <span>Đang mở trên iPhone</span>
                    </div>
                    <p className="text-xs text-[#64646E] leading-relaxed">
                      Mở bằng trình duyệt <strong>Safari</strong> trên iPhone rồi bấm nút dưới đây để nhận hộp thoại cài đặt hồ sơ iOS.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {fullProfileUrl ? (
                      <a
                        href={fullProfileUrl}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0A66FF] hover:bg-[#0055E0] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                      >
                        <Download className="w-4 h-4 shrink-0" />
                        <span>Cài hồ sơ ngay trên Safari</span>
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={onDirectXmlDownload}
                      className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#E2E2E7] bg-white hover:bg-[#F7F7F8] text-[#111113] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>Tải tệp .mobileconfig</span>
                    </button>
                  </div>
                </div>

                {/* Method 2: Scan QR from Desktop */}
                <div className="rounded-xl border border-[#E6E6EA] p-4 flex flex-col items-center justify-between gap-3 bg-white text-center">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#111113]">
                    <QrCode className="w-4 h-4 text-[#0A66FF]" />
                    <span>Quét QR bằng iPhone</span>
                  </div>

                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Mã QR cài hồ sơ chủ đề iPhone"
                      className="w-40 h-40 rounded-lg border border-[#EFEFF2]"
                    />
                  ) : (
                    <div className="w-40 h-40 rounded-lg bg-[#F4F4F6] flex items-center justify-center text-xs text-[#64646E]">
                      Đang tạo mã QR...
                    </div>
                  )}

                  {fullProfileUrl && (
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="text-xs font-medium text-[#0A66FF] hover:text-[#0055E0] inline-flex items-center gap-1.5 cursor-pointer py-1"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đã sao chép liên kết</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép link cài cho Safari</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Wallpaper reminder if available */}
              {activeHomeWallpaper && onDownloadWallpaper && (
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F7F7F8] border border-[#E6E6EA]">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={activeHomeWallpaper.imageUrl}
                      alt={activeHomeWallpaper.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-14 rounded-lg object-cover border border-[#E2E2E7] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#111113] truncate">
                        Đừng quên lưu hình nền đi kèm
                      </p>
                      <p className="text-[11px] text-[#64646E] truncate">
                        {activeHomeWallpaper.name}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDownloadWallpaper(activeHomeWallpaper)}
                    className="h-9 px-3 rounded-lg bg-white border border-[#E2E2E7] hover:bg-[#EFEFF2] text-xs font-medium text-[#111113] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Tải hình nền
                  </button>
                </div>
              )}

              {/* Concise 3-step instructions */}
              <div className="pt-4 border-t border-[#EFEFF2] space-y-2.5">
                <p className="text-xs font-semibold text-[#111113]">
                  3 bước hoàn tất trên iPhone:
                </p>
                <ol className="space-y-2 text-xs text-[#4A4A52] leading-relaxed">
                  <li>
                    <strong className="text-[#111113]">01.</strong> Bấm <strong>Cho phép</strong> khi Safari thông báo trang web đang tải về hồ sơ cấu hình.
                  </li>
                  <li>
                    <strong className="text-[#111113]">02.</strong> Mở ứng dụng <strong>Cài đặt</strong> trên iPhone → chọn <strong>Đã tải về hồ sơ</strong> (ngay dưới tên Apple ID) → bấm <strong>Cài đặt</strong> và nhập mật mã máy.
                  </li>
                  <li>
                    <strong className="text-[#111113]">03.</strong> Toàn bộ biểu tượng mới sẽ xuất hiện trên màn hình chính. Khi muốn đổi theme khác, chỉ cần vào <strong>Cài đặt chung → Quản lý VPN &amp; Thiết bị</strong> để gỡ hồ sơ cũ và cài hồ sơ mới.
                  </li>
                </ol>
                <p className="text-[11px] text-[#8E8E98] pt-1">
                  Liên kết tải nhanh trên máy chủ tự động hết hạn sau 30 phút để đảm bảo quyền riêng tư.
                </p>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
