import JSZip from 'jszip';
import {
  DriveFileMetadata,
  ThemeIcon,
  ThemePackage,
  ThemeWallpaper,
} from '../types/theme';
import { matchIosAppByFilename, stripFileExtension } from '../data/iosApps';
import { parseMobileconfigXml } from './mobileconfig';

export const DEFAULT_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/u/0/folders/16ILYOTRUSUg7UJwQxC4uf98GcWYPETT8';
export const DEFAULT_DRIVE_FOLDER_ID = '16ILYOTRUSUg7UJwQxC4uf98GcWYPETT8';

const FOLDER_MIME = 'application/vnd.google-apps.folder';
const IMAGE_EXTENSIONS = /\.(png|jpe?g|webp|gif|bmp|heic|svg)$/i;
const ZIP_EXTENSIONS = /\.zip$/i;
const MOBILECONFIG_EXTENSIONS = /\.mobileconfig$/i;

const WALLPAPER_KEYWORDS = [
  'wallpaper',
  'wall',
  'background',
  'bg',
  'lockscreen',
  'lock screen',
  'homescreen',
  'home screen',
  'hinh nen',
  'hinhnen',
  'man hinh',
  'nen',
  'screen',
];

const PREVIEW_KEYWORDS = ['preview', 'demo', 'mockup', 'cover', 'banner', 'showcase', 'thumb'];

const blobUrlCache = new Map<string, string>();

export function extractDriveFolderId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];

  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch) return idParamMatch[1];

  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function normalizeForCheck(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function isImageFile(name: string, mimeType?: string): boolean {
  if (mimeType && mimeType.startsWith('image/')) return true;
  return IMAGE_EXTENSIONS.test(name);
}

export function isZipFile(name: string, mimeType?: string): boolean {
  if (
    mimeType === 'application/zip' ||
    mimeType === 'application/x-zip-compressed' ||
    mimeType === 'multipart/x-zip'
  ) {
    return true;
  }
  return ZIP_EXTENSIONS.test(name);
}

export function isMobileconfigFile(name: string, mimeType?: string): boolean {
  if (mimeType === 'application/x-apple-aspen-config') return true;
  return MOBILECONFIG_EXTENSIONS.test(name);
}

export function classifyImageRole(
  name: string,
  folderPath: string,
  width?: number,
  height?: number
): 'wallpaper' | 'preview' | 'icon' {
  const combined = normalizeForCheck(`${folderPath} ${name}`);

  if (folderPath && normalizeForCheck(folderPath).includes('icon')) {
    return 'icon';
  }

  if (WALLPAPER_KEYWORDS.some((kw) => combined.includes(kw))) {
    return 'wallpaper';
  }

  if (PREVIEW_KEYWORDS.some((kw) => combined.includes(kw))) {
    return 'preview';
  }

  // Aspect ratio heuristic: tall portrait phone screen (height/width >= 1.45) is almost certainly a wallpaper
  if (width && height && width > 0 && height > 0) {
    const ratio = height / width;
    if (ratio >= 1.45 && height >= 800) {
      return 'wallpaper';
    }
    if (ratio <= 1.25 && ratio >= 0.8) {
      return 'icon';
    }
  }

  // If filename matches a known iOS app, classify as icon
  if (matchIosAppByFilename(name)) {
    return 'icon';
  }

  // Default large portrait/non-matched check falls back to icon so users can include it
  return 'icon';
}

async function driveFetchJson<T>(url: string, accessToken: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (res.status === 401) {
    throw new Error('AUTH_EXPIRED');
  }
  if (res.status === 403) {
    throw new Error(
      'Không có quyền truy cập thư mục này. Hãy kiểm tra tài khoản Google của bạn có quyền xem liên kết Drive.'
    );
  }
  if (res.status === 404) {
    throw new Error('Không tìm thấy thư mục Google Drive. Vui lòng kiểm tra lại đường dẫn.');
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Lỗi Google Drive (${res.status}): ${text.slice(0, 140)}`);
  }

  return res.json() as Promise<T>;
}

export async function getDriveFileMetadata(
  fileId: string,
  accessToken: string
): Promise<DriveFileMetadata> {
  const fields = encodeURIComponent(
    'id,name,mimeType,size,modifiedTime,thumbnailLink,imageMediaMetadata,parents'
  );
  return driveFetchJson<DriveFileMetadata>(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=${fields}&supportsAllDrives=true`,
    accessToken
  );
}

export async function listDriveFolderChildren(
  folderId: string,
  accessToken: string
): Promise<DriveFileMetadata[]> {
  const files: DriveFileMetadata[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent(
      'nextPageToken,files(id,name,mimeType,size,modifiedTime,thumbnailLink,imageMediaMetadata,parents)'
    );
    const tokenParam: string = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : '';
    const url: string = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=200&orderBy=folder,name&includeItemsFromAllDrives=true&supportsAllDrives=true${tokenParam}`;

    const data: { files?: DriveFileMetadata[]; nextPageToken?: string } =
      await driveFetchJson<{
        files?: DriveFileMetadata[];
        nextPageToken?: string;
      }>(url, accessToken);

    if (data.files) {
      files.push(...data.files);
    }
    pageToken = data.nextPageToken;
  } while (pageToken && files.length < 600);

  return files;
}

export async function fetchDriveFileBlob(
  fileId: string,
  accessToken: string
): Promise<Blob> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (res.status === 401) {
    throw new Error('AUTH_EXPIRED');
  }
  if (!res.ok) {
    throw new Error(`Không thể tải tệp từ Drive (${res.status})`);
  }

  return res.blob();
}

export async function getDriveImageObjectUrl(
  fileId: string,
  accessToken: string
): Promise<string> {
  const existing = blobUrlCache.get(fileId);
  if (existing) return existing;

  const blob = await fetchDriveFileBlob(fileId, accessToken);
  const url = URL.createObjectURL(blob);
  blobUrlCache.set(fileId, url);
  return url;
}

export function buildThemeIconFromImage(
  id: string,
  name: string,
  imageUrl: string,
  driveFileId?: string,
  mimeType?: string
): ThemeIcon {
  const matched = matchIosAppByFilename(name);
  const fallbackLabel = stripFileExtension(name) || 'Ứng dụng';
  return {
    id,
    originalName: name,
    label: matched ? matched.name : fallbackLabel,
    bundleId: matched ? matched.bundleId : '',
    customUrl: matched ? matched.urlScheme : '',
    imageUrl,
    driveFileId,
    mimeType,
    included: true,
    isRemovable: true,
    fullScreen: true,
    autoMatched: Boolean(matched),
  };
}

/**
 * Scan a Google Drive folder and discover all ThemePackages inside it:
 * - Each subfolder becomes a ThemePackage
 * - Each .zip becomes a ThemePackage
 * - Each .mobileconfig becomes a ThemePackage
 * - Loose images in the folder are grouped into a ThemePackage for the folder itself
 */
export async function scanDriveFolderForThemes(
  folderId: string,
  accessToken: string
): Promise<{ folderMeta: DriveFileMetadata; themes: ThemePackage[] }> {
  const [folderMeta, children] = await Promise.all([
    getDriveFileMetadata(folderId, accessToken),
    listDriveFolderChildren(folderId, accessToken),
  ]);

  const themes: ThemePackage[] = [];
  const looseImages: DriveFileMetadata[] = [];

  for (const item of children) {
    if (item.mimeType === FOLDER_MIME) {
      themes.push({
        id: `folder-${item.id}`,
        name: item.name,
        sourceType: 'drive-folder',
        driveFileId: item.id,
        modifiedTime: item.modifiedTime,
        loaded: false,
        icons: [],
        wallpapers: [],
      });
    } else if (isZipFile(item.name, item.mimeType)) {
      themes.push({
        id: `zip-${item.id}`,
        name: stripFileExtension(item.name),
        sourceType: 'drive-zip',
        driveFileId: item.id,
        modifiedTime: item.modifiedTime,
        sizeBytes: item.size ? Number(item.size) : undefined,
        loaded: false,
        icons: [],
        wallpapers: [],
      });
    } else if (isMobileconfigFile(item.name, item.mimeType)) {
      themes.push({
        id: `mc-${item.id}`,
        name: stripFileExtension(item.name),
        sourceType: 'drive-mobileconfig',
        driveFileId: item.id,
        modifiedTime: item.modifiedTime,
        sizeBytes: item.size ? Number(item.size) : undefined,
        loaded: false,
        icons: [],
        wallpapers: [],
      });
    } else if (isImageFile(item.name, item.mimeType)) {
      looseImages.push(item);
    }
  }

  if (looseImages.length > 0) {
    themes.unshift({
      id: `loose-${folderId}`,
      name: folderMeta.name || 'Chủ đề trong thư mục',
      sourceType: 'drive-loose',
      driveFileId: folderId,
      modifiedTime: folderMeta.modifiedTime,
      loaded: false,
      icons: [],
      wallpapers: [],
      fileCountHint: looseImages.length,
    });
  }

  return { folderMeta, themes };
}

/**
 * Recursively collect files in a Drive folder (up to maxDepth)
 */
async function collectDriveFolderFilesRecursive(
  folderId: string,
  accessToken: string,
  parentPath = '',
  depth = 0,
  maxDepth = 3
): Promise<Array<{ file: DriveFileMetadata; path: string }>> {
  const children = await listDriveFolderChildren(folderId, accessToken);
  const collected: Array<{ file: DriveFileMetadata; path: string }> = [];

  for (const item of children) {
    if (item.mimeType === FOLDER_MIME) {
      if (depth < maxDepth) {
        const subPath = parentPath ? `${parentPath}/${item.name}` : item.name;
        const nested = await collectDriveFolderFilesRecursive(
          item.id,
          accessToken,
          subPath,
          depth + 1,
          maxDepth
        );
        collected.push(...nested);
      }
    } else {
      collected.push({ file: item, path: parentPath });
    }
  }

  return collected;
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function next() {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current]);
    }
  }

  const runners = Array.from({ length: Math.min(limit, items.length) }, () => next());
  await Promise.all(runners);
  return results;
}

export async function loadThemePackageContents(
  theme: ThemePackage,
  accessToken: string,
  onProgress?: (loadedCount: number, totalCount: number) => void
): Promise<ThemePackage> {
  if (theme.loaded) return theme;

  // Case 1: Direct .mobileconfig file in Drive
  if (theme.sourceType === 'drive-mobileconfig' && theme.driveFileId) {
    const blob = await fetchDriveFileBlob(theme.driveFileId, accessToken);
    const xmlText = await blob.text();
    const parsed = parseMobileconfigXml(xmlText);
    return {
      ...theme,
      name: parsed.displayName || theme.name,
      description: parsed.description || 'Hồ sơ cấu hình iOS (.mobileconfig) từ Google Drive',
      icons: parsed.icons,
      wallpapers: [],
      rawMobileconfigXml: xmlText,
      previewImageUrl: parsed.icons[0]?.imageUrl,
      loaded: true,
    };
  }

  // Case 2: .zip theme archive in Drive
  if (theme.sourceType === 'drive-zip' && theme.driveFileId) {
    const blob = await fetchDriveFileBlob(theme.driveFileId, accessToken);
    return parseZipBlobIntoTheme(blob, theme);
  }

  // Case 3: Drive folder (recursive) or loose images in root folder
  if (
    (theme.sourceType === 'drive-folder' || theme.sourceType === 'drive-loose') &&
    theme.driveFileId
  ) {
    const entries =
      theme.sourceType === 'drive-loose'
        ? (await listDriveFolderChildren(theme.driveFileId, accessToken))
            .filter((f) => f.mimeType !== FOLDER_MIME)
            .map((file) => ({ file, path: '' }))
        : await collectDriveFolderFilesRecursive(theme.driveFileId, accessToken);

    const icons: ThemeIcon[] = [];
    const wallpapers: ThemeWallpaper[] = [];
    let previewImageUrl: string | undefined;
    let rawMobileconfigXml: string | undefined;

    // First check if folder contains a .mobileconfig file
    const mcEntry = entries.find((e) => isMobileconfigFile(e.file.name, e.file.mimeType));
    if (mcEntry) {
      try {
        const blob = await fetchDriveFileBlob(mcEntry.file.id, accessToken);
        const xmlText = await blob.text();
        rawMobileconfigXml = xmlText;
        const parsed = parseMobileconfigXml(xmlText);
        icons.push(...parsed.icons);
      } catch (err) {
        console.warn('Could not parse embedded mobileconfig:', err);
      }
    }

    // Check if folder contains a .zip archive and no direct images
    const imageEntries = entries.filter((e) => isImageFile(e.file.name, e.file.mimeType));
    if (imageEntries.length === 0 && icons.length === 0) {
      const zipEntry = entries.find((e) => isZipFile(e.file.name, e.file.mimeType));
      if (zipEntry) {
        const zipBlob = await fetchDriveFileBlob(zipEntry.file.id, accessToken);
        return parseZipBlobIntoTheme(zipBlob, theme);
      }
    }

    let completed = 0;
    const total = imageEntries.length;

    await runWithConcurrency(imageEntries, 6, async ({ file, path }) => {
      try {
        const objectUrl = await getDriveImageObjectUrl(file.id, accessToken);
        const role = classifyImageRole(
          file.name,
          path,
          file.imageMediaMetadata?.width,
          file.imageMediaMetadata?.height
        );

        if (role === 'wallpaper') {
          const lower = normalizeForCheck(`${path} ${file.name}`);
          const wallRole: 'home' | 'lock' | 'both' = lower.includes('lock')
            ? 'lock'
            : lower.includes('home')
              ? 'home'
              : 'both';
          wallpapers.push({
            id: `wall-${file.id}`,
            name: stripFileExtension(file.name),
            imageUrl: objectUrl,
            driveFileId: file.id,
            mimeType: file.mimeType,
            role: wallRole,
            width: file.imageMediaMetadata?.width,
            height: file.imageMediaMetadata?.height,
          });
        } else if (role === 'preview') {
          if (!previewImageUrl) previewImageUrl = objectUrl;
          // Also add preview as optional wallpaper fallback if no wallpaper exists
          wallpapers.push({
            id: `prev-${file.id}`,
            name: stripFileExtension(file.name),
            imageUrl: objectUrl,
            driveFileId: file.id,
            mimeType: file.mimeType,
            role: 'both',
            width: file.imageMediaMetadata?.width,
            height: file.imageMediaMetadata?.height,
          });
        } else {
          icons.push(
            buildThemeIconFromImage(
              `icon-${file.id}`,
              file.name,
              objectUrl,
              file.id,
              file.mimeType
            )
          );
        }
      } catch (err) {
        console.warn('Skipping unreadable image:', file.name, err);
      } finally {
        completed++;
        if (onProgress) onProgress(completed, total);
      }
    });

    // Sort icons: matched apps first alphabetically, then unmatched
    icons.sort((a, b) => {
      if (a.autoMatched !== b.autoMatched) return a.autoMatched ? -1 : 1;
      return a.label.localeCompare(b.label, 'vi');
    });

    return {
      ...theme,
      icons,
      wallpapers,
      rawMobileconfigXml,
      previewImageUrl: previewImageUrl || wallpapers[0]?.imageUrl || icons[0]?.imageUrl,
      loaded: true,
    };
  }

  return { ...theme, loaded: true };
}

export async function parseZipBlobIntoTheme(
  blob: Blob,
  baseTheme: ThemePackage
): Promise<ThemePackage> {
  const zip = await JSZip.loadAsync(blob);
  const icons: ThemeIcon[] = [];
  const wallpapers: ThemeWallpaper[] = [];
  let previewImageUrl: string | undefined;
  let rawMobileconfigXml: string | undefined;

  const entries = Object.values(zip.files).filter(
    (entry) =>
      !entry.dir &&
      !entry.name.startsWith('__MACOSX/') &&
      !entry.name.split('/').pop()?.startsWith('._')
  );

  for (const entry of entries) {
    const fileName = entry.name.split('/').pop() || entry.name;
    const folderPath = entry.name.includes('/')
      ? entry.name.substring(0, entry.name.lastIndexOf('/'))
      : '';

    if (isMobileconfigFile(fileName)) {
      const xmlText = await entry.async('string');
      rawMobileconfigXml = xmlText;
      const parsed = parseMobileconfigXml(xmlText);
      icons.push(...parsed.icons);
    } else if (isImageFile(fileName)) {
      const imgBlob = await entry.async('blob');
      const objectUrl = URL.createObjectURL(imgBlob);
      const dims = await getImageDimensions(objectUrl);
      const role = classifyImageRole(fileName, folderPath, dims?.width, dims?.height);

      if (role === 'wallpaper') {
        const lower = normalizeForCheck(`${folderPath} ${fileName}`);
        wallpapers.push({
          id: `zip-wall-${entry.name}`,
          name: stripFileExtension(fileName),
          imageUrl: objectUrl,
          role: lower.includes('lock') ? 'lock' : lower.includes('home') ? 'home' : 'both',
          width: dims?.width,
          height: dims?.height,
        });
      } else if (role === 'preview') {
        if (!previewImageUrl) previewImageUrl = objectUrl;
      } else {
        icons.push(buildThemeIconFromImage(`zip-icon-${entry.name}`, fileName, objectUrl));
      }
    }
  }

  icons.sort((a, b) => {
    if (a.autoMatched !== b.autoMatched) return a.autoMatched ? -1 : 1;
    return a.label.localeCompare(b.label, 'vi');
  });

  return {
    ...baseTheme,
    icons,
    wallpapers,
    rawMobileconfigXml,
    previewImageUrl: previewImageUrl || wallpapers[0]?.imageUrl || icons[0]?.imageUrl,
    loaded: true,
  };
}

export function getImageDimensions(
  src: string
): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Fetch quick preview thumbnail for a Drive folder card (first image inside folder)
 */
export async function fetchQuickFolderPreview(
  folderId: string,
  accessToken: string
): Promise<{ previewUrl?: string; itemCount: number }> {
  try {
    const children = await listDriveFolderChildren(folderId, accessToken);
    const firstImg = children.find((f) => isImageFile(f.name, f.mimeType));
    if (firstImg) {
      const url = await getDriveImageObjectUrl(firstImg.id, accessToken);
      return { previewUrl: url, itemCount: children.length };
    }
    return { itemCount: children.length };
  } catch {
    return { itemCount: 0 };
  }
}
