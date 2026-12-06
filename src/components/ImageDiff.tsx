import { useState, useEffect, useCallback } from 'react';
import {
  Images,
  Columns,
  SquareHalf,
  Sliders,
  Eye,
  UploadSimple
} from '@phosphor-icons/react';
import {
  AnimatedSparkle,
  AnimatedSwap,
  AnimatedTrash
} from './AnimatedIcons';

type CompareMode = 'split' | 'side-by-side' | 'onion' | 'pixel';

interface LoadedImage {
  name: string;
  src: string;
  width: number;
  height: number;
}

function createSampleUiDataUrl(variant: 'before' | 'after'): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 380;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 640, 380);

  // Header bar
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(24, 24, 592, 56);
  ctx.strokeStyle = '#e4e4e7';
  ctx.strokeRect(24, 24, 592, 56);

  ctx.fillStyle = variant === 'before' ? '#3f3f46' : '#ff6b00';
  ctx.fillRect(42, 40, 24, 24);

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(variant === 'before' ? 'Dashboard v1.0' : 'Align Studio Dashboard', 78, 57);

  // Primary CTA pill
  ctx.fillStyle = variant === 'before' ? '#27272a' : '#ff6b00';
  ctx.fillRect(variant === 'before' ? 488 : 472, 36, variant === 'before' ? 110 : 126, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 12px sans-serif';
  ctx.fillText(variant === 'before' ? 'Save Draft' : 'Deploy Live', variant === 'before' ? 512 : 498, 56);

  // Cards row
  const metrics = variant === 'before' ? ['1,240', '94.2%', '$4.8k'] : ['2,890', '99.8%', '$12.4k'];
  metrics.forEach((val, idx) => {
    const x = 24 + idx * 204;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, 102, 184, 110);
    ctx.strokeStyle = idx === 1 && variant === 'after' ? '#ff6b00' : '#e4e4e7';
    ctx.strokeRect(x, 102, 184, 110);
    ctx.fillStyle = '#71717a';
    ctx.font = '12px sans-serif';
    ctx.fillText(['Active Users', 'Uptime SLA', 'MRR'][idx], x + 16, 132);
    ctx.fillStyle = '#09090b';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(val, x + 16, 174);
  });

  // Footer banner
  ctx.fillStyle = variant === 'before' ? '#e4e4e7' : '#fff7ed';
  ctx.fillRect(24, 236, 592, 116);
  ctx.strokeStyle = variant === 'before' ? '#d4d4d8' : '#fed7aa';
  ctx.strokeRect(24, 236, 592, 116);
  ctx.fillStyle = variant === 'before' ? '#52525b' : '#c2410c';
  ctx.font = '600 14px sans-serif';
  ctx.fillText(
    variant === 'before' ? 'Legacy Layout Block (Static)' : 'Updated Layout: Spacing, Accent Tokens & Metrics Refreshed',
    44,
    298
  );

  return canvas.toDataURL('image/png');
}

export default function ImageDiff() {
  const [leftImg, setLeftImg] = useState<LoadedImage | null>(() => ({
    name: 'design-v1.png',
    src: createSampleUiDataUrl('before'),
    width: 640,
    height: 380
  }));
  const [rightImg, setRightImg] = useState<LoadedImage | null>(() => ({
    name: 'build-v2.png',
    src: createSampleUiDataUrl('after'),
    width: 640,
    height: 380
  }));
  const [mode, setMode] = useState<CompareMode>('split');
  const [sliderPos, setSliderPos] = useState(50);
  const [onionOpacity, setOnionOpacity] = useState(50);
  const [diffCanvasUrl, setDiffCanvasUrl] = useState<string>('');
  const [pixelMatchPct, setPixelMatchPct] = useState<number | null>(null);
  const [dragSide, setDragSide] = useState<'left' | 'right' | null>(null);

  const loadSamplePair = useCallback(() => {
    const beforeUrl = createSampleUiDataUrl('before');
    const afterUrl = createSampleUiDataUrl('after');
    setLeftImg({ name: 'design-v1.png', src: beforeUrl, width: 640, height: 380 });
    setRightImg({ name: 'build-v2.png', src: afterUrl, width: 640, height: 380 });
  }, []);

  const readImageFile = (file: File, side: 'left' | 'right') => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result;
      if (typeof src !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const payload: LoadedImage = {
          name: file.name,
          src,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height
        };
        if (side === 'left') setLeftImg(payload);
        else setRightImg(payload);
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  // Compute offscreen pixel diff whenever both images change
  useEffect(() => {
    if (!leftImg || !rightImg) {
      return;
    }

    let cancelled = false;
    const imgA = new Image();
    const imgB = new Image();
    let loaded = 0;

    const computeDiff = () => {
      if (cancelled) return;
      const w = Math.max(leftImg.width, rightImg.width, 1);
      const h = Math.max(leftImg.height, rightImg.height, 1);
      // Cap canvas working dimensions to prevent huge images stalling the browser
      const scale = Math.min(1, 960 / Math.max(w, h));
      const cw = Math.max(1, Math.round(w * scale));
      const ch = Math.max(1, Math.round(h * scale));

      const cA = document.createElement('canvas');
      const cB = document.createElement('canvas');
      const cOut = document.createElement('canvas');
      cA.width = cB.width = cOut.width = cw;
      cA.height = cB.height = cOut.height = ch;

      const ctxA = cA.getContext('2d');
      const ctxB = cB.getContext('2d');
      const ctxOut = cOut.getContext('2d');
      if (!ctxA || !ctxB || !ctxOut) return;

      ctxA.drawImage(imgA, 0, 0, cw, ch);
      ctxB.drawImage(imgB, 0, 0, cw, ch);

      const dA = ctxA.getImageData(0, 0, cw, ch);
      const dB = ctxB.getImageData(0, 0, cw, ch);
      const out = ctxOut.createImageData(cw, ch);

      const total = cw * ch;
      let matching = 0;

      for (let i = 0; i < dA.data.length; i += 4) {
        const diffR = Math.abs(dA.data[i] - dB.data[i]);
        const diffG = Math.abs(dA.data[i + 1] - dB.data[i + 1]);
        const diffB = Math.abs(dA.data[i + 2] - dB.data[i + 2]);
        const diffA = Math.abs(dA.data[i + 3] - dB.data[i + 3]);

        if (diffR + diffG + diffB + diffA > 24) {
          // Highlight changed pixel in Align Orange
          out.data[i] = 255;
          out.data[i + 1] = 107;
          out.data[i + 2] = 0;
          out.data[i + 3] = 230;
        } else {
          matching += 1;
          // Dim unchanged background
          out.data[i] = dB.data[i];
          out.data[i + 1] = dB.data[i + 1];
          out.data[i + 2] = dB.data[i + 2];
          out.data[i + 3] = 85;
        }
      }

      ctxOut.putImageData(out, 0, 0);
      setPixelMatchPct(Math.round((matching / total) * 1000) / 10);
      setDiffCanvasUrl(cOut.toDataURL('image/png'));
    };

    const onOneLoad = () => {
      loaded += 1;
      if (loaded === 2) computeDiff();
    };

    imgA.onload = onOneLoad;
    imgB.onload = onOneLoad;
    imgA.src = leftImg.src;
    imgB.src = rightImg.src;

    return () => {
      cancelled = true;
    };
  }, [leftImg, rightImg]);

  const handleSwap = () => {
    setLeftImg(rightImg);
    setRightImg(leftImg);
  };

  const handleClear = () => {
    setLeftImg(null);
    setRightImg(null);
    setDiffCanvasUrl('');
    setPixelMatchPct(null);
  };

  return (
    <div className="flex flex-col h-full gap-3 animate-fade-in">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="flex items-center bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-lg p-0.5 h-8 shadow-2xs">
            {([
              { id: 'split', label: 'Slider', icon: SquareHalf },
              { id: 'side-by-side', label: 'Side by Side', icon: Columns },
              { id: 'onion', label: 'Onion Skin', icon: Eye },
              { id: 'pixel', label: 'Pixel Diff', icon: Sliders }
            ] as const).map((tab) => {
              const Icon = tab.icon;
              const isActive = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setMode(tab.id)}
                  className={`h-full px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <Icon size={12} weight={isActive ? 'duotone' : 'regular'} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {pixelMatchPct !== null && (
            <span className="h-8 px-2.5 rounded-lg bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-xs font-mono flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200">
              <strong className={pixelMatchPct >= 99 ? 'text-emerald-500' : 'text-[#ff6b00]'}>{pixelMatchPct}%</strong>
              <span className="text-zinc-400">pixel match</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <label className="btn-secondary h-8 px-2.5 text-xs cursor-pointer">
            <UploadSimple size={12} />
            <span>Baseline</span>
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readImageFile(e.target.files[0], 'left')} className="hidden" />
          </label>
          <label className="btn-secondary h-8 px-2.5 text-xs cursor-pointer">
            <UploadSimple size={12} className="text-[#ff6b00]" />
            <span>Updated</span>
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readImageFile(e.target.files[0], 'right')} className="hidden" />
          </label>
          <button onClick={loadSamplePair} className="btn-ghost h-8 px-2.5 text-xs" title="Load sample UI design vs build pair">
            <AnimatedSparkle size={12} className="text-[#ff6b00]" />
            <span className="hidden md:inline">Sample</span>
          </button>
          <button onClick={handleSwap} className="group btn-ghost h-8 w-8 p-0" title="Swap Baseline & Updated">
            <AnimatedSwap size={13} />
          </button>
          <button onClick={handleClear} className="group btn-ghost h-8 w-8 p-0 text-zinc-400 hover:text-rose-600" title="Clear Images">
            <AnimatedTrash size={13} />
          </button>
        </div>
      </div>

      {/* Main Viewer Card */}
      <div className="card dark-editor-card flex-1 min-h-0 flex flex-col overflow-hidden p-0">
        <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs shrink-0">
          <span className="font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 truncate">
            <Images size={13} weight="duotone" className="text-zinc-400 shrink-0" />
            <span className="truncate">{leftImg ? `${leftImg.name} (${leftImg.width}×${leftImg.height})` : 'Drop Baseline Image'}</span>
          </span>

          {mode === 'split' && leftImg && rightImg && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-zinc-400">Split {sliderPos}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                className="w-24 sm:w-36 accent-[#ff6b00] h-1.5 cursor-pointer"
              />
            </div>
          )}

          {mode === 'onion' && leftImg && rightImg && (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-zinc-400">Blend {onionOpacity}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={onionOpacity}
                onChange={(e) => setOnionOpacity(Number(e.target.value))}
                className="w-24 sm:w-36 accent-[#ff6b00] h-1.5 cursor-pointer"
              />
            </div>
          )}

          <span className="font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 truncate">
            <span className="truncate">{rightImg ? `${rightImg.name} (${rightImg.width}×${rightImg.height})` : 'Drop Updated Image'}</span>
            <Images size={13} weight="duotone" className="text-[#ff6b00] shrink-0" />
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-auto p-4 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px] bg-zinc-50 dark:bg-[#0d0e12] flex items-center justify-center">
          {!leftImg || !rightImg ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
              {(['left', 'right'] as const).map((side) => {
                const img = side === 'left' ? leftImg : rightImg;
                return (
                  <label
                    key={side}
                    onDragOver={(e) => { e.preventDefault(); setDragSide(side); }}
                    onDragLeave={() => setDragSide(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragSide(null);
                      const file = e.dataTransfer.files?.[0];
                      if (file) readImageFile(file, side);
                    }}
                    className={`h-60 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 p-4 cursor-pointer transition-all bg-white dark:bg-[#111216] ${
                      dragSide === side
                        ? 'border-[#ff6b00] bg-[#ff6b00]/5'
                        : 'border-zinc-300 dark:border-white/[0.12] hover:border-[#ff6b00]/50'
                    }`}
                  >
                    {img ? (
                      <img src={img.src} alt={img.name} className="max-h-40 object-contain rounded-lg" />
                    ) : (
                      <>
                        <UploadSimple size={22} weight="duotone" className="text-[#ff6b00]" />
                        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                          {side === 'left' ? 'Drop Baseline Screenshot' : 'Drop Updated Screenshot'}
                        </span>
                        <span className="text-[11px] text-zinc-400">PNG, JPG, WebP, SVG</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readImageFile(e.target.files[0], side)} className="hidden" />
                  </label>
                );
              })}
            </div>
          ) : mode === 'side-by-side' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-5xl items-start">
              <div className="card p-2 flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-zinc-500 px-1">Baseline</span>
                <img src={leftImg.src} alt="Baseline" className="w-full rounded-lg object-contain border border-zinc-200 dark:border-white/[0.08]" />
              </div>
              <div className="card p-2 flex flex-col gap-1.5">
                <span className="text-[11px] font-medium text-[#ff6b00] px-1">Updated</span>
                <img src={rightImg.src} alt="Updated" className="w-full rounded-lg object-contain border border-zinc-200 dark:border-white/[0.08]" />
              </div>
            </div>
          ) : mode === 'split' ? (
            <div className="relative max-w-4xl w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-white/[0.1] shadow-lg bg-white">
              <img src={rightImg.src} alt="Updated" className="w-full h-auto block select-none" />
              <div
                className="absolute inset-0 overflow-hidden select-none pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <img src={leftImg.src} alt="Baseline" className="w-full h-full object-contain block" />
              </div>
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[#ff6b00] pointer-events-none shadow-md"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#ff6b00] text-white text-[10px] font-bold flex items-center justify-center shadow-lg">
                  ↔
                </div>
              </div>
            </div>
          ) : mode === 'onion' ? (
            <div className="relative max-w-4xl w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-white/[0.1] shadow-lg bg-white">
              <img src={leftImg.src} alt="Baseline" className="w-full h-auto block select-none" />
              <img
                src={rightImg.src}
                alt="Updated"
                className="absolute inset-0 w-full h-full object-contain block select-none pointer-events-none"
                style={{ opacity: onionOpacity / 100 }}
              />
            </div>
          ) : (
            <div className="max-w-4xl w-full flex flex-col items-center gap-2">
              {diffCanvasUrl ? (
                <img
                  src={diffCanvasUrl}
                  alt="Pixel Diff Highlight"
                  className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.1] shadow-lg bg-white dark:bg-zinc-950"
                />
              ) : (
                <span className="text-xs text-zinc-400">Computing pixel differences...</span>
              )}
              <span className="text-[11px] text-zinc-500">
                Changed regions are highlighted in <strong className="text-[#ff6b00]">Align Orange</strong>; identical areas are dimmed.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
