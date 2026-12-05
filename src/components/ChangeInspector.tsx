import { useState, useMemo } from 'react';
import {
  ArrowSquareOut,
  MagnifyingGlass,
  Funnel,
  CaretDown,
  CaretUp,
  FileCode,
  ArrowRight,
  GitCommit,
  CheckCircle,
  X
} from '@phosphor-icons/react';
import { AnimatedCopyCheck, AnimatedDownload, AnimatedSparkle } from './AnimatedIcons';
import type { DiffHunk, DetailedDiffResult } from '../utils/diffUtils';

interface ChangeInspectorProps {
  detailedDiff: DetailedDiffResult;
  onJumpToHunk: (hunk: DiffHunk) => void;
  onExportHtml: () => void;
  onCopyChangelog: () => void;
  isOpen: boolean;
  onClose: () => void;
  activeHunkId?: string | null;
}

export default function ChangeInspector({
  detailedDiff,
  onJumpToHunk,
  onExportHtml,
  onCopyChangelog,
  isOpen,
  onClose,
  activeHunkId
}: ChangeInspectorProps) {
  const [filterType, setFilterType] = useState<'all' | 'modified' | 'added' | 'deleted'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedPr, setCopiedPr] = useState(false);
  const [showSummary, setShowSummary] = useState(true);
  const [expandedHunkIds, setExpandedHunkIds] = useState<Record<string, boolean>>({});

  const { hunks, stats, smartSummary } = detailedDiff;

  const toggleHunk = (id: string) => {
    setExpandedHunkIds(prev => ({
      ...prev,
      [id]: prev[id] === undefined ? false : !prev[id]
    }));
  };

  const handleCopyChangelog = () => {
    onCopyChangelog();
    setCopiedPr(true);
    setTimeout(() => setCopiedPr(false), 2000);
  };

  const filteredHunks = useMemo(() => {
    return hunks.filter(h => {
      // Type filter
      if (filterType !== 'all' && h.type !== filterType) return false;

      // Text search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const inSummary = h.summary.toLowerCase().includes(query);
        const inOrig = h.origLines.some(l => l.toLowerCase().includes(query));
        const inMod = h.modLines.some(l => l.toLowerCase().includes(query));
        return inSummary || inOrig || inMod;
      }
      return true;
    });
  }, [hunks, filterType, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.1] shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-white/[0.02] flex items-center justify-between shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 bg-[#ff6b00]/10 border border-[#ff6b00]/20 rounded-xl text-[#ff6b00] flex items-center justify-center shrink-0">
              <AnimatedSparkle size={17} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold tracking-tight text-zinc-900 dark:text-white truncate">
                  Change Inspector
                </h2>
                <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300 shrink-0">
                  {hunks.length} {hunks.length === 1 ? 'change' : 'changes'}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                Detailed breakdown of additions, deletions, and token edits
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCopyChangelog}
              className="btn-secondary h-8 px-3 text-xs"
              title="Copy PR notes with exact diff breakdown"
            >
              {copiedPr ? <AnimatedCopyCheck copied={copiedPr} size={13} /> : <AnimatedCopyCheck copied={false} size={13} />}
              <span className="hidden sm:inline">{copiedPr ? 'Copied PR Notes' : 'Copy PR Notes'}</span>
            </button>

            <button
              onClick={onExportHtml}
              className="group btn-primary h-8 px-3 text-xs"
              title="Download standalone interactive HTML diff report"
            >
              <AnimatedDownload size={13} />
              <span className="hidden sm:inline">Export HTML</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors ml-1 cursor-pointer"
              title="Close Inspector (Esc)"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 min-h-0">
          {/* Quick HUD Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08]">
              <span className="text-[11px] font-medium text-zinc-500 block">Similarity</span>
              <span className="text-xl font-mono font-bold text-[#ff6b00]">{stats.similarity}%</span>
              <span className="text-[11px] text-zinc-400 block mt-0.5">{stats.unchanged} lines unchanged</span>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 block">Additions</span>
              <span className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400">+{stats.additions}</span>
              <span className="text-[11px] text-emerald-600/70 block mt-0.5">{stats.addedCount} inserted blocks</span>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/20">
              <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 block">Deletions</span>
              <span className="text-xl font-mono font-bold text-rose-600 dark:text-rose-400">-{stats.deletions}</span>
              <span className="text-[11px] text-rose-600/70 block mt-0.5">{stats.deletedCount} removed blocks</span>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 block">Modifications</span>
              <span className="text-xl font-mono font-bold text-amber-600 dark:text-amber-400">~{stats.modifiedCount}</span>
              <span className="text-[11px] text-amber-600/70 block mt-0.5">Line &amp; token edits</span>
            </div>
          </div>

          {/* Semantic Summary Card */}
          <div className="p-3.5 rounded-xl bg-[#ff6b00]/5 border border-[#ff6b00]/20">
            <div 
              className="flex items-center justify-between cursor-pointer select-none"
              onClick={() => setShowSummary(!showSummary)}
            >
              <div className="flex items-center gap-2">
                <GitCommit size={15} weight="duotone" className="text-[#ff6b00]" />
                <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Semantic Summary ({smartSummary.length} Insights)
                </span>
              </div>
              <button className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                {showSummary ? <CaretUp size={15} /> : <CaretDown size={15} />}
              </button>
            </div>

            {showSummary && (
              <div className="mt-2.5 pt-2.5 border-t border-[#ff6b00]/15 flex flex-col gap-1.5 animate-fade-in">
                {smartSummary.length === 0 ? (
                  <p className="text-xs text-zinc-500">No modifications found.</p>
                ) : (
                  smartSummary.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                      <span className="text-[#ff6b00] font-bold shrink-0">•</span>
                      <span>{item}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-xs text-zinc-400 mr-1 flex items-center">
                <Funnel size={12} weight={filterType !== 'all' ? 'duotone' : 'regular'} />
              </span>
              <button
                onClick={() => setFilterType('all')}
                className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  filterType === 'all'
                    ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                    : 'bg-zinc-100 dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                All ({hunks.length})
              </button>

              <button
                onClick={() => setFilterType('modified')}
                className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  filterType === 'modified'
                    ? 'bg-amber-500 text-white'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
                }`}
              >
                Modified ({stats.modifiedCount})
              </button>

              <button
                onClick={() => setFilterType('added')}
                className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  filterType === 'added'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                }`}
              >
                Added ({stats.addedCount})
              </button>

              <button
                onClick={() => setFilterType('deleted')}
                className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  filterType === 'deleted'
                    ? 'bg-rose-600 text-white'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
                }`}
              >
                Deleted ({stats.deletedCount})
              </button>
            </div>

            <div className="relative">
              <MagnifyingGlass size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search within changes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-64 pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.1] rounded-lg focus:border-[#ff6b00] outline-none"
              />
            </div>
          </div>

          {/* Detailed Hunk Cards List */}
          <div className="flex flex-col gap-3">
            {filteredHunks.length === 0 ? (
              <div className="p-8 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-center flex flex-col items-center justify-center gap-2 text-zinc-400">
                {hunks.length === 0 ? (
                  <>
                    <CheckCircle size={28} weight="duotone" className="text-emerald-500 mb-1" />
                    <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">Both files are identical</span>
                    <span className="text-xs">No differences were found between the original and modified snippets.</span>
                  </>
                ) : (
                  <>
                    <MagnifyingGlass size={24} weight="duotone" className="text-zinc-400 mb-1" />
                    <span className="font-semibold text-sm text-zinc-800 dark:text-zinc-200">No matching changes found</span>
                    <span className="text-xs">Try clearing your search query or switching filter tabs.</span>
                  </>
                )}
              </div>
            ) : (
              filteredHunks.map((hunk, index) => {
                const isExpanded = expandedHunkIds[hunk.id] !== false;
                const isActive = activeHunkId === hunk.id;

                const badgeBg =
                  hunk.type === 'added'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                    : hunk.type === 'deleted'
                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
                    : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25';

                return (
                  <div
                    key={hunk.id}
                    className={`rounded-xl border overflow-hidden transition-all ${
                      isActive
                        ? 'ring-2 ring-[#ff6b00]/40 border-[#ff6b00]'
                        : 'border-zinc-200 dark:border-white/[0.08]'
                    }`}
                  >
                    {/* Hunk Header */}
                    <div className="px-3.5 py-2.5 bg-zinc-50/80 dark:bg-white/[0.03] border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-mono text-zinc-400">
                          #{index + 1}
                        </span>

                        <span className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-md border ${badgeBg}`}>
                          {hunk.type}
                        </span>

                        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                          <span>
                            {hunk.origStartLine > 0 ? `Orig L${hunk.origStartLine}${hunk.origEndLine > hunk.origStartLine ? `-${hunk.origEndLine}` : ''}` : 'New Lines'}
                          </span>
                          <ArrowRight size={11} className="text-zinc-400" />
                          <span>
                            {hunk.modStartLine > 0 ? `Mod L${hunk.modStartLine}${hunk.modEndLine > hunk.modStartLine ? `-${hunk.modEndLine}` : ''}` : 'Removed'}
                          </span>
                        </span>

                        <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 hidden md:inline ml-1">
                          — {hunk.summary}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            onJumpToHunk(hunk);
                            onClose();
                          }}
                          className="btn-terminal py-1 px-2.5 text-xs"
                          title="Jump to this line in Monaco Editor"
                        >
                          <ArrowSquareOut size={11} />
                          <span>Locate</span>
                        </button>

                        <button
                          onClick={() => toggleHunk(hunk.id)}
                          className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                        >
                          {isExpanded ? <CaretUp size={14} /> : <CaretDown size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* Hunk Code View */}
                    {isExpanded && (
                      <div className="p-3 bg-white dark:bg-[#0c0d10] font-mono text-xs overflow-x-auto leading-relaxed">
                        {hunk.wordDiff && hunk.wordDiff.length > 0 && (
                          <div className="mb-3 p-2.5 rounded-lg bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.07]">
                            <span className="text-[10px] font-sans font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                              Token Differences
                            </span>
                            <div className="flex flex-wrap items-baseline gap-0.5 break-all whitespace-pre-wrap">
                              {hunk.wordDiff.map((token, tIdx) => {
                                if (token.type === 'removed') {
                                  return (
                                    <span 
                                      key={tIdx} 
                                      className="bg-rose-500/20 text-rose-600 dark:text-rose-400 line-through px-1 rounded mx-0.5 font-semibold"
                                    >
                                      {token.text}
                                    </span>
                                  );
                                }
                                if (token.type === 'added') {
                                  return (
                                    <span 
                                      key={tIdx} 
                                      className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold px-1 rounded mx-0.5"
                                    >
                                      {token.text}
                                    </span>
                                  );
                                }
                                return <span key={tIdx} className="text-zinc-600 dark:text-zinc-400">{token.text}</span>;
                              })}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-0.5 rounded-lg overflow-hidden">
                          {hunk.origLines.map((line, lIdx) => (
                            <div
                              key={`orig-${lIdx}`}
                              className="flex items-start gap-2 bg-rose-500/10 text-rose-700 dark:text-rose-300 px-2.5 py-0.5"
                            >
                              <span className="text-rose-500 select-none font-bold shrink-0">-</span>
                              <span className="text-[11px] text-zinc-400 select-none w-8 text-right shrink-0">
                                {hunk.origStartLine + lIdx}
                              </span>
                              <span className="whitespace-pre-wrap break-all">{line || ' '}</span>
                            </div>
                          ))}

                          {hunk.modLines.map((line, lIdx) => (
                            <div
                              key={`mod-${lIdx}`}
                              className="flex items-start gap-2 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5"
                            >
                              <span className="text-emerald-500 select-none font-bold shrink-0">+</span>
                              <span className="text-[11px] text-zinc-400 select-none w-8 text-right shrink-0">
                                {hunk.modStartLine + lIdx}
                              </span>
                              <span className="whitespace-pre-wrap break-all">{line || ' '}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-white/[0.02] flex items-center justify-between text-xs text-zinc-500 shrink-0">
          <div className="flex items-center gap-2">
            <FileCode size={13} weight="duotone" className="text-[#ff6b00]" />
            <span>Click &apos;Locate&apos; on any hunk to jump directly to that line</span>
          </div>

          <button
            onClick={onClose}
            className="btn-secondary h-8 px-4 text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
