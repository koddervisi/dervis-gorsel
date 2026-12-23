export type OutputFormat = 'image/jpeg' | 'image/webp' | 'image/png';

export type PresetId = 'edevlet' | 'whatsapp' | 'hq' | 'webp';

export interface BatchSettings {
  preset: PresetId;
  format: OutputFormat;
  targetKb: number; // 0 means quality-based (no hard KB ceiling)
  quality: number; // 0.35..0.95
  maxWidth: number; // 0 means keep original
}

export interface PhotoItem {
  id: string;
  name: string;
  sourceExt: string;
  isHeic: boolean;
  originalBytes: number;
  width: number;
  height: number;
  previewUrl: string;
  file?: File;
  sourceCanvas?: HTMLCanvasElement;
  status: 'pending' | 'working' | 'done' | 'error';
  outputBlob?: Blob;
  outputBytes?: number;
  outputName?: string;
  errorMsg?: string;
}

export const PRESET_CONFIGS: Record<PresetId, BatchSettings> = {
  edevlet: { preset: 'edevlet', format: 'image/jpeg', targetKb: 180, quality: 0.82, maxWidth: 1280 },
  whatsapp: { preset: 'whatsapp', format: 'image/jpeg', targetKb: 450, quality: 0.84, maxWidth: 1600 },
  hq: { preset: 'hq', format: 'image/jpeg', targetKb: 0, quality: 0.86, maxWidth: 0 },
  webp: { preset: 'webp', format: 'image/webp', targetKb: 250, quality: 0.82, maxWidth: 1600 },
};

export function extensionForFormat(fmt: OutputFormat): string {
  if (fmt === 'image/webp') return 'webp';
  if (fmt === 'image/png') return 'png';
  return 'jpg';
}

export function buildOutputFilename(originalName: string, fmt: OutputFormat): string {
  const stem = originalName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-çğıöşüÇĞİÖŞÜ]+/g, '-').replace(/^-|-$/g, '') || 'gorsel';
  return `${stem}.${extensionForFormat(fmt)}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function calcSavingsPct(originalBytes: number, newBytes: number): number {
  if (originalBytes <= 0 || newBytes >= originalBytes) return 0;
  return Math.round(((originalBytes - newBytes) / originalBytes) * 100);
}

export function isHeicFilename(name: string, mime = ''): boolean {
  const lower = name.toLowerCase();
  return lower.endsWith('.heic') || lower.endsWith('.heif') || mime.includes('heic') || mime.includes('heif');
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: OutputFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Canvas encoding failed'))),
      mime,
      mime === 'image/png' ? undefined : Math.max(0.15, Math.min(0.98, quality)),
    );
  });
}

function scaleCanvas(src: HTMLCanvasElement, maxWidth: number): HTMLCanvasElement {
  if (!maxWidth || src.width <= maxWidth) return src;
  const ratio = maxWidth / src.width;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(src.width * ratio));
  c.height = Math.max(1, Math.round(src.height * ratio));
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

export async function decodeFileToCanvas(file: File): Promise<{ canvas: HTMLCanvasElement; previewUrl: string }> {
  let blob: Blob = file;
  if (isHeicFilename(file.name, file.type)) {
    const mod = await import('heic2any');
    const heic2any = mod.default;
    const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
    blob = Array.isArray(converted) ? converted[0] : converted;
  }
  const url = URL.createObjectURL(blob);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Image decode failed'));
    el.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || 1200;
  canvas.height = img.naturalHeight || 900;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  return { canvas, previewUrl: url };
}

export async function convertPhotoCanvas(
  srcCanvas: HTMLCanvasElement,
  settings: BatchSettings,
): Promise<Blob> {
  let working = scaleCanvas(srcCanvas, settings.maxWidth);
  if (settings.format === 'image/png' || settings.targetKb <= 0) {
    return canvasToBlob(working, settings.format, settings.quality);
  }

  const targetBytes = settings.targetKb * 1024;
  let best = await canvasToBlob(working, settings.format, settings.quality);
  if (best.size <= targetBytes) return best;

  // Binary search quality between 0.22 and settings.quality
  let lo = 0.22;
  let hi = settings.quality;
  for (let i = 0; i < 6; i++) {
    const mid = (lo + hi) / 2;
    const candidate = await canvasToBlob(working, settings.format, mid);
    if (candidate.size <= targetBytes) {
      best = candidate;
      lo = mid;
    } else {
      best = candidate;
      hi = mid;
    }
  }

  // If still above target, gently downscale once and encode
  if (best.size > targetBytes && working.width > 720) {
    const scaleFactor = Math.max(0.55, Math.sqrt(targetBytes / best.size));
    working = scaleCanvas(working, Math.round(working.width * scaleFactor));
    best = await canvasToBlob(working, settings.format, 0.72);
  }
  return best;
}

export function generateDemoPhotoBatch(lang: 'tr' | 'en'): PhotoItem[] {
  const specs = lang === 'tr'
    ? [
        { name: 'IMG_4021.HEIC', ext: 'HEIC', origBytes: 3_420_000, c1: '#1E3A8A', c2: '#F59E0B', tag: 'iPhone 15 · Kapadokya' },
        { name: 'edevlet_vesikalik.HEIC', ext: 'HEIC', origBytes: 2_890_000, c1: '#065F46', c2: '#34D399', tag: 'e-Devlet Başvuru' },
        { name: 'kimlik_belge_on.HEIC', ext: 'HEIC', origBytes: 2_650_000, c1: '#312E81', c2: '#818CF8', tag: 'Resmi Evrak' },
        { name: 'tatil_gunbatimi.HEIC', ext: 'HEIC', origBytes: 3_180_000, c1: '#7C2D12', c2: '#FB923C', tag: 'iPhone · Gün Batımı' },
        { name: 'urun_katalog_01.PNG', ext: 'PNG', origBytes: 2_540_000, c1: '#134E4A', c2: '#2DD4BF', tag: 'E-Ticaret Ürün' },
        { name: 'aile_bayram.HEIC', ext: 'HEIC', origBytes: 2_980_000, c1: '#581C87', c2: '#E879F9', tag: 'Aile Fotoğrafı' },
        { name: 'arac_ruhsat.HEIC', ext: 'HEIC', origBytes: 2_310_000, c1: '#1E293B', c2: '#38BDF8', tag: 'Ruhsat & Sigorta' },
        { name: 'tapu_tarama.PNG', ext: 'PNG', origBytes: 2_470_000, c1: '#3F6212', c2: '#A3E635', tag: 'Belediye / Tapu' },
        { name: 'fatura_mart.WEBP', ext: 'WEBP', origBytes: 1_960_000, c1: '#831843', c2: '#FB7185', tag: 'Muhasebe Fişi' },
        { name: 'okul_kayit.HEIC', ext: 'HEIC', origBytes: 2_120_000, c1: '#164E63', c2: '#22D3EE', tag: 'Okul Kayıt Foto' },
        { name: 'dukkan_vitrin.HEIC', ext: 'HEIC', origBytes: 2_760_000, c1: '#78350F', c2: '#FBBF24', tag: 'İşletme Vitrin' },
        { name: 'sahil_manzara.PNG', ext: 'PNG', origBytes: 2_610_000, c1: '#0F172A', c2: '#60A5FA', tag: '4K Manzara' },
      ]
    : [
        { name: 'IMG_4021.HEIC', ext: 'HEIC', origBytes: 3_420_000, c1: '#1E3A8A', c2: '#F59E0B', tag: 'iPhone 15 · Sunset' },
        { name: 'passport_headshot.HEIC', ext: 'HEIC', origBytes: 2_890_000, c1: '#065F46', c2: '#34D399', tag: 'Portal Application' },
        { name: 'id_scan_front.HEIC', ext: 'HEIC', origBytes: 2_650_000, c1: '#312E81', c2: '#818CF8', tag: 'Official ID Scan' },
        { name: 'holiday_beach.HEIC', ext: 'HEIC', origBytes: 3_180_000, c1: '#7C2D12', c2: '#FB923C', tag: 'iPhone · Vacation' },
        { name: 'product_shot_01.PNG', ext: 'PNG', origBytes: 2_540_000, c1: '#134E4A', c2: '#2DD4BF', tag: 'Store Listing' },
        { name: 'family_dinner.HEIC', ext: 'HEIC', origBytes: 2_980_000, c1: '#581C87', c2: '#E879F9', tag: 'Family Album' },
        { name: 'car_insurance.HEIC', ext: 'HEIC', origBytes: 2_310_000, c1: '#1E293B', c2: '#38BDF8', tag: 'Registration Doc' },
        { name: 'lease_page_1.PNG', ext: 'PNG', origBytes: 2_470_000, c1: '#3F6212', c2: '#A3E635', tag: 'Contract Page' },
        { name: 'receipt_march.WEBP', ext: 'WEBP', origBytes: 1_960_000, c1: '#831843', c2: '#FB7185', tag: 'Expense Receipt' },
        { name: 'school_form.HEIC', ext: 'HEIC', origBytes: 2_120_000, c1: '#164E63', c2: '#22D3EE', tag: 'School Registration' },
        { name: 'shop_front.HEIC', ext: 'HEIC', origBytes: 2_760_000, c1: '#78350F', c2: '#FBBF24', tag: 'Storefront Photo' },
        { name: 'coast_4k.PNG', ext: 'PNG', origBytes: 2_610_000, c1: '#0F172A', c2: '#60A5FA', tag: '4K Landscape' },
      ];

  return specs.map((s, idx) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 1600, 1200);
    grad.addColorStop(0, s.c1);
    grad.addColorStop(1, s.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1600, 1200);

    // Scenic geometric silhouettes + fine noise texture so JPEG compression responds realistically
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(1180 - (idx % 3) * 140, 340, 210, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(8,12,20,0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 1200);
    ctx.lineTo(0, 820);
    ctx.quadraticCurveTo(420, 560 + (idx % 4) * 40, 840, 780);
    ctx.quadraticCurveTo(1240, 960, 1600, 660);
    ctx.lineTo(1600, 1200);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(s.tag, 92, 1020);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '600 40px monospace';
    ctx.fillText(`${s.ext} · 1600×1200`, 92, 1090);

    // Small crisp preview thumbnail data URL (fast rendering in grid)
    const thumb = document.createElement('canvas');
    thumb.width = 320;
    thumb.height = 240;
    thumb.getContext('2d')!.drawImage(canvas, 0, 0, 320, 240);

    return {
      id: `demo-${idx + 1}`,
      name: s.name,
      sourceExt: s.ext,
      isHeic: s.ext === 'HEIC',
      originalBytes: s.origBytes,
      width: 1600,
      height: 1200,
      previewUrl: thumb.toDataURL('image/jpeg', 0.8),
      sourceCanvas: canvas,
      status: 'pending' as const,
    };
  });
}
