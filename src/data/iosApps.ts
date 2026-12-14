import { IosAppCatalogItem } from '../types/theme';

export const IOS_APP_CATALOG: IosAppCatalogItem[] = [
  // iOS System Apps
  {
    id: 'phone',
    name: 'Điện thoại',
    bundleId: 'com.apple.mobilephone',
    urlScheme: 'tel://',
    category: 'system',
    keywords: ['phone', 'call', 'dien thoai', 'dienthoai', 'goi', 'telephone', 'mobilephone'],
  },
  {
    id: 'messages',
    name: 'Tin nhắn',
    bundleId: 'com.apple.MobileSMS',
    urlScheme: 'sms://',
    category: 'system',
    keywords: ['message', 'messages', 'imessage', 'sms', 'tin nhan', 'tinnhan', 'mobilesms'],
  },
  {
    id: 'safari',
    name: 'Safari',
    bundleId: 'com.apple.mobilesafari',
    urlScheme: 'https://www.apple.com',
    category: 'system',
    keywords: ['safari', 'browser', 'web', 'trinh duyet', 'mobilesafari'],
  },
  {
    id: 'camera',
    name: 'Camera',
    bundleId: 'com.apple.camera',
    urlScheme: 'camera://',
    category: 'system',
    keywords: ['camera', 'may anh', 'mayanh', 'chup anh'],
  },
  {
    id: 'photos',
    name: 'Ảnh',
    bundleId: 'com.apple.mobileslideshow',
    urlScheme: 'photos-redirect://',
    category: 'system',
    keywords: ['photo', 'photos', 'anh', 'gallery', 'thu vien', 'album', 'mobileslideshow'],
  },
  {
    id: 'settings',
    name: 'Cài đặt',
    bundleId: 'com.apple.Preferences',
    urlScheme: 'App-Prefs://',
    category: 'system',
    keywords: ['setting', 'settings', 'cai dat', 'caidat', 'preferences', 'config'],
  },
  {
    id: 'appstore',
    name: 'App Store',
    bundleId: 'com.apple.AppStore',
    urlScheme: 'itms-apps://',
    category: 'system',
    keywords: ['appstore', 'app store', 'store', 'cua hang'],
  },
  {
    id: 'mail',
    name: 'Mail',
    bundleId: 'com.apple.mobilemail',
    urlScheme: 'message://',
    category: 'system',
    keywords: ['mail', 'apple mail', 'email', 'thu', 'mobilemail'],
  },
  {
    id: 'calendar',
    name: 'Lịch',
    bundleId: 'com.apple.mobilecal',
    urlScheme: 'calshow://',
    category: 'system',
    keywords: ['calendar', 'lich', 'cal', 'mobilecal'],
  },
  {
    id: 'clock',
    name: 'Đồng hồ',
    bundleId: 'com.apple.mobiletimer',
    urlScheme: 'clock-alarm://',
    category: 'system',
    keywords: ['clock', 'dong ho', 'dongho', 'alarm', 'timer', 'mobiletimer'],
  },
  {
    id: 'notes',
    name: 'Ghi chú',
    bundleId: 'com.apple.mobilenotes',
    urlScheme: 'mobilenotes://',
    category: 'system',
    keywords: ['note', 'notes', 'ghi chu', 'ghichu', 'mobilenotes'],
  },
  {
    id: 'weather',
    name: 'Thời tiết',
    bundleId: 'com.apple.weather',
    urlScheme: 'weather://',
    category: 'system',
    keywords: ['weather', 'thoi tiet', 'thoitiet'],
  },
  {
    id: 'maps',
    name: 'Bản đồ',
    bundleId: 'com.apple.Maps',
    urlScheme: 'maps://',
    category: 'system',
    keywords: ['apple maps', 'maps', 'ban do', 'bando', 'map'],
  },
  {
    id: 'calculator',
    name: 'Máy tính',
    bundleId: 'com.apple.calculator',
    urlScheme: 'calc://',
    category: 'system',
    keywords: ['calculator', 'calc', 'may tinh', 'maytinh'],
  },
  {
    id: 'music',
    name: 'Nhạc',
    bundleId: 'com.apple.Music',
    urlScheme: 'music://',
    category: 'media',
    keywords: ['music', 'apple music', 'nhac', 'am nhac'],
  },
  {
    id: 'facetime',
    name: 'FaceTime',
    bundleId: 'com.apple.facetime',
    urlScheme: 'facetime://',
    category: 'system',
    keywords: ['facetime', 'face time', 'video call'],
  },
  {
    id: 'contacts',
    name: 'Danh bạ',
    bundleId: 'com.apple.MobileAddressBook',
    urlScheme: 'contacts://',
    category: 'system',
    keywords: ['contact', 'contacts', 'danh ba', 'danhba', 'addressbook'],
  },
  {
    id: 'files',
    name: 'Tệp',
    bundleId: 'com.apple.DocumentsApp',
    urlScheme: 'shareddocuments://',
    category: 'system',
    keywords: ['file', 'files', 'tep', 'folder', 'documents'],
  },
  {
    id: 'reminders',
    name: 'Lời nhắc',
    bundleId: 'com.apple.reminders',
    urlScheme: 'x-apple-reminderkit://',
    category: 'system',
    keywords: ['reminder', 'reminders', 'loi nhac', 'loinhac'],
  },
  {
    id: 'health',
    name: 'Sức khỏe',
    bundleId: 'com.apple.Health',
    urlScheme: 'x-apple-health://',
    category: 'system',
    keywords: ['health', 'suc khoe', 'suckhoe', 'fitness'],
  },
  {
    id: 'wallet',
    name: 'Ví',
    bundleId: 'com.apple.Passbook',
    urlScheme: 'shoebox://',
    category: 'system',
    keywords: ['wallet', 'vi', 'apple pay', 'passbook'],
  },
  {
    id: 'shortcuts',
    name: 'Phím tắt',
    bundleId: 'com.apple.shortcuts',
    urlScheme: 'shortcuts://',
    category: 'system',
    keywords: ['shortcut', 'shortcuts', 'phim tat', 'phimtat'],
  },
  {
    id: 'compass',
    name: 'La bàn',
    bundleId: 'com.apple.compass',
    urlScheme: 'compass://',
    category: 'system',
    keywords: ['compass', 'la ban', 'laban'],
  },
  {
    id: 'books',
    name: 'Sách',
    bundleId: 'com.apple.iBooks',
    urlScheme: 'ibooks://',
    category: 'system',
    keywords: ['book', 'books', 'ibooks', 'sach'],
  },
  {
    id: 'voicememos',
    name: 'Ghi âm',
    bundleId: 'com.apple.VoiceMemos',
    urlScheme: 'voicememos://',
    category: 'system',
    keywords: ['voice', 'voicememo', 'voicememos', 'ghi am', 'ghiam', 'record'],
  },
  {
    id: 'translate',
    name: 'Dịch thuật',
    bundleId: 'com.apple.Translate',
    urlScheme: 'translate://',
    category: 'system',
    keywords: ['translate', 'dich', 'dich thuat'],
  },
  {
    id: 'findmy',
    name: 'Tìm',
    bundleId: 'com.apple.findmy',
    urlScheme: 'findmy://',
    category: 'system',
    keywords: ['findmy', 'find my', 'tim', 'locator'],
  },
  {
    id: 'podcasts',
    name: 'Podcasts',
    bundleId: 'com.apple.podcasts',
    urlScheme: 'podcasts://',
    category: 'media',
    keywords: ['podcast', 'podcasts'],
  },
  {
    id: 'stocks',
    name: 'Chứng khoán',
    bundleId: 'com.apple.stocks',
    urlScheme: 'stocks://',
    category: 'finance',
    keywords: ['stock', 'stocks', 'chung khoan'],
  },
  {
    id: 'home',
    name: 'Nhà',
    bundleId: 'com.apple.Home',
    urlScheme: 'com.apple.home://',
    category: 'system',
    keywords: ['homekit', 'apple home', 'nha'],
  },

  // Social & Messaging (Popular in Vietnam & Global)
  {
    id: 'zalo',
    name: 'Zalo',
    bundleId: 'vn.com.vng.zingalo',
    urlScheme: 'zalo://',
    category: 'social',
    keywords: ['zalo', 'zingalo'],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    bundleId: 'com.facebook.Facebook',
    urlScheme: 'fb://',
    category: 'social',
    keywords: ['facebook', 'fb'],
  },
  {
    id: 'messenger',
    name: 'Messenger',
    bundleId: 'com.facebook.Messenger',
    urlScheme: 'fb-messenger://',
    category: 'social',
    keywords: ['messenger', 'mess', 'fb messenger'],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    bundleId: 'com.burbn.instagram',
    urlScheme: 'instagram://',
    category: 'social',
    keywords: ['instagram', 'insta', 'ig'],
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    bundleId: 'com.zhiliaoapp.musically',
    urlScheme: 'snssdk1233://',
    category: 'social',
    keywords: ['tiktok', 'tik tok', 'douyin'],
  },
  {
    id: 'threads',
    name: 'Threads',
    bundleId: 'com.burbn.barcelona',
    urlScheme: 'barcelona://',
    category: 'social',
    keywords: ['threads', 'thread'],
  },
  {
    id: 'telegram',
    name: 'Telegram',
    bundleId: 'ph.telegra.Telegraph',
    urlScheme: 'tg://',
    category: 'social',
    keywords: ['telegram', 'tele', 'tg'],
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    bundleId: 'com.atebits.Tweetie2',
    urlScheme: 'twitter://',
    category: 'social',
    keywords: ['twitter', 'x', 'tweet'],
  },
  {
    id: 'discord',
    name: 'Discord',
    bundleId: 'com.hammerandchisel.discord',
    urlScheme: 'discord://',
    category: 'social',
    keywords: ['discord'],
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    bundleId: 'net.whatsapp.WhatsApp',
    urlScheme: 'whatsapp://',
    category: 'social',
    keywords: ['whatsapp', 'whats app'],
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    bundleId: 'com.toyopagroup.picaboo',
    urlScheme: 'snapchat://',
    category: 'social',
    keywords: ['snapchat', 'snap'],
  },
  {
    id: 'locket',
    name: 'Locket',
    bundleId: 'com.locket.Locket',
    urlScheme: 'locket://',
    category: 'social',
    keywords: ['locket'],
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    bundleId: 'pinterest',
    urlScheme: 'pinterest://',
    category: 'social',
    keywords: ['pinterest', 'pin'],
  },
  {
    id: 'reddit',
    name: 'Reddit',
    bundleId: 'com.reddit.Reddit',
    urlScheme: 'reddit://',
    category: 'social',
    keywords: ['reddit'],
  },

  // Media & Entertainment
  {
    id: 'youtube',
    name: 'YouTube',
    bundleId: 'com.google.ios.youtube',
    urlScheme: 'youtube://',
    category: 'media',
    keywords: ['youtube', 'ytb', 'yt'],
  },
  {
    id: 'spotify',
    name: 'Spotify',
    bundleId: 'com.spotify.client',
    urlScheme: 'spotify://',
    category: 'media',
    keywords: ['spotify'],
  },
  {
    id: 'netflix',
    name: 'Netflix',
    bundleId: 'com.netflix.Netflix',
    urlScheme: 'nflx://',
    category: 'media',
    keywords: ['netflix'],
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    bundleId: 'com.soundcloud.TouchApp',
    urlScheme: 'soundcloud://',
    category: 'media',
    keywords: ['soundcloud'],
  },
  {
    id: 'zingmp3',
    name: 'Zing MP3',
    bundleId: 'vn.com.vng.zingmp3',
    urlScheme: 'zingmp3://',
    category: 'media',
    keywords: ['zingmp3', 'zing mp3', 'zing'],
  },
  {
    id: 'capcut',
    name: 'CapCut',
    bundleId: 'com.lemon.lvoverseas',
    urlScheme: 'capcut://',
    category: 'media',
    keywords: ['capcut', 'cap cut'],
  },
  {
    id: 'canva',
    name: 'Canva',
    bundleId: 'com.canva.canvaeditor',
    urlScheme: 'canva://',
    category: 'media',
    keywords: ['canva'],
  },
  {
    id: 'lightroom',
    name: 'Lightroom',
    bundleId: 'com.adobe.lrmobilephone',
    urlScheme: 'lightroom://',
    category: 'media',
    keywords: ['lightroom', 'lr', 'adobe'],
  },

  // Google & Utilities
  {
    id: 'chrome',
    name: 'Chrome',
    bundleId: 'com.google.chrome.ios',
    urlScheme: 'googlechrome://',
    category: 'utility',
    keywords: ['chrome', 'google chrome'],
  },
  {
    id: 'gmail',
    name: 'Gmail',
    bundleId: 'com.google.Gmail',
    urlScheme: 'googlegmail://',
    category: 'utility',
    keywords: ['gmail', 'google mail'],
  },
  {
    id: 'googlemaps',
    name: 'Google Maps',
    bundleId: 'com.google.Maps',
    urlScheme: 'comgooglemaps://',
    category: 'utility',
    keywords: ['google maps', 'googlemaps', 'gmaps', 'gg maps'],
  },
  {
    id: 'googledrive',
    name: 'Google Drive',
    bundleId: 'com.google.Drive',
    urlScheme: 'googledrive://',
    category: 'utility',
    keywords: ['drive', 'google drive', 'gdrive'],
  },
  {
    id: 'googlephotos',
    name: 'Google Photos',
    bundleId: 'com.google.photos',
    urlScheme: 'googlephotos://',
    category: 'utility',
    keywords: ['google photos', 'gphotos'],
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    bundleId: 'com.openai.chat',
    urlScheme: 'chatgpt://',
    category: 'utility',
    keywords: ['chatgpt', 'openai', 'gpt'],
  },
  {
    id: 'notion',
    name: 'Notion',
    bundleId: 'notion.id',
    urlScheme: 'notion://',
    category: 'utility',
    keywords: ['notion'],
  },
  {
    id: 'duolingo',
    name: 'Duolingo',
    bundleId: 'com.duolingo.DuolingoMobile',
    urlScheme: 'duolingo://',
    category: 'utility',
    keywords: ['duolingo', 'duo'],
  },

  // Shopping, Ride & Finance (Vietnam)
  {
    id: 'shopee',
    name: 'Shopee',
    bundleId: 'com.beeasy.shopee.vn',
    urlScheme: 'shopeevn://',
    category: 'finance',
    keywords: ['shopee', 'shope'],
  },
  {
    id: 'lazada',
    name: 'Lazada',
    bundleId: 'com.lazada.Lazada',
    urlScheme: 'lazada://',
    category: 'finance',
    keywords: ['lazada'],
  },
  {
    id: 'grab',
    name: 'Grab',
    bundleId: 'com.grabtaxi.iphone',
    urlScheme: 'grab://',
    category: 'utility',
    keywords: ['grab', 'grabfood'],
  },
  {
    id: 'momo',
    name: 'MoMo',
    bundleId: 'com.mservice.com.vn.MoMoTransfer',
    urlScheme: 'momo://',
    category: 'finance',
    keywords: ['momo', 'vi momo'],
  },
  {
    id: 'zalopay',
    name: 'ZaloPay',
    bundleId: 'vn.com.vng.zalopay',
    urlScheme: 'zalopay://',
    category: 'finance',
    keywords: ['zalopay', 'zalo pay'],
  },
  {
    id: 'vietcombank',
    name: 'VCB Digibank',
    bundleId: 'com.vnpay.Vietcombank',
    urlScheme: 'vcbdigibank://',
    category: 'finance',
    keywords: ['vietcombank', 'vcb', 'digibank'],
  },
  {
    id: 'mbbank',
    name: 'MB Bank',
    bundleId: 'com.mbmobile',
    urlScheme: 'mbbank://',
    category: 'finance',
    keywords: ['mbbank', 'mb bank', 'mb'],
  },
  {
    id: 'techcombank',
    name: 'Techcombank',
    bundleId: 'vn.com.techcombank.bb.app',
    urlScheme: 'techcombank://',
    category: 'finance',
    keywords: ['techcombank', 'tcb'],
  },
  {
    id: 'bidv',
    name: 'BIDV SmartBanking',
    bundleId: 'com.vnpay.bidv',
    urlScheme: 'bidvsmartbanking://',
    category: 'finance',
    keywords: ['bidv'],
  },
  {
    id: 'tpbank',
    name: 'TPBank',
    bundleId: 'com.tpb.mb.gprsandroid',
    urlScheme: 'tpbank://',
    category: 'finance',
    keywords: ['tpbank', 'tp bank'],
  },
  {
    id: 'acb',
    name: 'ACB ONE',
    bundleId: 'mobile.acb.com.vn',
    urlScheme: 'acbone://',
    category: 'finance',
    keywords: ['acb', 'acb one'],
  },

  // Games
  {
    id: 'lienquan',
    name: 'Liên Quân Mobile',
    bundleId: 'com.garena.game.kgvn',
    urlScheme: 'kgvn://',
    category: 'game',
    keywords: ['lien quan', 'lienquan', 'aov', 'lq'],
  },
  {
    id: 'pubg',
    name: 'PUBG Mobile',
    bundleId: 'com.vng.pubgmobile',
    urlScheme: 'pubgmobile://',
    category: 'game',
    keywords: ['pubg', 'pubgm'],
  },
  {
    id: 'genshin',
    name: 'Genshin Impact',
    bundleId: 'com.miHoYo.GenshinImpact',
    urlScheme: 'genshinimpact://',
    category: 'game',
    keywords: ['genshin'],
  },
  {
    id: 'roblox',
    name: 'Roblox',
    bundleId: 'com.roblox.robloxmobile',
    urlScheme: 'robloxmobile://',
    category: 'game',
    keywords: ['roblox'],
  },
];

function normalizeToken(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function stripFileExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

export function matchIosAppByFilename(filename: string): IosAppCatalogItem | null {
  const clean = normalizeToken(filename);
  if (!clean) return null;

  // 1. Exact keyword match first
  for (const app of IOS_APP_CATALOG) {
    for (const kw of app.keywords) {
      if (clean === kw) {
        return app;
      }
    }
  }

  // 2. Word-boundary / token match (prefer longer keywords to avoid "x" matching "text")
  const tokens = clean.split(' ').filter(Boolean);
  let bestMatch: { app: IosAppCatalogItem; score: number } | null = null;

  for (const app of IOS_APP_CATALOG) {
    for (const kw of app.keywords) {
      if (kw.length <= 2) {
        if (tokens.includes(kw)) {
          const score = kw.length + 5;
          if (!bestMatch || score > bestMatch.score) {
            bestMatch = { app, score };
          }
        }
        continue;
      }

      if (clean.includes(kw)) {
        const score = kw.length + (tokens.includes(kw) ? 10 : 0);
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { app, score };
        }
      }
    }
  }

  return bestMatch ? bestMatch.app : null;
}

export function findIosAppByBundleId(bundleId: string): IosAppCatalogItem | undefined {
  if (!bundleId) return undefined;
  return IOS_APP_CATALOG.find((app) => app.bundleId.toLowerCase() === bundleId.toLowerCase());
}
