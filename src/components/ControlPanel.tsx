import { Archive, CheckCircle2, Play, SlidersHorizontal } from 'lucide-react';
import type { Dict } from '../i18n';
import { PRESET_CONFIGS, type BatchSettings, type OutputFormat, type PresetId } from '../utils/imageBatch';

interface ControlPanelProps {
  t: Dict;
  settings: BatchSettings;
  onChange: (next: BatchSettings) => void;
  onConvert: () => void;
  onDownloadZip: () => void;
  isConverting: boolean;
  hasItems: boolean;
  doneCount: number;
  totalCount: number;
}

export function ControlPanel({
  t,
  settings,
  onChange,
  onConvert,
  onDownloadZip,
  isConverting,
  hasItems,
  doneCount,
  totalCount,
}: ControlPanelProps) {
  const presets: { id: PresetId; label: string; sub: string; testid: string }[] = [
    { id: 'edevlet', label: t.presetEdevlet, sub: t.presetEdevletSub, testid: 'preset-edevlet' },
    { id: 'whatsapp', label: t.presetWhatsapp, sub: t.presetWhatsappSub, testid: 'preset-whatsapp' },
    { id: 'hq', label: t.presetHq, sub: t.presetHqSub, testid: 'preset-hq' },
    { id: 'webp', label: t.presetWebp, sub: t.presetWebpSub, testid: 'preset-webp' },
  ];

  const formats: { value: OutputFormat; label: string; testid: string }[] = [
    { value: 'image/jpeg', label: 'JPG', testid: 'fmt-jpg' },
    { value: 'image/webp', label: 'WebP', testid: 'fmt-webp' },
    { value: 'image/png', label: 'PNG', testid: 'fmt-png' },
  ];

  return (
    <aside className="flex flex-col gap-3.5 rounded-2xl border border-[#232936] bg-[#12161E] p-4">
      <div className="flex items-center justify-between border-b border-[#232936] pb-2.5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#F3F5F8]">
          <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
          <span>{t.panelTitle}</span>
        </div>
        <span className="font-mono text-xs text-emerald-400">{totalCount} {t.statsFiles}</span>
      </div>

      <div>
        <div className="mb-2 font-mono text-[11px] font-semibold tracking-wider text-[#9AA4B2]">{t.presetsLabel}</div>
        <div className="grid grid-cols-2 gap-2">
          {presets.map((p) => {
            const active = settings.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                data-testid={p.testid}
                onClick={() => onChange({ ...PRESET_CONFIGS[p.id] })}
                className={`rounded-xl border p-2.5 text-left transition ${
                  active
                    ? 'border-emerald-500/70 bg-emerald-500/14 text-[#F3F5F8]'
                    : 'border-[#232936] bg-[#161B25] text-[#9AA4B2] hover:border-[#323B4D] hover:text-[#F3F5F8]'
                }`}
              >
                <div className="text-xs font-bold leading-snug">{p.label}</div>
                <div className="mt-0.5 font-mono text-[10px] text-[#9AA4B2]">{p.sub}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 font-mono text-[11px] font-semibold tracking-wider text-[#9AA4B2]">{t.formatLabel}</div>
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#232936] bg-[#0B0D11] p-1">
          {formats.map((f) => {
            const active = settings.format === f.value;
            return (
              <button
                key={f.value}
                type="button"
                data-testid={f.testid}
                onClick={() => onChange({ ...settings, format: f.value })}
                className={`rounded-lg py-1.5 font-mono text-xs font-bold transition ${
                  active ? 'bg-emerald-500 text-[#05140E]' : 'text-[#9AA4B2] hover:text-[#F3F5F8]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[#232936] bg-[#161B25] p-3">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#F3F5F8]">{t.targetKbLabel}</span>
            <span className="font-mono font-bold text-emerald-400">
              {settings.targetKb > 0 ? `≤ ${settings.targetKb} KB` : t.targetKbUnlimited}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={800}
            step={20}
            value={settings.targetKb}
            onChange={(e) => onChange({ ...settings, targetKb: Number(e.target.value) })}
            className="h-1.5 w-full cursor-pointer accent-emerald-500"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#F3F5F8]">{t.maxWidthLabel}</span>
            <span className="font-mono font-bold text-emerald-400">
              {settings.maxWidth > 0 ? `${settings.maxWidth} px` : t.keepOriginalWidth}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[0, 1280, 1600, 1920].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onChange({ ...settings, maxWidth: w })}
                className={`rounded-md border py-1 font-mono text-[11px] font-semibold transition ${
                  settings.maxWidth === w
                    ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300'
                    : 'border-[#232936] bg-[#12161E] text-[#9AA4B2] hover:text-[#F3F5F8]'
                }`}
              >
                {w === 0 ? t.keepOriginalWidth : `${w}px`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <button
          type="button"
          data-testid="btn-convert"
          disabled={!hasItems || isConverting}
          onClick={onConvert}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-[#05140E] shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Play className="h-4 w-4 fill-current" />
          <span>{isConverting ? t.convertingBtn : t.convertBtn}</span>
        </button>

        {doneCount > 0 && (
          <button
            type="button"
            data-testid="btn-download-zip"
            onClick={onDownloadZip}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 py-2.5 text-sm font-bold text-amber-300 transition hover:bg-amber-500/25"
          >
            <Archive className="h-4 w-4" />
            <span>
              {t.downloadZip} ({doneCount} {t.statsFiles})
            </span>
          </button>
        )}

        {doneCount === totalCount && totalCount > 0 && (
          <div
            data-testid="result-ready-banner"
            className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-300"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{t.readyBanner}</span>
          </div>
        )}
      </div>
    </aside>
  );
}
