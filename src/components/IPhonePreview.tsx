import React, { useMemo, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Flashlight,
  Lock,
  Smartphone,
  Wifi,
} from 'lucide-react';
import { ThemeIcon, ThemeWallpaper } from '../types/theme';

interface IPhonePreviewProps {
  themeName: string;
  icons: ThemeIcon[];
  homeWallpaper?: ThemeWallpaper;
  lockWallpaper?: ThemeWallpaper;
  selectedIconId?: string | null;
  onSelectIcon?: (iconId: string) => void;
  onInstallClick: () => void;
  isGenerating?: boolean;
}

const ICONS_PER_PAGE = 16;

export const IPhonePreview: React.FC<IPhonePreviewProps> = ({
  themeName,
  icons,
  homeWallpaper,
  lockWallpaper,
  selectedIconId,
  onSelectIcon,
  onInstallClick,
  isGenerating = false,
}) => {
  const [screenMode, setScreenMode] = useState<'home' | 'lock'>('home');
  const [pageIndex, setPageIndex] = useState(0);

  const activeIcons = useMemo(() => icons.filter((i) => i.included), [icons]);
  const matchedCount = useMemo(
    () => activeIcons.filter((i) => Boolean(i.bundleId.trim())).length,
    [activeIcons]
  );

  // First 4 icons go into dock (or system dock apps if available), remaining fill the 4x4 grid pages
  const { dockIcons, gridIcons } = useMemo(() => {
    const dockPreferred = [
      'com.apple.mobilephone',
      'com.apple.mobilesafari',
      'com.apple.MobileSMS',
      'com.apple.Music',
      'vn.com.vng.zingalo',
      'com.apple.camera',
    ];
    const dock: ThemeIcon[] = [];
    const rest: ThemeIcon[] = [];

    for (const icon of activeIcons) {
      if (dock.length < 4 && dockPreferred.includes(icon.bundleId)) {
        dock.push(icon);
      } else {
        rest.push(icon);
      }
    }
    while (dock.length < 4 && rest.length > 0) {
      const next = rest.shift();
      if (next) dock.push(next);
    }
    return { dockIcons: dock, gridIcons: rest };
  }, [activeIcons]);

  const totalPages = Math.max(1, Math.ceil(gridIcons.length / ICONS_PER_PAGE));
  const safePage = Math.min(pageIndex, totalPages - 1);
  const pageIcons = gridIcons.slice(
    safePage * ICONS_PER_PAGE,
    (safePage + 1) * ICONS_PER_PAGE
  );

  const activeWallpaper = screenMode === 'lock' ? lockWallpaper || homeWallpaper : homeWallpaper || lockWallpaper;

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date());
    } catch {
      return 'Chủ Nhật, 13 tháng 12';
    }
  }, []);

  return (
    <div className="flex flex-col items-center">
      {/* Screen Mode Switcher */}
      <div className="w-full max-w-[300px] flex items-center justify-between mb-4">
        <div className="inline-flex items-center p-1 bg-[#ECECEF] rounded-lg">
          <button
            type="button"
            onClick={() => setScreenMode('home')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screenMode === 'home'
                ? 'bg-white text-[#111113] shadow-xs'
                : 'text-[#64646E] hover:text-[#111113]'
            }`}
          >
            Màn hình chính
          </button>
          <button
            type="button"
            onClick={() => setScreenMode('lock')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              screenMode === 'lock'
                ? 'bg-white text-[#111113] shadow-xs'
                : 'text-[#64646E] hover:text-[#111113]'
            }`}
          >
            Màn hình khóa
          </button>
        </div>

        {screenMode === 'home' && totalPages > 1 && (
          <div className="flex items-center gap-1 text-xs text-[#64646E] tabular-nums">
            <button
              type="button"
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              aria-label="Trang trước"
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#ECECEF] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              {safePage + 1}/{totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
              aria-label="Trang tiếp"
              className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[#ECECEF] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Realistic iPhone 16 Pro Device Mockup */}
      <div className="relative w-[294px] h-[602px] rounded-[48px] bg-[#1A1A1E] p-[10px] shadow-[0_24px_48px_-12px_rgba(17,17,19,0.22)] ring-1 ring-black/15 select-none">
        {/* Side Hardware Buttons */}
        <div className="absolute -left-[2.5px] top-[118px] w-[2.5px] h-7 bg-[#2E2E35] rounded-l-sm" />
        <div className="absolute -left-[2.5px] top-[162px] w-[2.5px] h-11 bg-[#2E2E35] rounded-l-sm" />
        <div className="absolute -left-[2.5px] top-[216px] w-[2.5px] h-11 bg-[#2E2E35] rounded-l-sm" />
        <div className="absolute -right-[2.5px] top-[178px] w-[2.5px] h-16 bg-[#2E2E35] rounded-r-sm" />

        {/* Screen Container */}
        <div className="relative w-full h-full rounded-[38px] overflow-hidden bg-[#181C24]">
          {/* Wallpaper Layer */}
          {activeWallpaper ? (
            <img
              src={activeWallpaper.imageUrl}
              alt={activeWallpaper.name}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-200"
            />
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 20% 15%, #3B5373 0%, #1E293B 48%, #0F172A 100%)',
              }}
            />
          )}

          {/* Subtle legibility gradient scrim */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35 pointer-events-none" />

          {/* Status Bar + Dynamic Island */}
          <div className="relative z-20 flex items-center justify-between px-6 pt-3 pb-1 text-white text-[11px] font-semibold tracking-tight tabular-nums">
            <span>9:41</span>
            <div className="w-[82px] h-[24px] bg-black rounded-full flex items-center justify-end pr-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#151822] ring-1 ring-white/10" />
            </div>
            <div className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 stroke-[2.2]" />
              <div className="w-[20px] h-[10px] rounded-[3px] border border-white/80 p-[1.5px] flex items-center">
                <div className="w-full h-full bg-white rounded-[1px]" />
              </div>
            </div>
          </div>

          {screenMode === 'lock' ? (
            /* Lock Screen Mode */
            <div className="relative z-10 flex flex-col justify-between h-[calc(100%-40px)] px-6 pt-8 pb-6 text-white">
              <div className="flex flex-col items-center text-center">
                <Lock className="w-3.5 h-3.5 mb-2 opacity-85" />
                <p className="text-[13px] font-medium capitalize drop-shadow-sm opacity-95">
                  {formattedDate}
                </p>
                <p className="font-display text-[68px] leading-[1.02] font-bold tracking-tight drop-shadow-md tabular-nums mt-1">
                  9:41
                </p>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between px-2">
                  <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center border border-white/15">
                    <Flashlight className="w-4 h-4 text-white" />
                  </div>
                  <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center border border-white/15">
                    <Camera className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="w-28 h-1 bg-white/85 rounded-full mx-auto" />
              </div>
            </div>
          ) : (
            /* Home Screen Mode */
            <div className="relative z-10 flex flex-col justify-between h-[calc(100%-40px)] px-4 pt-3 pb-3">
              {/* App Grid (4 columns) */}
              {activeIcons.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center mb-3 border border-white/20">
                    <Smartphone className="w-6 h-6 text-white/90" />
                  </div>
                  <p className="text-white text-xs font-medium">Chưa có biểu tượng</p>
                  <p className="text-white/75 text-[11px] mt-1 leading-relaxed">
                    Chọn một chủ đề từ Google Drive để xem trước trực tiếp trên iPhone
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-x-3 gap-y-3 content-start">
                  {pageIcons.map((icon) => {
                    const isSelected = selectedIconId === icon.id;
                    return (
                      <button
                        key={icon.id}
                        type="button"
                        onClick={() => onSelectIcon?.(icon.id)}
                        className="group flex flex-col items-center focus:outline-none cursor-pointer"
                        title={`Chỉnh sửa ${icon.label}`}
                      >
                        <div
                          className={`w-[50px] h-[50px] rounded-[12px] overflow-hidden shadow-sm transition-transform duration-150 group-hover:scale-105 ${
                            isSelected ? 'ring-2 ring-[#0A66FF] ring-offset-1 ring-offset-black/40' : ''
                          }`}
                        >
                          <img
                            src={icon.imageUrl}
                            alt={icon.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover bg-white/10"
                          />
                        </div>
                        <span className="mt-1 text-[10px] leading-tight text-white font-medium truncate w-[56px] text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">
                          {icon.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Bottom Dock + Home Indicator */}
              <div className="flex flex-col items-center gap-2.5 mt-auto">
                {totalPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPageIndex(idx)}
                        aria-label={`Trang ${idx + 1}`}
                        className={`w-1.5 h-1.5 rounded-full transition-opacity cursor-pointer ${
                          idx === safePage ? 'bg-white' : 'bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                )}

                <div className="w-full h-[70px] rounded-[24px] bg-white/22 backdrop-blur-xl border border-white/20 px-3 flex items-center justify-around">
                  {dockIcons.length > 0 ? (
                    dockIcons.map((icon) => (
                      <button
                        key={icon.id}
                        type="button"
                        onClick={() => onSelectIcon?.(icon.id)}
                        className="group flex items-center justify-center focus:outline-none cursor-pointer"
                        title={icon.label}
                      >
                        <div
                          className={`w-[48px] h-[48px] rounded-[12px] overflow-hidden shadow-sm transition-transform duration-150 group-hover:scale-105 ${
                            selectedIconId === icon.id ? 'ring-2 ring-[#0A66FF]' : ''
                          }`}
                        >
                          <img
                            src={icon.imageUrl}
                            alt={icon.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </button>
                    ))
                  ) : (
                    <span className="text-[11px] text-white/65">Thanh Dock iPhone</span>
                  )}
                </div>

                <div className="w-28 h-1 bg-white/85 rounded-full" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary & Primary Install Action */}
      <div className="w-full max-w-[300px] mt-5">
        <div className="text-center mb-3">
          <p className="text-sm font-semibold text-[#111113] truncate">{themeName || 'Chưa chọn chủ đề'}</p>
          <p className="text-xs text-[#64646E] mt-0.5 tabular-nums">
            {activeIcons.length} biểu tượng · Đã ghép {matchedCount}/{activeIcons.length} ứng dụng
          </p>
        </div>

        <button
          type="button"
          onClick={onInstallClick}
          disabled={activeIcons.length === 0 || isGenerating}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0A66FF] hover:bg-[#0055E0] active:scale-[0.99] disabled:bg-[#D4D4D8] disabled:text-[#71717A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isGenerating ? 'Đang đóng gói hồ sơ...' : 'Cài theme lên iPhone'}</span>
        </button>
      </div>
    </div>
  );
};
