import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ProfileSettings, ThemeIcon } from '../types/theme';
import { IOS_APP_CATALOG } from '../data/iosApps';

interface IconMapperViewProps {
  themeName: string;
  icons: ThemeIcon[];
  selectedIconId: string | null;
  onSelectIcon: (id: string | null) => void;
  onUpdateIcon: (id: string, patch: Partial<ThemeIcon>) => void;
  onRemoveIcon: (id: string) => void;
  onToggleAll: (included: boolean) => void;
  onAddLocalIcons: (files: FileList) => void;
  profileSettings: ProfileSettings;
  onUpdateProfileSettings: (patch: Partial<ProfileSettings>) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  system: 'Ứng dụng mặc định iOS',
  social: 'Mạng xã hội & Nhắn tin',
  media: 'Giải trí & Chỉnh ảnh',
  utility: 'Tiện ích & Google',
  finance: 'Ngân hàng & Mua sắm',
  game: 'Trò chơi',
};

export const IconMapperView: React.FC<IconMapperViewProps> = ({
  themeName,
  icons,
  selectedIconId,
  onSelectIcon,
  onUpdateIcon,
  onRemoveIcon,
  onToggleAll,
  onAddLocalIcons,
  profileSettings,
  onUpdateProfileSettings,
}) => {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'matched' | 'unmatched'>('all');
  const addIconInputRef = useRef<HTMLInputElement>(null);

  const groupedCatalog = useMemo(() => {
    const groups: Record<string, typeof IOS_APP_CATALOG> = {};
    for (const item of IOS_APP_CATALOG) {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    }
    return groups;
  }, []);

  const filteredIcons = useMemo(() => {
    return icons.filter((ic) => {
      if (filterMode === 'matched' && !ic.bundleId.trim()) return false;
      if (filterMode === 'unmatched' && ic.bundleId.trim()) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          ic.label.toLowerCase().includes(q) ||
          ic.originalName.toLowerCase().includes(q) ||
          ic.bundleId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [icons, filterMode, search]);

  const includedCount = useMemo(() => icons.filter((i) => i.included).length, [icons]);
  const matchedCount = useMemo(() => icons.filter((i) => Boolean(i.bundleId.trim())).length, [icons]);

  const handleSelectBundle = (iconId: string, bundleId: string) => {
    const app = IOS_APP_CATALOG.find((a) => a.bundleId === bundleId);
    if (app) {
      onUpdateIcon(iconId, {
        bundleId: app.bundleId,
        customUrl: app.urlScheme,
        label: app.name,
        autoMatched: true,
      });
    } else if (bundleId === '__custom__') {
      onUpdateIcon(iconId, {
        bundleId: '',
        autoMatched: false,
      });
    } else {
      onUpdateIcon(iconId, { bundleId });
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={addIconInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddLocalIcons(e.target.files);
            e.target.value = '';
          }
        }}
        className="hidden"
      />

      {/* Header & Controls */}
      <section className="bg-white border border-[#E6E6EA] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111113]">
              Tùy chỉnh biểu tượng & Ghép ứng dụng iOS
            </h2>
            <p className="text-xs text-[#64646E] mt-1 tabular-nums">
              Chủ đề: {themeName || 'Chưa chọn'} · Đã chọn {includedCount}/{icons.length} biểu tượng · Tự nhận diện {matchedCount} ứng dụng
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleAll(includedCount < icons.length)}
              disabled={icons.length === 0}
              className="h-9 px-3 rounded-lg border border-[#E2E2E7] text-xs font-medium text-[#111113] hover:bg-[#F7F7F8] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              {includedCount < icons.length ? 'Chọn tất cả' : 'Bỏ chọn hết'}
            </button>
            <button
              type="button"
              onClick={() => addIconInputRef.current?.click()}
              className="h-9 px-3 rounded-lg bg-[#111113] text-white text-xs font-medium hover:bg-[#27272B] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm icon</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="mt-4 pt-4 border-t border-[#EFEFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#8E8E98] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm biểu tượng hoặc Bundle ID..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F7F7F8] border border-[#E2E2E7] rounded-lg text-[#111113] placeholder:text-[#9898A3] focus:outline-none focus:bg-white focus:border-[#0A66FF]"
            />
          </div>

          <div className="inline-flex items-center p-0.5 bg-[#ECECEF] rounded-lg self-start sm:self-auto">
            {(
              [
                { id: 'all', label: `Tất cả (${icons.length})` },
                { id: 'matched', label: `Đã ghép (${matchedCount})` },
                { id: 'unmatched', label: `Chưa ghép (${icons.length - matchedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                  filterMode === tab.id
                    ? 'bg-white text-[#111113] shadow-xs'
                    : 'text-[#64646E] hover:text-[#111113]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Icon Rows List */}
        <div className="mt-4 divide-y divide-[#EFEFF2]">
          {filteredIcons.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#64646E]">
              {icons.length === 0
                ? 'Chọn một bộ chủ đề ở tab Thư viện Drive hoặc bấm "Thêm icon" để bắt đầu.'
                : 'Không có biểu tượng nào khớp bộ lọc hiện tại.'}
            </div>
          ) : (
            filteredIcons.map((icon) => {
              const isSelected = selectedIconId === icon.id;
              const isKnownBundle = IOS_APP_CATALOG.some((a) => a.bundleId === icon.bundleId);

              return (
                <div
                  key={icon.id}
                  onClick={() => onSelectIcon(icon.id)}
                  className={`py-3.5 px-2 -mx-2 rounded-xl transition-colors flex flex-col lg:flex-row lg:items-center gap-3 ${
                    isSelected ? 'bg-[#0A66FF]/[0.04]' : 'hover:bg-[#F9F9FB]'
                  }`}
                >
                  {/* Checkbox + Thumbnail + Label Input */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <label
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={icon.included}
                        onChange={(e) => onUpdateIcon(icon.id, { included: e.target.checked })}
                        className="w-4 h-4 rounded accent-[#0A66FF] cursor-pointer"
                      />
                    </label>

                    <img
                      src={icon.imageUrl}
                      alt={icon.label}
                      referrerPolicy="no-referrer"
                      className={`w-11 h-11 rounded-[10px] object-cover border border-[#E6E6EA] shrink-0 ${
                        icon.included ? '' : 'opacity-40 grayscale'
                      }`}
                    />

                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={icon.label}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => onUpdateIcon(icon.id, { label: e.target.value })}
                        placeholder="Tên ứng dụng trên iPhone"
                        className="w-full h-8 px-2.5 text-sm font-medium bg-transparent border border-transparent hover:border-[#E2E2E7] focus:border-[#0A66FF] focus:bg-white rounded-lg text-[#111113] focus:outline-none"
                      />
                      <div className="flex items-center gap-2 px-2.5 text-[11px]">
                        {icon.bundleId.trim() ? (
                          <span className="inline-flex items-center gap-1 text-[#15803D]">
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                            <span>Mở thẳng ứng dụng</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#B45309]">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>Chọn ứng dụng đích</span>
                          </span>
                        )}
                        <span className="text-[#C4C4CC]">·</span>
                        <span className="text-[#8E8E98] truncate">{icon.originalName}</span>
                      </div>
                    </div>
                  </div>

                  {/* Target iOS App Selector + Custom Bundle ID */}
                  <div
                    className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pl-12 lg:pl-0 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <select
                      value={isKnownBundle ? icon.bundleId : '__custom__'}
                      onChange={(e) => handleSelectBundle(icon.id, e.target.value)}
                      className="h-9 px-2.5 text-xs bg-[#F7F7F8] border border-[#E2E2E7] rounded-lg text-[#111113] focus:outline-none focus:bg-white focus:border-[#0A66FF] sm:w-44 cursor-pointer"
                    >
                      <option value="__custom__">Tùy chỉnh Bundle ID...</option>
                      {Object.entries(groupedCatalog).map(([category, items]) => (
                        <optgroup key={category} label={CATEGORY_LABELS[category] || category}>
                          {items.map((app) => (
                            <option key={app.id} value={app.bundleId}>
                              {app.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>

                    {!isKnownBundle && (
                      <input
                        type="text"
                        value={icon.bundleId}
                        onChange={(e) =>
                          onUpdateIcon(icon.id, { bundleId: e.target.value.trim() })
                        }
                        placeholder="vd: com.apple.mobilesafari"
                        className="h-9 px-2.5 text-xs font-mono bg-white border border-[#E2E2E7] rounded-lg text-[#111113] focus:outline-none focus:border-[#0A66FF] sm:w-44"
                      />
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveIcon(icon.id)}
                      title="Xóa biểu tượng này"
                      className="h-9 w-9 flex items-center justify-center rounded-lg text-[#8E8E98] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors shrink-0 cursor-pointer self-end sm:self-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Profile Metadata Configuration */}
      <section className="bg-white border border-[#E6E6EA] rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-base font-bold text-[#111113]">
          Thông tin hồ sơ cấu hình (.mobileconfig)
        </h3>
        <p className="text-xs text-[#64646E] mt-1">
          Thông tin này hiển thị trong Cài đặt &gt; Cài đặt chung &gt; Quản lý VPN &amp; Thiết bị trên iPhone của bạn.
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4A52] mb-1.5">
              Tên hồ sơ chủ đề
            </label>
            <input
              type="text"
              value={profileSettings.displayName}
              onChange={(e) => onUpdateProfileSettings({ displayName: e.target.value })}
              placeholder="Ví dụ: Minimal Dark iOS"
              className="w-full h-10 px-3 text-sm bg-[#F7F7F8] border border-[#E2E2E7] rounded-xl text-[#111113] focus:outline-none focus:bg-white focus:border-[#0A66FF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A4A52] mb-1.5">
              Tên tác giả / Bộ sưu tập
            </label>
            <input
              type="text"
              value={profileSettings.organization}
              onChange={(e) => onUpdateProfileSettings({ organization: e.target.value })}
              placeholder="ThemeDock Studio"
              className="w-full h-10 px-3 text-sm bg-[#F7F7F8] border border-[#E2E2E7] rounded-xl text-[#111113] focus:outline-none focus:bg-white focus:border-[#0A66FF]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#4A4A52] mb-1.5">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={profileSettings.description}
              onChange={(e) => onUpdateProfileSettings({ description: e.target.value })}
              placeholder="Bộ biểu tượng tùy chỉnh cho iPhone từ Google Drive"
              className="w-full h-10 px-3 text-sm bg-[#F7F7F8] border border-[#E2E2E7] rounded-xl text-[#111113] focus:outline-none focus:bg-white focus:border-[#0A66FF]"
            />
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#EFEFF2] flex flex-wrap gap-6">
          <label className="inline-flex items-center gap-2.5 text-xs text-[#111113] cursor-pointer">
            <input
              type="checkbox"
              checked={profileSettings.isRemovable}
              onChange={(e) => onUpdateProfileSettings({ isRemovable: e.target.checked })}
              className="w-4 h-4 rounded accent-[#0A66FF]"
            />
            <span>Cho phép xóa từng biểu tượng trực tiếp trên màn hình chính</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-xs text-[#111113] cursor-pointer">
            <input
              type="checkbox"
              checked={profileSettings.precomposed}
              onChange={(e) => onUpdateProfileSettings({ precomposed: e.target.checked })}
              className="w-4 h-4 rounded accent-[#0A66FF]"
            />
            <span>Giữ nguyên màu sắc gốc của icon (Precomposed)</span>
          </label>
        </div>
      </section>
    </div>
  );
};
