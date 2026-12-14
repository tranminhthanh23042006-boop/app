import React, { useRef } from 'react';
import { Check, Download, Image as ImageIcon, Plus } from 'lucide-react';
import { ThemeWallpaper } from '../types/theme';

interface WallpaperStudioViewProps {
  themeName: string;
  wallpapers: ThemeWallpaper[];
  activeHomeWallpaperId: string | null;
  activeLockWallpaperId: string | null;
  onSetHomeWallpaper: (id: string) => void;
  onSetLockWallpaper: (id: string) => void;
  onDownloadWallpaper: (wallpaper: ThemeWallpaper) => void;
  onAddLocalWallpapers: (files: FileList) => void;
}

export const WallpaperStudioView: React.FC<WallpaperStudioViewProps> = ({
  themeName,
  wallpapers,
  activeHomeWallpaperId,
  activeLockWallpaperId,
  onSetHomeWallpaper,
  onSetLockWallpaper,
  onDownloadWallpaper,
  onAddLocalWallpapers,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <section className="bg-white border border-[#E6E6EA] rounded-2xl p-5 sm:p-6 space-y-5">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddLocalWallpapers(e.target.files);
            e.target.value = '';
          }
        }}
        className="hidden"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#111113]">
            Hình nền Màn hình khóa &amp; Màn hình chính
          </h2>
          <p className="text-xs text-[#64646E] mt-1 leading-relaxed">
            Chủ đề: {themeName || 'Chưa chọn'} · Chọn hình nền để xem trực tiếp trên khung iPhone và tải bản gốc để lưu vào Ảnh trên iPhone.
          </p>
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="h-9 px-3.5 rounded-lg bg-[#111113] text-white text-xs font-medium hover:bg-[#27272B] inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm hình nền</span>
        </button>
      </div>

      {wallpapers.length === 0 ? (
        <div className="py-12 text-center border-t border-[#EFEFF2]">
          <ImageIcon className="w-8 h-8 text-[#A1A1AA] mx-auto mb-3 stroke-[1.5]" />
          <p className="text-sm font-semibold text-[#111113]">
            Chủ đề này chưa có hình nền riêng
          </p>
          <p className="text-xs text-[#64646E] mt-1 max-w-md mx-auto leading-relaxed">
            Nếu hình nền nằm trong thư mục Google Drive của bạn, hãy đảm bảo tên tệp chứa từ khóa như{' '}
            <span className="font-mono">wallpaper</span>, <span className="font-mono">lock</span>,{' '}
            <span className="font-mono">home</span> hoặc tải thêm từ máy tại đây.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2 border-t border-[#EFEFF2]">
          {wallpapers.map((wp) => {
            const isHome = wp.id === activeHomeWallpaperId;
            const isLock = wp.id === activeLockWallpaperId;
            const dimensions =
              wp.width && wp.height ? `${wp.width}×${wp.height}px` : 'Độ phân giải gốc';

            return (
              <div
                key={wp.id}
                className="rounded-xl border border-[#E6E6EA] overflow-hidden flex flex-col bg-[#FAFAFB]"
              >
                <div className="relative aspect-[9/16] bg-[#181C24] overflow-hidden">
                  <img
                    src={wp.imageUrl}
                    alt={wp.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-3">
                    <div className="min-w-0 text-white">
                      <p className="text-xs font-semibold truncate">{wp.name}</p>
                      <p className="text-[11px] text-white/75 tabular-nums">{dimensions}</p>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-white flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSetHomeWallpaper(wp.id)}
                      className={`h-8 px-2 rounded-lg text-[11px] font-medium transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                        isHome
                          ? 'bg-[#0A66FF] text-white'
                          : 'bg-[#F2F2F5] text-[#111113] hover:bg-[#E6E6EA]'
                      }`}
                    >
                      {isHome && <Check className="w-3 h-3" />}
                      <span>Màn chính</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetLockWallpaper(wp.id)}
                      className={`h-8 px-2 rounded-lg text-[11px] font-medium transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                        isLock
                          ? 'bg-[#0A66FF] text-white'
                          : 'bg-[#F2F2F5] text-[#111113] hover:bg-[#E6E6EA]'
                      }`}
                    >
                      {isLock && <Check className="w-3 h-3" />}
                      <span>Màn khóa</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDownloadWallpaper(wp)}
                    className="h-9 w-full rounded-lg border border-[#E2E2E7] hover:bg-[#F7F7F8] text-xs font-medium text-[#111113] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Lưu hình nền gốc</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
