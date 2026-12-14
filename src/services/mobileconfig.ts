import { ProfileSettings, ThemeIcon } from '../types/theme';
import { findIosAppByBundleId } from '../data/iosApps';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().toUpperCase();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'
    .replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    })
    .toUpperCase();
}

export function slugifyIdentifier(name: string): string {
  const clean = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'custom-theme';
}

/**
 * Converts any loaded image URL (object URL or data URL) into a crisp 180x180 PNG base64 string
 * suitable for iOS WebClip payloads inside .mobileconfig files.
 */
export async function imageUrlToIconPngBase64(imageUrl: string, size = 180): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không thể khởi tạo Canvas để xử lý biểu tượng'));
          return;
        }

        // Cover-crop center square for non-square icons
        const srcW = img.naturalWidth || size;
        const srcH = img.naturalHeight || size;
        const minSide = Math.min(srcW, srcH);
        const sx = (srcW - minSide) / 2;
        const sy = (srcH - minSide) / 2;

        ctx.clearRect(0, 0, size, size);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/png');
        const base64 = dataUrl.split(',')[1] || '';
        resolve(base64);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Không thể đọc hình ảnh biểu tượng'));
    img.src = imageUrl;
  });
}

function wrapBase64(base64: string, lineLength = 76): string {
  const clean = base64.replace(/\s+/g, '');
  const lines: string[] = [];
  for (let i = 0; i < clean.length; i += lineLength) {
    lines.push(clean.slice(i, i + lineLength));
  }
  return lines.join('\n');
}

export async function generateMobileconfigXml(
  icons: ThemeIcon[],
  settings: ProfileSettings,
  onProgress?: (current: number, total: number) => void
): Promise<{ xml: string; includedCount: number; filename: string }> {
  const activeIcons = icons.filter((icon) => icon.included);
  if (activeIcons.length === 0) {
    throw new Error('Vui lòng chọn ít nhất 1 biểu tượng để đóng gói hồ sơ iPhone.');
  }

  const slug = slugifyIdentifier(settings.identifierSlug || settings.displayName);
  const rootUuid = generateUuid();
  const payloadItemsXml: string[] = [];

  for (let i = 0; i < activeIcons.length; i++) {
    const icon = activeIcons[i];
    const iconBase64 = await imageUrlToIconPngBase64(icon.imageUrl, 180);
    const clipUuid = generateUuid();
    const label = icon.label.trim() || 'Ứng dụng';
    const bundleId = icon.bundleId.trim();
    const fallbackUrl =
      icon.customUrl.trim() ||
      (bundleId ? 'https://www.apple.com' : 'https://www.apple.com');

    const targetBundleEntry = bundleId
      ? `\n\t\t\t<key>TargetApplicationBundleIdentifier</key>\n\t\t\t<string>${escapeXml(bundleId)}</string>`
      : '';

    const itemXml = `\t\t<dict>
\t\t\t<key>FullScreen</key>
\t\t\t<${icon.fullScreen ? 'true' : 'false'}/>
\t\t\t<key>Icon</key>
\t\t\t<data>
${wrapBase64(iconBase64)}
\t\t\t</data>
\t\t\t<key>IgnoreManifestScope</key>
\t\t\t<true/>
\t\t\t<key>IsRemovable</key>
\t\t\t<${icon.isRemovable && settings.isRemovable ? 'true' : 'false'}/>
\t\t\t<key>Label</key>
\t\t\t<string>${escapeXml(label)}</string>
\t\t\t<key>PayloadDescription</key>
\t\t\t<string>Biểu tượng tùy chỉnh cho ${escapeXml(label)}</string>
\t\t\t<key>PayloadDisplayName</key>
\t\t\t<string>${escapeXml(label)}</string>
\t\t\t<key>PayloadIdentifier</key>
\t\t\t<string>com.themedock.profile.${escapeXml(slug)}.webclip.${i + 1}.${clipUuid.slice(0, 8)}</string>
\t\t\t<key>PayloadType</key>
\t\t\t<string>com.apple.webClip.managed</string>
\t\t\t<key>PayloadUUID</key>
\t\t\t<string>${clipUuid}</string>
\t\t\t<key>PayloadVersion</key>
\t\t\t<integer>1</integer>
\t\t\t<key>Precomposed</key>
\t\t\t<${settings.precomposed ? 'true' : 'false'}/>${targetBundleEntry}
\t\t\t<key>URL</key>
\t\t\t<string>${escapeXml(fallbackUrl)}</string>
\t\t</dict>`;

    payloadItemsXml.push(itemXml);
    if (onProgress) onProgress(i + 1, activeIcons.length);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
\t<key>PayloadContent</key>
\t<array>
${payloadItemsXml.join('\n')}
\t</array>
\t<key>PayloadDescription</key>
\t<string>${escapeXml(settings.description || `Bộ chủ đề iPhone gồm ${activeIcons.length} biểu tượng tùy chỉnh.`)}</string>
\t<key>PayloadDisplayName</key>
\t<string>${escapeXml(settings.displayName || 'iPhone Theme')}</string>
\t<key>PayloadIdentifier</key>
\t<string>com.themedock.profile.${escapeXml(slug)}</string>
\t<key>PayloadOrganization</key>
\t<string>${escapeXml(settings.organization || 'ThemeDock Studio')}</string>
\t<key>PayloadRemovalDisallowed</key>
\t<false/>
\t<key>PayloadType</key>
\t<string>Configuration</string>
\t<key>PayloadUUID</key>
\t<string>${rootUuid}</string>
\t<key>PayloadVersion</key>
\t<integer>1</integer>
</dict>
</plist>`;

  return {
    xml,
    includedCount: activeIcons.length,
    filename: `${slug}.mobileconfig`,
  };
}

/**
 * Parses an existing Apple .mobileconfig XML file into editable ThemeIcon items
 */
export function parseMobileconfigXml(xmlText: string): {
  displayName?: string;
  description?: string;
  organization?: string;
  icons: ThemeIcon[];
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, 'application/xml');
  const rootDict = doc.querySelector('plist > dict');
  if (!rootDict) {
    return { icons: [] };
  }

  const parseDictToMap = (dictEl: Element): Map<string, Element> => {
    const map = new Map<string, Element>();
    const children = Array.from(dictEl.children);
    for (let i = 0; i < children.length - 1; i++) {
      if (children[i].tagName.toLowerCase() === 'key') {
        const keyName = children[i].textContent?.trim() || '';
        map.set(keyName, children[i + 1]);
        i++;
      }
    }
    return map;
  };

  const rootMap = parseDictToMap(rootDict);
  const displayName = rootMap.get('PayloadDisplayName')?.textContent?.trim();
  const description = rootMap.get('PayloadDescription')?.textContent?.trim();
  const organization = rootMap.get('PayloadOrganization')?.textContent?.trim();

  const icons: ThemeIcon[] = [];
  const payloadContent = rootMap.get('PayloadContent');

  if (payloadContent && payloadContent.tagName.toLowerCase() === 'array') {
    const dicts = Array.from(payloadContent.children).filter(
      (el) => el.tagName.toLowerCase() === 'dict'
    );

    dicts.forEach((dictEl, idx) => {
      const itemMap = parseDictToMap(dictEl);
      const payloadType = itemMap.get('PayloadType')?.textContent?.trim();
      if (payloadType !== 'com.apple.webClip.managed') return;

      const label = itemMap.get('Label')?.textContent?.trim() || `Biểu tượng ${idx + 1}`;
      const bundleId =
        itemMap.get('TargetApplicationBundleIdentifier')?.textContent?.trim() || '';
      const url = itemMap.get('URL')?.textContent?.trim() || '';
      const iconData = itemMap.get('Icon')?.textContent?.replace(/\s+/g, '') || '';
      const isRemovableEl = itemMap.get('IsRemovable');
      const fullScreenEl = itemMap.get('FullScreen');

      if (!iconData) return;

      const knownApp = findIosAppByBundleId(bundleId);

      icons.push({
        id: `mc-icon-${idx}-${label}`,
        originalName: label,
        label,
        bundleId,
        customUrl: url || knownApp?.urlScheme || '',
        imageUrl: `data:image/png;base64,${iconData}`,
        included: true,
        isRemovable: isRemovableEl ? isRemovableEl.tagName.toLowerCase() !== 'false' : true,
        fullScreen: fullScreenEl ? fullScreenEl.tagName.toLowerCase() !== 'false' : true,
        autoMatched: Boolean(bundleId),
      });
    });
  }

  return {
    displayName,
    description,
    organization,
    icons,
  };
}

export function triggerDirectFileDownload(content: string | Blob, filename: string, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
