export interface IosAppCatalogItem {
  id: string;
  name: string;
  bundleId: string;
  urlScheme: string;
  category: 'system' | 'social' | 'media' | 'finance' | 'utility' | 'game';
  keywords: string[];
}

export interface ThemeIcon {
  id: string;
  originalName: string;
  label: string;
  bundleId: string;
  customUrl: string;
  imageUrl: string;
  driveFileId?: string;
  mimeType?: string;
  included: boolean;
  isRemovable: boolean;
  fullScreen: boolean;
  autoMatched: boolean;
}

export interface ThemeWallpaper {
  id: string;
  name: string;
  imageUrl: string;
  driveFileId?: string;
  mimeType?: string;
  role: 'home' | 'lock' | 'both';
  width?: number;
  height?: number;
}

export type ThemeSourceType = 'drive-folder' | 'drive-zip' | 'drive-mobileconfig' | 'drive-loose' | 'local';

export interface ThemePackage {
  id: string;
  name: string;
  sourceType: ThemeSourceType;
  driveFileId?: string;
  modifiedTime?: string;
  sizeBytes?: number;
  previewImageUrl?: string;
  description?: string;
  loaded: boolean;
  loading?: boolean;
  error?: string;
  icons: ThemeIcon[];
  wallpapers: ThemeWallpaper[];
  rawMobileconfigXml?: string;
  fileCountHint?: number;
}

export interface DriveFileMetadata {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  thumbnailLink?: string;
  iconLink?: string;
  imageMediaMetadata?: {
    width?: number;
    height?: number;
  };
  parents?: string[];
}

export interface DriveBreadcrumb {
  id: string;
  name: string;
}

export interface ProfileSettings {
  displayName: string;
  organization: string;
  description: string;
  identifierSlug: string;
  isRemovable: boolean;
  precomposed: boolean;
}
