import React, { useState } from 'react';
import { CaretLeft, CaretRight, Check } from '@phosphor-icons/react';
import type { DetailedDiffResult } from '../utils/diffUtils';

interface MobileDiffViewerProps {
  detailedDiff: DetailedDiffResult;
  originalCode: string;
  modifiedCode: string;
}

export const MobileDiffViewer: React.FC<MobileDiffViewerProps> = ({
  detailedDiff,
  originalCode,
  modifiedCode
}) => {
  const [activeHunkIndex, setActiveHunkIndex] = useState(0);
  const { hunks, stats } = detailedDiff;
  const isIdentical = originalCode.trim() === modifiedCode.trim();

  const handlePrev = () => {
    if (hunks.length === 0) return;
    setActiveHunkIndex((prev) => (prev - 1 + hunks.length) % hunks.length);
  };

  const handleNext = () => {
    if (hunks.length === 0) return;
    setActiveHunkIndex((prev) => (prev + 1) % hunks.length);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full h-full bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.08] rounded-xl overflow-hidden shadow-xs">
      {/* Mobile Diff HUD */}
      <div className="p-2.5 px-3 bg-zinc-50/90 dark:bg-white/[0.02] border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[#ff6b00]">
            {stats.similarity}% Match
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-500 font-medium">
            +{stats.additions}
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 font-medium">
            -{stats.deletions}
          </span>
        </div>

        {/* Diff Hunk Navigator */}
        <div className="flex items-center gap-1">
          <button
            onClick={handlePrev}
            disabled={hunks.length === 0}
            className="p-1 rounded-md bg-white dark:bg-white/[0.05] border border-zinc-200 dark:border-white/[0.08] disabled:opacity-30"
          >
            <CaretLeft size={13} />
          </button>
          <span className="text-[10px] font-mono font-medium px-1.5 text-zinc-600 dark:text-zinc-300">
            {hunks.length > 0 ? `${activeHunkIndex + 1}/${hunks.length}` : '0/0'}
          </span>
          <button
            onClick={handleNext}
            disabled={hunks.length === 0}
            className="p-1 rounded-md bg-white dark:bg-white/[0.05] border border-zinc-200 dark:border-white/[0.08] disabled:opacity-30"
          >
            <CaretRight size={13} />
          </button>
        </div>
      </div>

      {/* Diff Content Viewport */}
      <div className="flex-1 min-h-0 overflow-auto p-2.5 font-mono text-[11px] leading-[18px] touch-scroll select-text">
        {isIdentical ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-emerald-600 dark:text-emerald-400 gap-2 font-sans">
            <Check size={28} weight="duotone" />
            <span className="font-semibold text-sm">Both files are identical</span>
            <span className="text-xs text-zinc-400">Zero differences detected.</span>
          </div>
        ) : hunks.length === 0 ? (
          <div className="flex items-center justify-center py-16 text-zinc-400 font-sans text-xs">
            No line changes to display.
          </div>
        ) : (
          <div className="space-y-2.5">
            {hunks.map((hunk, hIdx) => {
              const isActive = hIdx === activeHunkIndex;
              return (
                <div
                  key={hunk.id}
                  className={`rounded-xl border overflow-hidden transition-all ${
                    isActive
                      ? 'border-[#ff6b00] ring-1 ring-[#ff6b00]/30'
                      : 'border-zinc-200 dark:border-white/[0.08]'
                  }`}
                >
                  <div className="px-2.5 py-1.5 bg-zinc-50 dark:bg-white/[0.03] text-[10px] text-zinc-500 font-medium flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.06]">
                    <span>
                      Orig L{hunk.origStartLine} → Mod L{hunk.modStartLine}
                    </span>
                    <span className="text-zinc-400 uppercase tracking-wider text-[9px]">
                      {hunk.type}
                    </span>
                  </div>

                  {hunk.origLines.map((line, idx) => (
                    <div
                      key={`del-${idx}`}
                      className="flex items-start bg-rose-500/10 text-rose-700 dark:text-rose-300 px-2 py-0.5 border-b border-rose-500/10"
                    >
                      <span className="w-5 shrink-0 text-rose-500 font-bold select-none">-</span>
                      <pre className="flex-1 font-mono text-[11px] whitespace-pre overflow-x-auto m-0">
                        {line || ' '}
                      </pre>
                    </div>
                  ))}

                  {hunk.modLines.map((line, idx) => (
                    <div
                      key={`add-${idx}`}
                      className="flex items-start bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 border-b border-emerald-500/10 last:border-b-0"
                    >
                      <span className="w-5 shrink-0 text-emerald-500 font-bold select-none">+</span>
                      <pre className="flex-1 font-mono text-[11px] whitespace-pre overflow-x-auto m-0">
                        {line || ' '}
                      </pre>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileDiffViewer;
