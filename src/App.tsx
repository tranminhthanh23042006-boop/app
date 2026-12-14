import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BookOpen,
  FolderOpen,
  Image as ImageIcon,
  SlidersHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import {
  DriveBreadcrumb,
  ProfileSettings,
  ThemeIcon,
  ThemePackage,
  ThemeWallpaper,
} from './types/theme';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './services/auth';
import {
  buildThemeIconFromImage,
  DEFAULT_DRIVE_FOLDER_ID,
  DEFAULT_DRIVE_FOLDER_URL,
  extractDriveFolderId,
  fetchQuickFolderPreview,
  getImageDimensions,
  isImageFile,
  isMobileconfigFile,
  isZipFile,
  loadThemePackageContents,
  parseZipBlobIntoTheme,
  scanDriveFolderForThemes,
} from './services/googleDrive';
import {
  generateMobileconfigXml,
  parseMobileconfigXml,
  slugifyIdentifier,
  triggerDirectFileDownload,
} from './services/mobileconfig';
import { stripFileExtension } from './data/iosApps';
import { IPhonePreview } from './components/IPhonePreview';
import { ThemeLibraryView } from './components/ThemeLibraryView';
import { IconMapperView } from './components/IconMapperView';
import { WallpaperStudioView } from './components/WallpaperStudioView';
import { InstallGuideView } from './components/InstallGuideView';
import { GeneratedProfilePayload, InstallModal } from './components/InstallModal';

type NavTab = 'library' | 'icons' | 'wallpapers' | 'guide';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('library');
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Google Drive State (pre-filled with user's provided folder link)
  const [driveUrlInput, setDriveUrlInput] = useState(DEFAULT_DRIVE_FOLDER_URL);
  const [currentFolderId, setCurrentFolderId] = useState(DEFAULT_DRIVE_FOLDER_ID);
  const [breadcrumbs, setBreadcrumbs] = useState<DriveBreadcrumb[]>([]);
  const [isScanningDrive, setIsScanningDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  // Theme Packages State
  const [themes, setThemes] = useState<ThemePackage[]>([]);
  const [activeThemeId, setActiveThemeId] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState<{ current: number; total: number } | null>(
    null
  );

  // Active Editing State
  const [selectedIconId, setSelectedIconId] = useState<string | null>(null);
  const [homeWallpaperId, setHomeWallpaperId] = useState<string | null>(null);
  const [lockWallpaperId, setLockWallpaperId] = useState<string | null>(null);
  const [profileSettings, setProfileSettings] = useState<ProfileSettings>({
    displayName: 'iPhone Theme',
    organization: 'ThemeDock Studio',
    description: 'Bộ biểu tượng tùy chỉnh cho iPhone từ Google Drive',
    identifierSlug: 'iphone-theme',
    isRemovable: true,
    precomposed: true,
  });

  // Install Modal State
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [isGeneratingProfile, setIsGeneratingProfile] = useState(false);
  const [genProgress, setGenProgress] = useState<{ current: number; total: number } | null>(null);
  const [genError, setGenError] = useState<string | null>(null);
  const [generatedPayload, setGeneratedPayload] = useState<GeneratedProfilePayload | null>(null);

  const activeTheme = useMemo(
    () => themes.find((t) => t.id === activeThemeId) || null,
    [themes, activeThemeId]
  );

  const activeHomeWallpaper = useMemo(() => {
    if (!activeTheme) return undefined;
    return (
      activeTheme.wallpapers.find((w) => w.id === homeWallpaperId) ||
      activeTheme.wallpapers.find((w) => w.role === 'home' || w.role === 'both') ||
      activeTheme.wallpapers[0]
    );
  }, [activeTheme, homeWallpaperId]);

  const activeLockWallpaper = useMemo(() => {
    if (!activeTheme) return undefined;
    return (
      activeTheme.wallpapers.find((w) => w.id === lockWallpaperId) ||
      activeTheme.wallpapers.find((w) => w.role === 'lock' || w.role === 'both') ||
      activeTheme.wallpapers[0]
    );
  }, [activeTheme, lockWallpaperId]);

  // Sync profile settings when switching themes
  const syncThemeDefaults = useCallback((theme: ThemePackage) => {
    setProfileSettings({
      displayName: theme.name,
      organization: 'ThemeDock Studio',
      description:
        theme.description ||
        `Bộ chủ đề ${theme.name} gồm ${theme.icons.length} biểu tượng iPhone.`,
      identifierSlug: slugifyIdentifier(theme.name),
      isRemovable: true,
      precomposed: true,
    });
    const home =
      theme.wallpapers.find((w) => w.role === 'home' || w.role === 'both') || theme.wallpapers[0];
    const lock =
      theme.wallpapers.find((w) => w.role === 'lock' || w.role === 'both') || theme.wallpapers[0];
    setHomeWallpaperId(home?.id || null);
    setLockWallpaperId(lock?.id || null);
    setSelectedIconId(null);
  }, []);

  // Load Drive folder contents
  const loadDriveFolder = useCallback(
    async (
      folderId: string,
      accessToken: string,
      breadcrumbAction: 'reset' | 'push' | 'jump' = 'reset'
    ) => {
      setIsScanningDrive(true);
      setDriveError(null);
      try {
        const { folderMeta, themes: discovered } = await scanDriveFolderForThemes(
          folderId,
          accessToken
        );

        setCurrentFolderId(folderId);
        setThemes((prev) => {
          // Preserve locally uploaded themes alongside Drive themes
          const localOnly = prev.filter((t) => t.sourceType === 'local');
          return [...discovered, ...localOnly];
        });

        setBreadcrumbs((prev) => {
          const crumb = { id: folderMeta.id, name: folderMeta.name || 'Thư mục Drive' };
          if (breadcrumbAction === 'reset') return [crumb];
          if (breadcrumbAction === 'push') {
            if (prev.some((c) => c.id === crumb.id)) return prev;
            return [...prev, crumb];
          }
          const idx = prev.findIndex((c) => c.id === folderId);
          return idx >= 0 ? prev.slice(0, idx + 1) : [crumb];
        });

        // Background fetch lightweight folder previews for first 8 folder cards
        const folderCards = discovered
          .filter((t) => t.sourceType === 'drive-folder' && t.driveFileId)
          .slice(0, 8);

        Promise.all(
          folderCards.map(async (fc) => {
            if (!fc.driveFileId) return;
            const info = await fetchQuickFolderPreview(fc.driveFileId, accessToken);
            setThemes((curr) =>
              curr.map((item) =>
                item.id === fc.id
                  ? {
                      ...item,
                      previewImageUrl: item.previewImageUrl || info.previewUrl,
                      fileCountHint: info.itemCount || item.fileCountHint,
                    }
                  : item
              )
            );
          })
        ).catch(() => {});

        // If the folder directly contains loose images (1 theme), auto-load it immediately!
        if (discovered.length === 1 && discovered[0].sourceType === 'drive-loose') {
          const looseTheme = discovered[0];
          setActiveThemeId(looseTheme.id);
          setThemes((curr) =>
            curr.map((t) => (t.id === looseTheme.id ? { ...t, loading: true } : t))
          );
          const loaded = await loadThemePackageContents(looseTheme, accessToken, (c, tot) =>
            setLoadingProgress({ current: c, total: tot })
          );
          setLoadingProgress(null);
          setThemes((curr) =>
            curr.map((t) => (t.id === looseTheme.id ? { ...loaded, loading: false } : t))
          );
          syncThemeDefaults(loaded);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Không thể đọc thư mục Google Drive.';
        if (message === 'AUTH_EXPIRED') {
          clearAccessToken();
          setNeedsAuth(true);
          setDriveError('Phiên đăng nhập Google đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.');
        } else {
          setDriveError(message);
        }
      } finally {
        setIsScanningDrive(false);
      }
    },
    [syncThemeDefaults]
  );

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setNeedsAuth(false);
        const folderId = extractDriveFolderId(driveUrlInput) || DEFAULT_DRIVE_FOLDER_ID;
        loadDriveFolder(folderId, token, 'reset');
      },
      () => {
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setDriveError(null);
    try {
      const { user: signedInUser, accessToken } = await googleSignIn();
      setUser(signedInUser);
      setNeedsAuth(false);
      const folderId = extractDriveFolderId(driveUrlInput) || DEFAULT_DRIVE_FOLDER_ID;
      await loadDriveFolder(folderId, accessToken, 'reset');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đăng nhập Google thất bại.';
      if (!msg.includes('popup-closed-by-user')) {
        setDriveError(msg);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setThemes((prev) => prev.filter((t) => t.sourceType === 'local'));
    setBreadcrumbs([]);
    setDriveError(null);
  };

  const handleLoadDriveUrl = () => {
    const token = getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    const folderId = extractDriveFolderId(driveUrlInput);
    if (!folderId) {
      setDriveError('Đường dẫn thư mục Google Drive không hợp lệ. Vui lòng dán đúng link thư mục.');
      return;
    }
    loadDriveFolder(folderId, token, 'reset');
  };

  const handleRefreshDrive = () => {
    const token = getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    loadDriveFolder(currentFolderId, token, 'jump');
  };

  const handleNavigateBreadcrumb = (folderId: string) => {
    const token = getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setDriveUrlInput(`https://drive.google.com/drive/folders/${folderId}`);
    loadDriveFolder(folderId, token, 'jump');
  };

  const handleOpenFolderAsDirectory = (theme: ThemePackage) => {
    const token = getAccessToken();
    if (!token || !theme.driveFileId) {
      setNeedsAuth(true);
      return;
    }
    setDriveUrlInput(`https://drive.google.com/drive/folders/${theme.driveFileId}`);
    loadDriveFolder(theme.driveFileId, token, 'push');
  };

  const handleSelectTheme = async (theme: ThemePackage) => {
    setActiveThemeId(theme.id);
    if (theme.loaded) {
      syncThemeDefaults(theme);
      return;
    }

    const token = getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setDriveError(null);
    setThemes((curr) => curr.map((t) => (t.id === theme.id ? { ...t, loading: true } : t)));
    setLoadingProgress({ current: 0, total: 0 });

    try {
      const loaded = await loadThemePackageContents(theme, token, (c, tot) =>
        setLoadingProgress({ current: c, total: tot })
      );
      setThemes((curr) =>
        curr.map((t) => (t.id === theme.id ? { ...loaded, loading: false } : t))
      );
      syncThemeDefaults(loaded);

      if (loaded.icons.length === 0 && loaded.wallpapers.length === 0) {
        setDriveError(
          `Thư mục "${theme.name}" không chứa ảnh biểu tượng trực tiếp. Bạn có thể bấm "Mở thư mục con" nếu bên trong có nhiều bộ chủ đề.`
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không thể tải nội dung chủ đề.';
      if (msg === 'AUTH_EXPIRED') {
        clearAccessToken();
        setNeedsAuth(true);
      }
      setDriveError(msg);
      setThemes((curr) => curr.map((t) => (t.id === theme.id ? { ...t, loading: false } : t)));
    } finally {
      setLoadingProgress(null);
    }
  };

  // Import local .zip, .mobileconfig, or images
  const handleImportLocalFiles = async (fileList: FileList) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const newThemes: ThemePackage[] = [];
    const looseImageFiles: File[] = [];

    for (const file of files) {
      if (isZipFile(file.name, file.type)) {
        const base: ThemePackage = {
          id: `local-zip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: stripFileExtension(file.name),
          sourceType: 'local',
          sizeBytes: file.size,
          loaded: false,
          icons: [],
          wallpapers: [],
        };
        const parsed = await parseZipBlobIntoTheme(file, base);
        newThemes.push(parsed);
      } else if (isMobileconfigFile(file.name, file.type)) {
        const xmlText = await file.text();
        const parsed = parseMobileconfigXml(xmlText);
        newThemes.push({
          id: `local-mc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: parsed.displayName || stripFileExtension(file.name),
          description: parsed.description,
          sourceType: 'local',
          sizeBytes: file.size,
          loaded: true,
          icons: parsed.icons,
          wallpapers: [],
          rawMobileconfigXml: xmlText,
          previewImageUrl: parsed.icons[0]?.imageUrl,
        });
      } else if (isImageFile(file.name, file.type)) {
        looseImageFiles.push(file);
      }
    }

    if (looseImageFiles.length > 0) {
      const icons: ThemeIcon[] = [];
      const wallpapers: ThemeWallpaper[] = [];

      for (const imgFile of looseImageFiles) {
        const objectUrl = URL.createObjectURL(imgFile);
        const dims = await getImageDimensions(objectUrl);
        const isTall = dims && dims.width > 0 && dims.height / dims.width >= 1.45;
        if (isTall || /wall|bg|nen|lock|home/i.test(imgFile.name)) {
          wallpapers.push({
            id: `local-wp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: stripFileExtension(imgFile.name),
            imageUrl: objectUrl,
            role: 'both',
            width: dims?.width,
            height: dims?.height,
          });
        } else {
          icons.push(
            buildThemeIconFromImage(
              `local-ic-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              imgFile.name,
              objectUrl
            )
          );
        }
      }

      newThemes.push({
        id: `local-pack-${Date.now()}`,
        name: `Chủ đề tùy chỉnh (${looseImageFiles.length} ảnh)`,
        sourceType: 'local',
        loaded: true,
        icons,
        wallpapers,
        previewImageUrl: wallpapers[0]?.imageUrl || icons[0]?.imageUrl,
      });
    }

    if (newThemes.length > 0) {
      setThemes((prev) => [...newThemes, ...prev]);
      const first = newThemes[0];
      setActiveThemeId(first.id);
      syncThemeDefaults(first);
    }
  };

  // Mutate active theme icons
  const updateActiveTheme = (updater: (theme: ThemePackage) => ThemePackage) => {
    if (!activeThemeId) return;
    setThemes((prev) => prev.map((t) => (t.id === activeThemeId ? updater(t) : t)));
  };

  const handleUpdateIcon = (iconId: string, patch: Partial<ThemeIcon>) => {
    updateActiveTheme((theme) => ({
      ...theme,
      icons: theme.icons.map((ic) => (ic.id === iconId ? { ...ic, ...patch } : ic)),
    }));
  };

  const handleRemoveIcon = (iconId: string) => {
    updateActiveTheme((theme) => ({
      ...theme,
      icons: theme.icons.filter((ic) => ic.id !== iconId),
    }));
    if (selectedIconId === iconId) setSelectedIconId(null);
  };

  const handleToggleAllIcons = (included: boolean) => {
    updateActiveTheme((theme) => ({
      ...theme,
      icons: theme.icons.map((ic) => ({ ...ic, included })),
    }));
  };

  const handleAddLocalIcons = (fileList: FileList) => {
    const added: ThemeIcon[] = Array.from(fileList)
      .filter((f) => isImageFile(f.name, f.type))
      .map((file) => {
        const url = URL.createObjectURL(file);
        return buildThemeIconFromImage(
          `added-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file.name,
          url
        );
      });

    if (added.length === 0) return;

    if (!activeTheme) {
      const created: ThemePackage = {
        id: `local-custom-${Date.now()}`,
        name: 'Bộ biểu tượng mới',
        sourceType: 'local',
        loaded: true,
        icons: added,
        wallpapers: [],
        previewImageUrl: added[0].imageUrl,
      };
      setThemes((prev) => [created, ...prev]);
      setActiveThemeId(created.id);
      syncThemeDefaults(created);
    } else {
      updateActiveTheme((theme) => ({
        ...theme,
        icons: [...added, ...theme.icons],
      }));
    }
  };

  const handleAddLocalWallpapers = async (fileList: FileList) => {
    const added: ThemeWallpaper[] = [];
    for (const file of Array.from(fileList)) {
      if (!isImageFile(file.name, file.type)) continue;
      const url = URL.createObjectURL(file);
      const dims = await getImageDimensions(url);
      added.push({
        id: `wp-added-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: stripFileExtension(file.name),
        imageUrl: url,
        role: 'both',
        width: dims?.width,
        height: dims?.height,
      });
    }
    if (added.length === 0) return;

    if (!activeTheme) {
      const created: ThemePackage = {
        id: `local-wp-pack-${Date.now()}`,
        name: 'Bộ hình nền mới',
        sourceType: 'local',
        loaded: true,
        icons: [],
        wallpapers: added,
        previewImageUrl: added[0].imageUrl,
      };
      setThemes((prev) => [created, ...prev]);
      setActiveThemeId(created.id);
      syncThemeDefaults(created);
    } else {
      updateActiveTheme((theme) => ({
        ...theme,
        wallpapers: [...added, ...theme.wallpapers],
      }));
      setHomeWallpaperId(added[0].id);
    }
  };

  const handleDownloadWallpaper = async (wp: ThemeWallpaper) => {
    try {
      const res = await fetch(wp.imageUrl);
      const blob = await res.blob();
      const ext = blob.type.includes('png') ? 'png' : 'jpg';
      triggerDirectFileDownload(blob, `${slugifyIdentifier(wp.name)}.${ext}`, blob.type);
    } catch {
      const a = document.createElement('a');
      a.href = wp.imageUrl;
      a.download = `${slugifyIdentifier(wp.name)}.png`;
      a.click();
    }
  };

  // Generate .mobileconfig & publish temporary iOS Safari download link
  const handleInstallProfile = async () => {
    if (!activeTheme) return;
    setInstallModalOpen(true);
    setIsGeneratingProfile(true);
    setGenError(null);
    setGeneratedPayload(null);
    setGenProgress({ current: 0, total: activeTheme.icons.filter((i) => i.included).length });

    try {
      const { xml, includedCount, filename } = await generateMobileconfigXml(
        activeTheme.icons,
        profileSettings,
        (current, total) => setGenProgress({ current, total })
      );

      let downloadUrl: string | undefined;
      let serverId: string | undefined;
      let sizeBytes = new Blob([xml]).size;

      try {
        const res = await fetch('/api/profiles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ xml, filename }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            id: string;
            downloadPath: string;
            filename: string;
            sizeBytes: number;
          };
          downloadUrl = data.downloadPath;
          serverId = data.id;
          sizeBytes = data.sizeBytes;
        }
      } catch (uploadErr) {
        console.warn('Could not register temporary server download link:', uploadErr);
      }

      setGeneratedPayload({
        id: serverId,
        filename,
        downloadUrl,
        xml,
        includedCount,
        sizeBytes,
      });
    } catch (err: unknown) {
      setGenError(
        err instanceof Error ? err.message : 'Đã xảy ra lỗi khi tạo hồ sơ .mobileconfig.'
      );
    } finally {
      setIsGeneratingProfile(false);
      setGenProgress(null);
    }
  };

  const handleSelectIconFromPhone = (iconId: string) => {
    setSelectedIconId(iconId);
    setActiveTab('icons');
    setMobilePreviewOpen(false);
  };

  const includedIconsCount = activeTheme
    ? activeTheme.icons.filter((i) => i.included).length
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F8] text-[#111113]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 bg-white/92 backdrop-blur-md border-b border-[#E6E6EA]">
        <div className="max-w-[1320px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('library')}
            className="font-display text-lg font-extrabold tracking-tight text-[#111113] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ThemeDock
          </button>

          {/* Zone 2: 4 clean single-line text nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64646E]">
            {(
              [
                { id: 'library', label: 'Thư viện Drive' },
                { id: 'icons', label: 'Tùy chỉnh Icon' },
                { id: 'wallpapers', label: 'Hình nền' },
                { id: 'guide', label: 'Hướng dẫn cài' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === item.id
                    ? 'text-[#111113] border-[#0A66FF]'
                    : 'border-transparent hover:text-[#111113]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            {needsAuth && !activeTheme ? (
              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="h-9 px-4 rounded-xl bg-[#0A66FF] hover:bg-[#0055E0] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isLoggingIn ? 'Đang kết nối...' : 'Kết nối Drive'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleInstallProfile}
                disabled={includedIconsCount === 0 || isGeneratingProfile}
                className="h-9 px-4 rounded-xl bg-[#0A66FF] hover:bg-[#0055E0] disabled:bg-[#E4E4E7] disabled:text-[#8E8E98] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                Cài lên iPhone
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Responsive 2-Column Studio Workspace */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-8 items-start">
          {/* Left / Main Workspace View */}
          <div className="min-w-0">
            {activeTab === 'library' && (
              <ThemeLibraryView
                user={user}
                needsAuth={needsAuth}
                isLoggingIn={isLoggingIn}
                onLogin={handleLogin}
                onLogout={handleLogout}
                driveUrlInput={driveUrlInput}
                onDriveUrlInputChange={setDriveUrlInput}
                onLoadDriveUrl={handleLoadDriveUrl}
                onRefreshDrive={handleRefreshDrive}
                breadcrumbs={breadcrumbs}
                onNavigateBreadcrumb={handleNavigateBreadcrumb}
                isScanningDrive={isScanningDrive}
                driveError={driveError}
                themes={themes}
                activeThemeId={activeThemeId}
                onSelectTheme={handleSelectTheme}
                onOpenFolderAsDirectory={handleOpenFolderAsDirectory}
                onImportLocalFiles={handleImportLocalFiles}
                loadingProgress={loadingProgress}
              />
            )}

            {activeTab === 'icons' && (
              <IconMapperView
                themeName={activeTheme?.name || ''}
                icons={activeTheme?.icons || []}
                selectedIconId={selectedIconId}
                onSelectIcon={setSelectedIconId}
                onUpdateIcon={handleUpdateIcon}
                onRemoveIcon={handleRemoveIcon}
                onToggleAll={handleToggleAllIcons}
                onAddLocalIcons={handleAddLocalIcons}
                profileSettings={profileSettings}
                onUpdateProfileSettings={(patch) =>
                  setProfileSettings((prev) => ({ ...prev, ...patch }))
                }
              />
            )}

            {activeTab === 'wallpapers' && (
              <WallpaperStudioView
                themeName={activeTheme?.name || ''}
                wallpapers={activeTheme?.wallpapers || []}
                activeHomeWallpaperId={activeHomeWallpaper?.id || null}
                activeLockWallpaperId={activeLockWallpaper?.id || null}
                onSetHomeWallpaper={setHomeWallpaperId}
                onSetLockWallpaper={setLockWallpaperId}
                onDownloadWallpaper={handleDownloadWallpaper}
                onAddLocalWallpapers={handleAddLocalWallpapers}
              />
            )}

            {activeTab === 'guide' && <InstallGuideView />}
          </div>

          {/* Right Sticky Column: Live iPhone 16 Pro Preview (Desktop) */}
          <aside className="hidden lg:block sticky top-20">
            <div className="bg-white border border-[#E6E6EA] rounded-2xl p-6">
              <IPhonePreview
                themeName={activeTheme?.name || ''}
                icons={activeTheme?.icons || []}
                homeWallpaper={activeHomeWallpaper}
                lockWallpaper={activeLockWallpaper}
                selectedIconId={selectedIconId}
                onSelectIcon={handleSelectIconFromPhone}
                onInstallClick={handleInstallProfile}
                isGenerating={isGeneratingProfile}
              />
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Floating Preview Trigger (visible < lg when a theme is loaded) */}
      {activeTheme && !mobilePreviewOpen && (
        <button
          type="button"
          onClick={() => setMobilePreviewOpen(true)}
          className="lg:hidden fixed right-4 bottom-20 z-30 h-11 px-4 rounded-full bg-[#111113] text-white text-xs font-semibold shadow-lg inline-flex items-center gap-2 cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          <span>Xem mô phỏng iPhone</span>
        </button>
      )}

      {/* Mobile iPhone Preview Sheet */}
      {mobilePreviewOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center"
          onClick={() => setMobilePreviewOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 pb-8 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base font-bold text-[#111113]">
                Xem trước trên iPhone
              </h3>
              <button
                type="button"
                onClick={() => setMobilePreviewOpen(false)}
                aria-label="Đóng xem trước"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#64646E] hover:bg-[#F2F2F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <IPhonePreview
              themeName={activeTheme?.name || ''}
              icons={activeTheme?.icons || []}
              homeWallpaper={activeHomeWallpaper}
              lockWallpaper={activeLockWallpaper}
              selectedIconId={selectedIconId}
              onSelectIcon={handleSelectIconFromPhone}
              onInstallClick={() => {
                setMobilePreviewOpen(false);
                handleInstallProfile();
              }}
              isGenerating={isGeneratingProfile}
            />
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Tab Bar (Compact <= 15% mobile height) */}
      <nav
        aria-label="Điều hướng chính"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E6EA] pb-safe"
      >
        <div className="grid grid-cols-4 h-14">
          {(
            [
              { id: 'library', label: 'Thư viện', Icon: FolderOpen },
              { id: 'icons', label: 'Biểu tượng', Icon: SlidersHorizontal },
              { id: 'wallpapers', label: 'Hình nền', Icon: ImageIcon },
              { id: 'guide', label: 'Hướng dẫn', Icon: BookOpen },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer ${
                  active ? 'text-[#0A66FF]' : 'text-[#64646E]'
                }`}
              >
                <Icon className="w-[20px] h-[20px] stroke-[2]" />
                <span className="text-[10px] font-medium tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Install & QR Modal */}
      <InstallModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        themeName={profileSettings.displayName || activeTheme?.name || 'iPhone Theme'}
        isGenerating={isGeneratingProfile}
        progress={genProgress}
        error={genError}
        payload={generatedPayload}
        onDirectXmlDownload={() => {
          if (generatedPayload) {
            triggerDirectFileDownload(
              generatedPayload.xml,
              generatedPayload.filename,
              'application/x-apple-aspen-config'
            );
          }
        }}
        activeHomeWallpaper={activeHomeWallpaper}
        onDownloadWallpaper={handleDownloadWallpaper}
      />
    </div>
  );
}
