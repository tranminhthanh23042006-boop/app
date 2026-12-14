import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Archive,
  Check,
  ChevronRight,
  Copy,
  FileCode2,
  Folder,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Loader2,
  LogOut,
  QrCode,
  RefreshCw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { DriveBreadcrumb, ThemePackage, ThemeSourceType } from '../types/theme';
import { GoogleSignInButton } from './GoogleSignInButton';

interface ThemeLibraryViewProps {
  user: User | null;
  needsAuth: boolean;
  isLoggingIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  driveUrlInput: string;
  onDriveUrlInputChange: (val: string) => void;
  onLoadDriveUrl: () => void;
  onRefreshDrive: () => void;
  breadcrumbs: DriveBreadcrumb[];
  onNavigateBreadcrumb: (folderId: string) => void;
  isScanningDrive: boolean;
  driveError: string | null;
  themes: ThemePackage[];
  activeThemeId: string | null;
  onSelectTheme: (theme: ThemePackage) => void;
  onOpenFolderAsDirectory: (theme: ThemePackage) => void;
  onImportLocalFiles: (files: FileList) => void;
  loadingProgress: { current: number; total: number } | null;
}

function formatDateVi(iso?: string): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function sourceTypeLabel(type: ThemeSourceType): string {
  switch (type) {
    case 'drive-folder':
      return 'Thư mục Drive';
    case 'drive-zip':
      return 'Gói ZIP';
    case 'drive-mobileconfig':
      return 'Hồ sơ iOS';
    case 'drive-loose':
      return 'Ảnh trong thư mục';
    case 'local':
      return 'Tải từ máy';
  }
}

export const ThemeLibraryView: React.FC<ThemeLibraryViewProps> = ({
  user,
  needsAuth,
  isLoggingIn,
  onLogin,
  onLogout,
  driveUrlInput,
  onDriveUrlInputChange,
  onLoadDriveUrl,
  onRefreshDrive,
  breadcrumbs,
  onNavigateBreadcrumb,
  isScanningDrive,
  driveError,
  themes,
  activeThemeId,
  onSelectTheme,
  onOpenFolderAsDirectory,
  onImportLocalFiles,
  loadingProgress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'folder' | 'zip' | 'mobileconfig'>('all');
  const [showAppQr, setShowAppQr] = useState(false);
  const [appQrUrl, setAppQrUrl] = useState<string | null>(null);
  const [copiedAppLink, setCopiedAppLink] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!showAppQr) return;
    let cancelled = false;
    QRCode.toDataURL(window.location.origin, {
      width: 240,
      margin: 2,
      color: { dark: '#111113', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setAppQrUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [showAppQr]);

  const filteredThemes = useMemo(() => {
    return themes.filter((theme) => {
      if (filterType === 'folder' && theme.sourceType !== 'drive-folder' && theme.sourceType !== 'drive-loose') {
        return false;
      }
      if (filterType === 'zip' && theme.sourceType !== 'drive-zip') {
        return false;
      }
      if (filterType === 'mobileconfig' && theme.sourceType !== 'drive-mobileconfig') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return theme.name.toLowerCase().includes(q);
      }
      return true;
    });
  }, [themes, filterType, searchQuery]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onImportLocalFiles(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Hidden local file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".zip,.mobileconfig,image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Drive Connection & Folder Selector */}
      <section className="bg-white border border-[#E6E6EA] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#111113]">
              Kho chủ đề iPhone của bạn
            </h1>
            <p className="text-sm text-[#64646E] max-w-2xl leading-relaxed">
              Kết nối trực tiếp thư mục Google Drive chứa các chủ đề bạn đã tổng hợp, tự động nhận diện biểu tượng ứng dụng và đóng gói hồ sơ cài đặt cho iPhone.
            </p>
          </div>

          {user && !needsAuth && (
            <div className="flex items-center gap-3 shrink-0 self-start">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-medium text-[#111113] truncate max-w-[160px]">
                  {user.displayName || 'Tài khoản Google'}
                </p>
                <p className="text-[11px] text-[#64646E] truncate max-w-[160px]">
                  {user.email}
                </p>
              </div>
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Google account'}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full border border-[#E6E6EA] object-cover"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#ECECEF] flex items-center justify-center text-xs font-semibold text-[#111113]">
                  {(user.email || 'G')[0].toUpperCase()}
                </div>
              )}
              <button
                type="button"
                onClick={onLogout}
                title="Đăng xuất Google"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#E6E6EA] text-[#64646E] hover:text-[#111113] hover:bg-[#F7F7F8] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Google Drive Link Input Bar */}
        <div className="mt-5 pt-5 border-t border-[#EFEFF2]">
          <label
            htmlFor="drive-folder-url"
            className="block text-xs font-medium text-[#4A4A52] mb-2"
          >
            Liên kết thư mục Google Drive
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-[#8E8E98] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="drive-folder-url"
                type="text"
                value={driveUrlInput}
                onChange={(e) => onDriveUrlInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !needsAuth) {
                    onLoadDriveUrl();
                  }
                }}
                placeholder="https://drive.google.com/drive/folders/..."
                className="w-full h-11 pl-10 pr-3.5 text-sm bg-[#F7F7F8] border border-[#E2E2E7] rounded-xl text-[#111113] placeholder:text-[#9898A3] focus:outline-none focus:bg-white focus:border-[#0A66FF] transition-colors font-mono text-[13px]"
              />
            </div>

            {needsAuth ? (
              <GoogleSignInButton
                onClick={onLogin}
                loading={isLoggingIn}
                label="Kết nối Google Drive"
              />
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onLoadDriveUrl}
                  disabled={isScanningDrive}
                  className="h-11 px-4 rounded-xl bg-[#111113] hover:bg-[#27272B] disabled:opacity-50 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isScanningDrive ? 'Đang tải...' : 'Mở thư mục'}
                </button>
                <button
                  type="button"
                  onClick={onRefreshDrive}
                  disabled={isScanningDrive}
                  title="Tải lại danh sách từ Drive"
                  className="h-11 w-11 flex items-center justify-center rounded-xl border border-[#E2E2E7] bg-white hover:bg-[#F7F7F8] text-[#4A4A52] transition-colors shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isScanningDrive ? 'animate-spin' : ''}`} />
                </button>
              </div>
            )}
          </div>

          {/* Secondary Local Import & QR Open on iPhone Actions */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64646E]">
            <span>
              Hỗ trợ thư mục con, tệp nén <span className="font-mono">.zip</span>, hồ sơ{' '}
              <span className="font-mono">.mobileconfig</span> và bộ ảnh PNG/JPG.
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowAppQr(true)}
                className="inline-flex items-center gap-1.5 text-[#111113] hover:text-[#0A66FF] font-medium whitespace-nowrap cursor-pointer py-1"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Mã QR mở trên iPhone</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-[#0A66FF] hover:text-[#0055E0] font-medium whitespace-nowrap cursor-pointer py-1"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Nhập nhanh tệp từ máy</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* QR Code Modal to open ThemeDock directly on iPhone Safari */}
      {showAppQr && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowAppQr(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E6E6EA] shadow-xl p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#111113]">
                Mở ThemeDock trên iPhone
              </h3>
              <button
                type="button"
                onClick={() => setShowAppQr(false)}
                aria-label="Đóng mã QR"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#64646E] hover:bg-[#F2F2F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#64646E] leading-relaxed text-left">
              Quét mã QR bằng Camera iPhone và mở bằng <strong>Safari</strong> để chọn theme và cài trực tiếp lên máy.
            </p>
            <div className="flex justify-center py-2">
              {appQrUrl ? (
                <img
                  src={appQrUrl}
                  alt="Mã QR mở ứng dụng ThemeDock trên iPhone"
                  className="w-52 h-52 rounded-xl border border-[#EFEFF2]"
                />
              ) : (
                <div className="w-52 h-52 rounded-xl bg-[#F4F4F6] flex items-center justify-center text-xs text-[#64646E]">
                  Đang tạo mã QR...
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.origin);
                  setCopiedAppLink(true);
                  setTimeout(() => setCopiedAppLink(false), 2000);
                } catch {
                  // ignore
                }
              }}
              className="w-full h-10 px-4 rounded-xl border border-[#E2E2E7] hover:bg-[#F7F7F8] text-xs font-medium text-[#111113] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedAppLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Đã sao chép đường link</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép đường link ứng dụng</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Error State */}
      {driveError && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3.5 text-sm text-[#991B1B] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <span>{driveError}</span>
          {needsAuth && (
            <button
              type="button"
              onClick={onLogin}
              className="text-xs font-semibold text-[#991B1B] underline underline-offset-2 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              Đăng nhập lại
            </button>
          )}
        </div>
      )}

      {/* Drive Breadcrumbs + Filter Bar */}
      {(!needsAuth || themes.length > 0) && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Breadcrumb Trail */}
            <div className="flex items-center gap-1 text-sm text-[#64646E] overflow-x-auto pb-1 md:pb-0">
              {breadcrumbs.length > 0 ? (
                breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={crumb.id}>
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#A1A1AA]" />}
                    <button
                      type="button"
                      onClick={() => onNavigateBreadcrumb(crumb.id)}
                      className={`whitespace-nowrap transition-colors cursor-pointer ${
                        idx === breadcrumbs.length - 1
                          ? 'font-semibold text-[#111113]'
                          : 'hover:text-[#111113]'
                      }`}
                    >
                      {crumb.name}
                    </button>
                  </React.Fragment>
                ))
              ) : (
                <span className="font-semibold text-[#111113]">Danh sách chủ đề</span>
              )}
              <span className="text-xs text-[#8E8E98] ml-2 tabular-nums whitespace-nowrap">
                ({filteredThemes.length})
              </span>
            </div>

            {/* Search & Interactive Segmented Filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8E8E98] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên chủ đề..."
                  className="w-full sm:w-48 h-9 pl-9 pr-3 text-xs bg-white border border-[#E6E6EA] rounded-lg text-[#111113] placeholder:text-[#9898A3] focus:outline-none focus:border-[#0A66FF]"
                />
              </div>

              <div className="inline-flex items-center p-0.5 bg-[#ECECEF] rounded-lg self-start sm:self-auto">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'folder', label: 'Thư mục' },
                    { id: 'zip', label: 'ZIP' },
                    { id: 'mobileconfig', label: 'Hồ sơ' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterType(tab.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filterType === tab.id
                        ? 'bg-white text-[#111113] shadow-xs'
                        : 'text-[#64646E] hover:text-[#111113]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Loading Skeleton */}
          {isScanningDrive ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-[#E6E6EA] rounded-2xl p-4 animate-pulse"
                >
                  <div className="h-36 rounded-xl bg-[#EFEFF2] mb-3.5" />
                  <div className="h-4 w-2/3 bg-[#EFEFF2] rounded mb-2" />
                  <div className="h-3 w-1/2 bg-[#F4F4F6] rounded" />
                </div>
              ))}
            </div>
          ) : filteredThemes.length === 0 ? (
            <div className="bg-white border border-[#E6E6EA] rounded-2xl p-10 text-center">
              <FolderOpen className="w-9 h-9 text-[#A1A1AA] mx-auto mb-3 stroke-[1.6]" />
              <p className="text-sm font-semibold text-[#111113]">
                {needsAuth
                  ? 'Đăng nhập Google để tải kho chủ đề của bạn'
                  : 'Không tìm thấy chủ đề phù hợp trong thư mục này'}
              </p>
              <p className="text-xs text-[#64646E] mt-1.5 max-w-md mx-auto leading-relaxed">
                {needsAuth
                  ? 'Sau khi đăng nhập, ứng dụng sẽ tự động mở liên kết Google Drive bạn đã cung cấp và hiển thị toàn bộ các bộ theme.'
                  : 'Thử đổi bộ lọc tìm kiếm, kiểm tra lại đường dẫn thư mục Drive, hoặc nhập trực tiếp tệp .zip / .mobileconfig từ máy.'}
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                {needsAuth ? (
                  <GoogleSignInButton onClick={onLogin} loading={isLoggingIn} />
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-10 px-4 rounded-xl bg-[#111113] text-white text-xs font-medium hover:bg-[#27272B] transition-colors cursor-pointer"
                  >
                    Tải tệp chủ đề từ máy
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredThemes.map((theme) => {
                const isActive = theme.id === activeThemeId;
                const isLoadingThis = Boolean(theme.loading);
                const metaParts = [
                  sourceTypeLabel(theme.sourceType),
                  theme.loaded
                    ? `${theme.icons.length} biểu tượng`
                    : theme.fileCountHint
                      ? `${theme.fileCountHint} tệp`
                      : formatBytes(theme.sizeBytes),
                  theme.loaded && theme.wallpapers.length > 0
                    ? `${theme.wallpapers.length} hình nền`
                    : formatDateVi(theme.modifiedTime),
                ].filter(Boolean);

                return (
                  <div
                    key={theme.id}
                    className={`group bg-white rounded-2xl border transition-all overflow-hidden flex flex-col ${
                      isActive
                        ? 'border-[#0A66FF] ring-2 ring-[#0A66FF]/15'
                        : 'border-[#E6E6EA] hover:border-[#C8C8D0]'
                    }`}
                  >
                    {/* Visual Thumbnail Area */}
                    <button
                      type="button"
                      onClick={() => onSelectTheme(theme)}
                      className="relative h-40 w-full bg-[#F2F2F5] overflow-hidden text-left focus:outline-none cursor-pointer"
                    >
                      {theme.previewImageUrl ? (
                        <img
                          src={theme.previewImageUrl}
                          alt={theme.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      ) : theme.icons.length > 0 ? (
                        <div className="w-full h-full p-4 grid grid-cols-4 gap-2.5 place-items-center bg-[#EFEFF3]">
                          {theme.icons.slice(0, 8).map((ic) => (
                            <img
                              key={ic.id}
                              src={ic.imageUrl}
                              alt={ic.label}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-[10px] object-cover shadow-xs"
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#8E8E98] gap-2 bg-gradient-to-br from-[#F4F4F6] to-[#EAEAEF]">
                          {theme.sourceType === 'drive-folder' && (
                            <Folder className="w-8 h-8 stroke-[1.5]" />
                          )}
                          {theme.sourceType === 'drive-zip' && (
                            <Archive className="w-8 h-8 stroke-[1.5]" />
                          )}
                          {theme.sourceType === 'drive-mobileconfig' && (
                            <FileCode2 className="w-8 h-8 stroke-[1.5]" />
                          )}
                          {(theme.sourceType === 'drive-loose' || theme.sourceType === 'local') && (
                            <ImageIcon className="w-8 h-8 stroke-[1.5]" />
                          )}
                          <span className="text-xs font-medium text-[#64646E]">
                            Bấm để tải & xem trước
                          </span>
                        </div>
                      )}

                      {isLoadingThis && (
                        <div className="absolute inset-0 bg-white/80 backdrop-blur-xs flex flex-col items-center justify-center gap-2 px-4">
                          <Loader2 className="w-5 h-5 text-[#0A66FF] animate-spin" />
                          <span className="text-xs font-medium text-[#111113] tabular-nums">
                            {loadingProgress && loadingProgress.total > 0
                              ? `Đang tải ảnh ${loadingProgress.current}/${loadingProgress.total}`
                              : 'Đang giải nén chủ đề...'}
                          </span>
                        </div>
                      )}
                    </button>

                    {/* Card Details */}
                    <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-semibold text-[#111113] line-clamp-1">
                            {theme.name}
                          </h3>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0A66FF] shrink-0">
                              <Check className="w-3.5 h-3.5" />
                              Đang chọn
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#64646E] mt-1 tabular-nums truncate">
                          {metaParts.join(' · ')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F2F2F5]">
                        <button
                          type="button"
                          onClick={() => onSelectTheme(theme)}
                          disabled={isLoadingThis}
                          className={`text-xs font-semibold transition-colors whitespace-nowrap py-1 cursor-pointer ${
                            isActive
                              ? 'text-[#0A66FF]'
                              : 'text-[#111113] hover:text-[#0A66FF]'
                          }`}
                        >
                          {theme.loaded ? 'Xem trên iPhone' : 'Tải & áp dụng'}
                        </button>

                        {theme.sourceType === 'drive-folder' && (
                          <button
                            type="button"
                            onClick={() => onOpenFolderAsDirectory(theme)}
                            className="text-xs text-[#64646E] hover:text-[#111113] inline-flex items-center gap-0.5 whitespace-nowrap py-1 cursor-pointer"
                            title="Mở thư mục con bên trong nếu thư mục này chứa nhiều bộ theme"
                          >
                            <span>Mở thư mục con</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
