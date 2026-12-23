import { useRef, useState } from 'react';
import JSZip from 'jszip';
import { ImagePlus, ShieldCheck, Sparkles } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { PhotoGrid } from './components/PhotoGrid';
import { TopBar } from './components/TopBar';
import { detectInitialLang, I18N, type Lang } from './i18n';
import {
  buildOutputFilename,
  convertPhotoCanvas,
  decodeFileToCanvas,
  generateDemoPhotoBatch,
  isHeicFilename,
  PRESET_CONFIGS,
  type BatchSettings,
  type PhotoItem,
} from './utils/imageBatch';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [items, setItems] = useState<PhotoItem[]>([]);
  const [settings, setSettings] = useState<BatchSettings>({ ...PRESET_CONFIGS.edevlet });
  const [isConverting, setIsConverting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = I18N[lang];

  const handleLangChange = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem('dervis-gorsel-lang', next);
    } catch {
      // ignore
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  const handleLoadDemo = () => {
    setItems(generateDemoPhotoBatch(lang));
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming: PhotoItem[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      const ext = (f.name.split('.').pop() || 'IMG').toUpperCase();
      try {
        const { canvas, previewUrl } = await decodeFileToCanvas(f);
        incoming.push({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          name: f.name,
          sourceExt: ext,
          isHeic: isHeicFilename(f.name, f.type),
          originalBytes: f.size,
          width: canvas.width,
          height: canvas.height,
          previewUrl,
          file: f,
          sourceCanvas: canvas,
          status: 'pending',
        });
      } catch {
        // skip unreadable non-image files
      }
    }
    if (incoming.length > 0) {
      setItems((prev) => [...prev, ...incoming]);
    }
  };

  const handleConvertAll = async () => {
    if (items.length === 0 || isConverting) return;
    setIsConverting(true);
    const working = [...items];
    for (let i = 0; i < working.length; i++) {
      const cur = working[i];
      working[i] = { ...cur, status: 'working' };
      setItems([...working]);
      try {
        let canvas = cur.sourceCanvas;
        if (!canvas && cur.file) {
          const decoded = await decodeFileToCanvas(cur.file);
          canvas = decoded.canvas;
        }
        if (!canvas) throw new Error('Missing canvas');
        const blob = await convertPhotoCanvas(canvas, settings);
        working[i] = {
          ...cur,
          sourceCanvas: canvas,
          status: 'done',
          outputBlob: blob,
          outputBytes: blob.size,
          outputName: buildOutputFilename(cur.name, settings.format),
        };
      } catch (err) {
        working[i] = { ...cur, status: 'error', errorMsg: String(err) };
      }
      setItems([...working]);
    }
    setIsConverting(false);
  };

  const handleDownloadZip = async () => {
    const ready = items.filter((x) => x.status === 'done' && x.outputBlob && x.outputName);
    if (ready.length === 0) return;
    if (ready.length === 1) {
      triggerDownload(ready[0].outputBlob!, ready[0].outputName!);
      return;
    }
    const zip = new JSZip();
    const used = new Set<string>();
    for (const item of ready) {
      let name = item.outputName!;
      let n = 1;
      while (used.has(name)) {
        const dot = item.outputName!.lastIndexOf('.');
        name = `${item.outputName!.slice(0, dot)}-${n}${item.outputName!.slice(dot)}`;
        n++;
      }
      used.add(name);
      zip.file(name, item.outputBlob!);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerDownload(zipBlob, t.zipFilename);
  };

  const doneCount = items.filter((x) => x.status === 'done').length;

  return (
    <div className="studio-grid-bg flex min-h-screen flex-col">
      <TopBar
        lang={lang}
        t={t}
        onLangChange={handleLangChange}
        onLoadDemo={handleLoadDemo}
        onClear={() => setItems([])}
        onDownloadZip={handleDownloadZip}
        hasItems={items.length > 0}
        hasConverted={doneCount > 0}
      />

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.heic,.heif"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5">
        {items.length === 0 ? (
          <div className="my-auto flex flex-col items-center text-center">
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-[#F3F5F8] sm:text-4xl">
              {t.heroTitleA}{' '}
              <span className="text-emerald-400">{t.heroTitleAccent}</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-[#9AA4B2] sm:text-base">{t.heroSub}</p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={`mt-6 flex w-full max-w-2xl flex-col items-center rounded-2xl border-2 border-dashed p-8 transition ${
                dragActive
                  ? 'border-emerald-400 bg-emerald-500/10'
                  : 'border-[#323B4D] bg-[#12161E]/90 hover:border-emerald-500/50'
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/12 text-emerald-400">
                <ImagePlus className="h-7 w-7" />
              </div>
              <div className="mt-4 text-base font-bold text-[#F3F5F8]">{t.dropTitle}</div>
              <div className="mt-1 font-mono text-xs text-[#9AA4B2]">{t.dropSub}</div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#05140E] transition hover:bg-emerald-400"
                >
                  {t.selectFiles}
                </button>
                <button
                  type="button"
                  data-testid="btn-hero-demo"
                  onClick={handleLoadDemo}
                  className="flex items-center gap-2 rounded-xl border border-amber-500/45 bg-amber-500/15 px-5 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t.loadDemoHero}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 font-mono text-xs text-[#9AA4B2]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{t.privacyFoot}</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-[1fr_300px]">
            <PhotoGrid
              t={t}
              items={items}
              onDownloadOne={(item) => item.outputBlob && item.outputName && triggerDownload(item.outputBlob, item.outputName)}
              onAddMoreClick={() => fileInputRef.current?.click()}
            />
            <ControlPanel
              t={t}
              settings={settings}
              onChange={(next) => {
                setSettings(next);
                setItems((prev) => prev.map((x) => ({ ...x, status: 'pending', outputBlob: undefined, outputBytes: undefined, outputName: undefined })));
              }}
              onConvert={handleConvertAll}
              onDownloadZip={handleDownloadZip}
              isConverting={isConverting}
              hasItems={items.length > 0}
              doneCount={doneCount}
              totalCount={items.length}
            />
          </div>
        )}
      </main>
    </div>
  );
}
