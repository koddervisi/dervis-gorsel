import { CheckCircle2, Download, Loader2, Plus, ArrowRight } from 'lucide-react';
import type { Dict } from '../i18n';
import { calcSavingsPct, formatBytes, type PhotoItem } from '../utils/imageBatch';

interface PhotoGridProps {
  t: Dict;
  items: PhotoItem[];
  onDownloadOne: (item: PhotoItem) => void;
  onAddMoreClick: () => void;
}

export function PhotoGrid({ t, items, onDownloadOne, onAddMoreClick }: PhotoGridProps) {
  const totalOrig = items.reduce((s, x) => s + x.originalBytes, 0);
  const doneItems = items.filter((x) => x.status === 'done' && x.outputBytes);
  const totalNew = doneItems.reduce((s, x) => s + (x.outputBytes || 0), 0);
  const savedPct = doneItems.length > 0 ? calcSavingsPct(totalOrig, totalNew) : 0;

  return (
    <section className="flex flex-col gap-3">
      <div
        data-testid="size-compare-strip"
        className="grid grid-cols-3 gap-2.5 rounded-2xl border border-[#232936] bg-[#12161E] p-3.5"
      >
        <div className="rounded-xl border border-[#232936] bg-[#161B25] px-3 py-2">
          <div className="font-mono text-[10px] font-semibold text-[#9AA4B2]">{t.statsOriginal}</div>
          <div className="mt-0.5 font-mono text-lg font-extrabold text-[#F3F5F8]">{formatBytes(totalOrig)}</div>
        </div>
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2">
          <div className="font-mono text-[10px] font-semibold text-emerald-300">{t.statsConverted}</div>
          <div className="mt-0.5 font-mono text-lg font-extrabold text-emerald-300">
            {doneItems.length > 0 ? formatBytes(totalNew) : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2">
          <div className="font-mono text-[10px] font-semibold text-amber-300">{t.statsSaved}</div>
          <div className="mt-0.5 font-mono text-lg font-extrabold text-amber-300">
            {doneItems.length > 0 ? `-%${savedPct}` : `${items.length} ${t.statsFiles}`}
          </div>
        </div>
      </div>

      <div className="grid max-h-[550px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
        {items.map((item) => {
          const itemSaved = item.outputBytes ? calcSavingsPct(item.originalBytes, item.outputBytes) : 0;
          return (
            <div
              key={item.id}
              className="group overflow-hidden rounded-xl border border-[#232936] bg-[#161B25] transition hover:border-[#323B4D]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B0D11]">
                <img src={item.previewUrl} alt={item.name} className="h-full w-full object-cover" />
                <div className="absolute left-2 top-2 flex items-center gap-1">
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      item.isHeic
                        ? 'bg-violet-500/90 text-white'
                        : 'bg-[#0B0D11]/85 text-[#F3F5F8]'
                    }`}
                  >
                    {item.sourceExt}
                  </span>
                  {item.status === 'done' && item.outputName && (
                    <span className="flex items-center gap-0.5 rounded-md bg-emerald-500 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[#05140E]">
                      <ArrowRight className="h-2.5 w-2.5" />
                      {item.outputName.split('.').pop()?.toUpperCase()}
                    </span>
                  )}
                </div>
                {item.status === 'done' && (
                  <div className="absolute right-2 top-2 rounded-full bg-[#05140E]/90 p-1 text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                )}
                {item.status === 'working' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#0B0D11]/70">
                    <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
                  </div>
                )}
              </div>

              <div className="p-2.5">
                <div className="truncate text-xs font-semibold text-[#F3F5F8]">{item.outputName || item.name}</div>
                <div className="mt-1 flex items-center justify-between font-mono text-[11px]">
                  {item.status === 'done' && item.outputBytes ? (
                    <>
                      <span className="text-emerald-400 font-bold">
                        {formatBytes(item.outputBytes)} <span className="text-amber-300">(-%{itemSaved})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onDownloadOne(item)}
                        className="rounded-md bg-[#232936] p-1 text-[#F3F5F8] hover:bg-emerald-500 hover:text-[#05140E]"
                        title={t.downloadSingle}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-[#9AA4B2]">{formatBytes(item.originalBytes)}</span>
                      <span className="text-[#647084]">{t.statusPending}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={onAddMoreClick}
          className="flex min-h-[140px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#323B4D] bg-[#12161E]/70 text-xs font-semibold text-[#9AA4B2] transition hover:border-emerald-500/60 hover:text-emerald-300"
        >
          <Plus className="h-5 w-5" />
          <span>{t.addMore}</span>
        </button>
      </div>
    </section>
  );
}
