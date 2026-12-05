import React from 'react';

interface EditorSkeletonProps {
  label?: string;
}

export const EditorSkeleton: React.FC<EditorSkeletonProps> = ({ 
  label = 'Loading Editor & Grammar Synthesizer...' 
}) => {
  return (
    <div className="w-full h-full flex flex-col justify-between p-6 bg-zinc-50/50 dark:bg-[#111216] relative overflow-hidden select-none">
      {/* Subtle laser scan line */}
      <div 
        className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#ff6b00]/60 to-transparent pointer-events-none"
        style={{
          animation: 'scanline 2s ease-in-out infinite'
        }}
      />

      {/* Center loader beacon */}
      <div className="my-auto flex flex-col items-center justify-center gap-3 text-center">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] shadow-xs">
          <div className="w-5 h-5 border-2 border-[#ff6b00] border-t-transparent rounded-full animate-spin" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
            {label}
          </span>
          <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Preparing syntax highlighting
          </span>
        </div>
      </div>

      {/* Simulated code lines */}
      <div className="flex flex-col gap-2 opacity-40">
        {[
          { num: '01', w: 'w-1/3' },
          { num: '02', w: 'w-2/3' },
          { num: '03', w: 'w-1/2' },
          { num: '04', w: 'w-3/4' },
          { num: '05', w: 'w-2/5' },
        ].map((line, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-600 w-4 text-right">
              {line.num}
            </span>
            <div className={`h-2 bg-zinc-200 dark:bg-zinc-800 rounded ${line.w}`} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default EditorSkeleton;
