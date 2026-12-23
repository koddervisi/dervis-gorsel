export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  demoBtn: string;
  downloadZip: string;
  clearAll: string;
  heroTitleA: string;
  heroTitleAccent: string;
  heroSub: string;
  dropTitle: string;
  dropSub: string;
  selectFiles: string;
  loadDemoHero: string;
  statsOriginal: string;
  statsConverted: string;
  statsSaved: string;
  statsFiles: string;
  panelTitle: string;
  presetsLabel: string;
  presetEdevlet: string;
  presetEdevletSub: string;
  presetWhatsapp: string;
  presetWhatsappSub: string;
  presetHq: string;
  presetHqSub: string;
  presetWebp: string;
  presetWebpSub: string;
  formatLabel: string;
  targetKbLabel: string;
  targetKbUnlimited: string;
  maxWidthLabel: string;
  keepOriginalWidth: string;
  convertBtn: string;
  convertingBtn: string;
  readyBanner: string;
  downloadSingle: string;
  addMore: string;
  statusPending: string;
  statusDone: string;
  statusWorking: string;
  heicTag: string;
  zipFilename: string;
  privacyFoot: string;
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş Görsel',
    appSubtitle: 'Toplu HEIC & Fotoğraf Çevirici',
    privacyBadge: '0 Byte Sunucuya Gider · %100 Tarayıcı İçi',
    demoBtn: '12 Demo Foto',
    downloadZip: 'ZIP İndir',
    clearAll: 'Temizle',
    heroTitleA: 'Açılmayan HEIC ve 50 Fotoğrafı',
    heroTitleAccent: 'Tek Tıkla Küçült & Çevir',
    heroSub:
      'iPhone HEIC, WebP ve PNG fotoğraflarını internete yüklemeden JPG/WebP yap, e-Devlet ve WhatsApp boyutuna saniyeler içinde indir.',
    dropTitle: 'Fotoğrafları sürükle bırak veya seç',
    dropSub: 'HEIC, HEIF, PNG, JPG, WebP · Sınırsız dosya · 0 Byte sunucu',
    selectFiles: 'Fotoğraf Seç',
    loadDemoHero: '12 Demo HEIC/Foto Yükle',
    statsOriginal: 'ORİJİNAL TOPLAM',
    statsConverted: 'YENİ BOYUT',
    statsSaved: 'TASARRUF',
    statsFiles: 'DOSYA',
    panelTitle: 'Dönüşüm Ayarları',
    presetsLabel: 'HIZLI HEDEFLER',
    presetEdevlet: 'e-Devlet / Başvuru',
    presetEdevletSub: 'Max 200 KB · JPG',
    presetWhatsapp: 'WhatsApp / Hızlı',
    presetWhatsappSub: 'Max 500 KB · JPG',
    presetHq: 'Yüksek Kalite JPG',
    presetHqSub: '%86 kalite · Net baskı',
    presetWebp: 'Hafif WebP',
    presetWebpSub: 'Web & blog için ultra hafif',
    formatLabel: 'ÇIKTI FORMATI',
    targetKbLabel: 'Hedef Boyut Limiti',
    targetKbUnlimited: 'Serbest (%86 Kalite)',
    maxWidthLabel: 'Maksimum Genişlik',
    keepOriginalWidth: 'Orijinal',
    convertBtn: 'Tümünü Çevir & Küçült',
    convertingBtn: 'İşleniyor...',
    readyBanner: 'Tüm fotoğraflar hazır — %100 tarayıcıda dönüştürüldü!',
    downloadSingle: 'İndir',
    addMore: 'Ekle',
    statusPending: 'Bekliyor',
    statusDone: 'Hazır',
    statusWorking: 'Çevriliyor',
    heicTag: 'HEIC → JPG',
    zipFilename: 'dervis-gorsel-toplu.zip',
    privacyFoot: 'Fotoğrafların cihazından çıkmaz · Sınırsız, üyeliksiz, filigransız',
  },
  en: {
    appName: 'Dervis Image',
    appSubtitle: 'Batch HEIC & Photo Converter',
    privacyBadge: '0 Bytes Uploaded · 100% In-Browser',
    demoBtn: '12 Demo Photos',
    downloadZip: 'Download ZIP',
    clearAll: 'Clear',
    heroTitleA: 'Convert HEIC & 50 Photos',
    heroTitleAccent: 'In One Click — Zero Upload',
    heroSub:
      'Turn iPhone HEIC, WebP, and PNG photos into crisp JPG/WebP and hit exact KB size limits locally with zero daily caps.',
    dropTitle: 'Drag & drop photos or browse',
    dropSub: 'HEIC, HEIF, PNG, JPG, WebP · Unlimited batch · 0 bytes uploaded',
    selectFiles: 'Select Photos',
    loadDemoHero: 'Load 12 Demo HEIC/Photos',
    statsOriginal: 'ORIGINAL TOTAL',
    statsConverted: 'NEW SIZE',
    statsSaved: 'SAVED',
    statsFiles: 'FILES',
    panelTitle: 'Conversion Controls',
    presetsLabel: 'QUICK PRESETS',
    presetEdevlet: 'Gov / Form Upload',
    presetEdevletSub: 'Max 200 KB · JPG',
    presetWhatsapp: 'WhatsApp / Fast',
    presetWhatsappSub: 'Max 500 KB · JPG',
    presetHq: 'High Quality JPG',
    presetHqSub: '86% quality · Crisp print',
    presetWebp: 'Lightweight WebP',
    presetWebpSub: 'Ultra-small for web',
    formatLabel: 'OUTPUT FORMAT',
    targetKbLabel: 'Target Size Cap',
    targetKbUnlimited: 'Auto (86% Quality)',
    maxWidthLabel: 'Max Width',
    keepOriginalWidth: 'Original',
    convertBtn: 'Convert & Compress All',
    convertingBtn: 'Processing...',
    readyBanner: 'All photos ready — converted 100% locally in your browser!',
    downloadSingle: 'Save',
    addMore: 'Add',
    statusPending: 'Ready',
    statusDone: 'Done',
    statusWorking: 'Working',
    heicTag: 'HEIC → JPG',
    zipFilename: 'dervis-image-batch.zip',
    privacyFoot: 'Photos never leave your device · Unlimited, no login, no watermark',
  },
};

export function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const saved = localStorage.getItem('dervis-gorsel-lang');
    if (saved === 'en' || saved === 'tr') return saved;
  } catch {
    // ignore storage errors
  }
  return 'tr';
}
