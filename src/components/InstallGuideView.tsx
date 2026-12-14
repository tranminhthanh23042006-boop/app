import React from 'react';
import { FolderTree, RefreshCw, ShieldCheck, Smartphone } from 'lucide-react';

export const InstallGuideView: React.FC = () => {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-[#E6E6EA] rounded-2xl p-5 sm:p-6 space-y-6">
        <div>
          <h2 className="font-display text-xl font-bold text-[#111113]">
            Hướng dẫn đổi Theme iPhone chuẩn iOS (Không cần Jailbreak)
          </h2>
          <p className="text-sm text-[#64646E] mt-1.5 leading-relaxed">
            ThemeDock sử dụng cơ chế hồ sơ cấu hình chính thức của Apple (<span className="font-mono text-xs">.mobileconfig</span>) kết hợp <span className="font-mono text-xs">TargetApplicationBundleIdentifier</span> giúp cài hàng loạt icon chỉ trong 1 lần bấm và mở thẳng ứng dụng gốc mượt mà.
          </p>
        </div>

        <div className="divide-y divide-[#EFEFF2]">
          <div className="py-4 flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-[#F2F2F5] flex items-center justify-center shrink-0 text-[#111113]">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#111113]">
                01. Cài đặt hồ sơ chủ đề trên iPhone
              </h3>
              <p className="text-xs text-[#4A4A52] leading-relaxed">
                Sau khi bấm <strong>Cài theme lên iPhone</strong>, mở liên kết trực tiếp trên <strong>Safari</strong> (hoặc quét mã QR từ màn hình máy tính). Chọn <strong>Cho phép</strong>, sau đó mở <strong>Cài đặt → Đã tải về hồ sơ → Cài đặt</strong> và nhập mật mã iPhone để xác nhận.
              </p>
            </div>
          </div>

          <div className="py-4 flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-[#F2F2F5] flex items-center justify-center shrink-0 text-[#111113]">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#111113]">
                02. Chuyển đổi qua lại giữa các Theme cực nhanh
              </h3>
              <p className="text-xs text-[#4A4A52] leading-relaxed">
                Mỗi bộ chủ đề được đóng gói thành một hồ sơ riêng biệt. Khi muốn đổi giao diện mới, vào <strong>Cài đặt → Cài đặt chung → Quản lý VPN &amp; Thiết bị</strong>, chọn hồ sơ theme cũ và bấm <strong>Xóa cấu hình</strong> — toàn bộ icon cũ sẽ biến mất sạch sẽ trong 1 giây, không phải xóa thủ công từng ứng dụng.
              </p>
            </div>
          </div>

          <div className="py-4 flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-[#F2F2F5] flex items-center justify-center shrink-0 text-[#111113]">
              <FolderTree className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#111113]">
                03. Mẹo sắp xếp thư mục Google Drive để tự động nhận diện 100%
              </h3>
              <p className="text-xs text-[#4A4A52] leading-relaxed">
                Mỗi chủ đề nên đặt trong một thư mục con riêng hoặc tệp <span className="font-mono">.zip</span>. Đặt tên tệp icon theo tên ứng dụng (ví dụ: <span className="font-mono">Zalo.png</span>, <span className="font-mono">Facebook.png</span>, <span className="font-mono">Camera.png</span>, <span className="font-mono">Safari.png</span>) và đặt tên hình nền có chứa <span className="font-mono">wallpaper</span>, <span className="font-mono">lock</span> hoặc <span className="font-mono">home</span> để ThemeDock tự phân loại chính xác.
              </p>
            </div>
          </div>

          <div className="py-4 flex items-start gap-4">
            <div className="w-9 h-9 rounded-xl bg-[#F2F2F5] flex items-center justify-center shrink-0 text-[#111113]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#111113]">
                04. An toàn &amp; Quyền riêng tư
              </h3>
              <p className="text-xs text-[#4A4A52] leading-relaxed">
                Ứng dụng chỉ yêu cầu quyền <strong>chỉ đọc (Read-only)</strong> với Google Drive và không bao giờ chỉnh sửa hay xóa tệp của bạn. Hồ sơ <span className="font-mono">.mobileconfig</span> chỉ chứa lối tắt biểu tượng (<span className="font-mono">com.apple.webClip.managed</span>), hoàn toàn không can thiệp dữ liệu hệ thống hay quản lý thiết bị (MDM).
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
