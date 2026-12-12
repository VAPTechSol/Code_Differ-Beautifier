import React, { useMemo, useState } from 'react';
import {
  GitDiff,
  Images,
  Database,
  Sparkle,
  BookOpen,
  Browser,
  FlowArrow,
  Palette,
  Wrench,
  MagnifyingGlass,
  PushPin,
  PushPinSlash,
  ArrowRight,
  Command,
  ClockCounterClockwise,
  MagicWand,
  TrendUp
} from '@phosphor-icons/react';
import { TOOLBOX_ITEMS, type ToolCategory } from '../constants/toolboxItems';
import { DESIGN_ITEMS, type DesignToolId } from '../constants/designItems';
import { detectInputTool, getTopUsedKeys, type ToolUsageMap } from '../utils/usageTracker';

export type HubTab =
  | 'home'
  | 'diff'
  | 'image-diff'
  | 'sql-compare'
  | 'beautifier'
  | 'markdown'
  | 'html-css'
  | 'diagrams'
  | 'design'
  | 'toolbox'
  | 'destress'
  | 'feature-request';

export interface ToolEntry {
  key: string;
  label: string;
  description: string;
  category: 'compare' | 'format' | 'design' | 'utilities';
  tab: HubTab;
  designTool?: DesignToolId;
  toolboxTool?: ToolCategory;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: React.ComponentType<any>;
  badge?: string;
}

interface HomeHubProps {
  pinnedKeys: string[];
  recentKeys: string[];
  usageMap: ToolUsageMap;
  onTogglePin: (key: string) => void;
  onLaunchTool: (entry: ToolEntry) => void;
  onOpenCommandPalette: () => void;
}

export const ALL_HUB_TOOLS: ToolEntry[] = [
  // Compare & Diff
  {
    key: 'tab:diff',
    label: 'Code Compare',
    description: 'Side-by-side & inline code diffs with JSON key-sort & merge',
    category: 'compare',
    tab: 'diff',
    icon: GitDiff,
    badge: 'Popular'
  },
  {
    key: 'tab:image-diff',
    label: 'Visual Diff',
    description: 'Compare screenshots with split slider, onion skin & pixel diff',
    category: 'compare',
    tab: 'image-diff',
    icon: Images
  },
  {
    key: 'tab:sql-compare',
    label: 'SQL Compare',
    description: 'Dialect-aware SQL query formatting and diffing',
    category: 'compare',
    tab: 'sql-compare',
    icon: Database
  },

  // Format & Preview
  {
    key: 'tab:beautifier',
    label: 'Beautifier',
    description: 'Format JS, TS, JSON, HTML, CSS, SQL, Python & YAML',
    category: 'format',
    tab: 'beautifier',
    icon: Sparkle,
    badge: 'Popular'
  },
  {
    key: 'tab:markdown',
    label: 'Markdown Studio',
    description: 'Dual-pane GitHub Flavored Markdown editor & HTML export',
    category: 'format',
    tab: 'markdown',
    icon: BookOpen
  },
  {
    key: 'tab:html-css',
    label: 'HTML / CSS Preview',
    description: 'Live responsive HTML & CSS sandbox with device viewports',
    category: 'format',
    tab: 'html-css',
    icon: Browser
  },
  {
    key: 'tab:diagrams',
    label: 'Mermaid Diagrams',
    description: 'Live flowcharts, sequence, ER & state diagrams with SVG export',
    category: 'format',
    tab: 'diagrams',
    icon: FlowArrow
  },

  // Design Studio
  ...DESIGN_ITEMS.map((item) => ({
    key: `design:${item.id}`,
    label: item.label,
    description: item.description,
    category: 'design' as const,
    tab: 'design' as HubTab,
    designTool: item.id,
    icon: item.icon
  })),

  // Dev Utilities
  ...TOOLBOX_ITEMS.map((item) => ({
    key: `toolbox:${item.id}`,
    label: item.label,
    description: item.description,
    category: 'utilities' as const,
    tab: 'toolbox' as HubTab,
    toolboxTool: item.id,
    icon: item.icon
  }))
];

const CATEGORY_META: {
  id: ToolEntry['category'];
  title: string;
  subtitle: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: React.ComponentType<any>;
}[] = [
  {
    id: 'compare',
    title: 'Compare & Diff',
    subtitle: 'Spot changes across code, SQL queries, and UI screenshots',
    icon: GitDiff
  },
  {
    id: 'format',
    title: 'Format & Preview',
    subtitle: 'Beautify code, write Markdown, test HTML/CSS, and draw diagrams',
    icon: Sparkle
  },
  {
    id: 'design',
    title: 'Design Studio',
    subtitle: 'Tailwind colors, WCAG contrast, shadows, gradients & SVG tools',
    icon: Palette
  },
  {
    id: 'utilities',
    title: 'Dev Utilities',
    subtitle: '16 offline developer helpers for JSON, Regex, JWT, cURL, Cron & more',
    icon: Wrench
  }
];

export const HomeHub: React.FC<HomeHubProps> = ({
  pinnedKeys,
  recentKeys,
  usageMap,
  onTogglePin,
  onLaunchTool,
  onOpenCommandPalette
}) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | ToolEntry['category']>('all');

  const toolMap = useMemo(() => {
    const map = new Map<string, ToolEntry>();
    for (const t of ALL_HUB_TOOLS) map.set(t.key, t);
    return map;
  }, []);

  const detected = useMemo(() => detectInputTool(query), [query]);
  const detectedTool = detected ? toolMap.get(detected.targetKey) : undefined;

  const pinnedTools = useMemo(
    () => pinnedKeys.map((k) => toolMap.get(k)).filter((t): t is ToolEntry => Boolean(t)),
    [pinnedKeys, toolMap]
  );

  const topUsedTools = useMemo(() => {
    const topKeys = getTopUsedKeys(usageMap, 4);
    return topKeys
      .map((k) => toolMap.get(k))
      .filter((t): t is ToolEntry => Boolean(t));
  }, [usageMap, toolMap]);

  const recentTools = useMemo(
    () =>
      recentKeys
        .filter((k) => !pinnedKeys.includes(k))
        .map((k) => toolMap.get(k))
        .filter((t): t is ToolEntry => Boolean(t))
        .slice(0, 4),
    [recentKeys, pinnedKeys, toolMap]
  );

  const highlightTools = topUsedTools.length > 0 ? topUsedTools : recentTools;
  const isShowingTopUsed = topUsedTools.length > 0;

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_HUB_TOOLS.filter((tool) => {
      if (activeCategory !== 'all' && tool.category !== activeCategory) return false;
      if (!q) return true;
      return (
        tool.label.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  const groupedTools = useMemo(() => {
    return CATEGORY_META.map((cat) => ({
      ...cat,
      items: filteredTools.filter((t) => t.category === cat.id)
    })).filter((group) => group.items.length > 0);
  }, [filteredTools]);

  return (
    <div className="flex-1 overflow-y-auto pr-1 pb-8 scrollbar-thin">
      <div className="max-w-6xl mx-auto flex flex-col gap-7 pt-2">
        {/* Hero / Quick Launch */}
        <section className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#131419]/90 p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.08)] dark:shadow-[0_16px_40px_-20px_rgba(0,0,0,0.6)]">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#ff6b00]/[0.07] dark:bg-[#ff6b00]/[0.09] blur-3xl" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <h2 className="text-2xl sm:text-[26px] font-semibold tracking-[-0.025em] text-zinc-950 dark:text-white">
                What do you want to work on today?
              </h2>
              <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-1.5 flex flex-wrap items-center gap-1.5">
                <span>Jump into any tool below, pin your favorites, or press</span>
                <button
                  type="button"
                  onClick={onOpenCommandPalette}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.07] border border-zinc-200/90 dark:border-white/10 font-mono text-[11px] text-zinc-700 dark:text-zinc-200 hover:border-[#ff6b00]/50 hover:text-[#ff6b00] transition-colors cursor-pointer"
                >
                  <Command size={10} /> Ctrl+K
                </button>
                <span>to switch instantly.</span>
              </p>
            </div>

            {/* Inline Filter & Smart Paste Search */}
            <div className="relative w-full lg:w-96 shrink-0">
              <MagnifyingGlass
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && detectedTool) {
                    e.preventDefault();
                    onLaunchTool(detectedTool);
                  }
                }}
                placeholder="Search tools or paste JSON, JWT, SQL, cURL..."
                className="w-full h-10.5 pl-10 pr-3.5 rounded-xl bg-zinc-50/90 dark:bg-white/[0.04] border border-zinc-200/90 dark:border-white/[0.09] text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#ff6b00]/25 focus:border-[#ff6b00]/60 transition-all"
              />
            </div>
          </div>

          {/* Smart Paste Detection Banner */}
          {detected && detectedTool && (
            <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#ff6b00]/[0.08] border border-[#ff6b00]/25 animate-fade-in">
              <div className="flex items-center gap-2 text-[12.5px] text-zinc-800 dark:text-zinc-100">
                <MagicWand size={15} weight="duotone" className="text-[#ff6b00] shrink-0" />
                <span>
                  Detected <strong className="font-semibold text-[#ff6b00]">{detected.formatLabel}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => onLaunchTool(detectedTool)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#ff6b00] text-white text-[12px] font-medium hover:bg-[#e56000] transition-colors cursor-pointer shadow-xs"
              >
                <span>{detected.actionLabel}</span>
                <ArrowRight size={12} weight="bold" />
              </button>
            </div>
          )}

          {/* Category Segmented Filter */}
          <div className="relative flex flex-wrap items-center gap-1.5 mt-5 pt-4 border-t border-zinc-200/60 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-xs'
                  : 'bg-zinc-100/80 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-white/[0.08]'
              }`}
            >
              All Tools <span className="opacity-60 ml-0.5 font-mono text-[11px]">{ALL_HUB_TOOLS.length}</span>
            </button>
            {CATEGORY_META.map((cat) => {
              const Icon = cat.icon;
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-xs'
                      : 'bg-zinc-100/80 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-white/[0.08]'
                  }`}
                >
                  <Icon size={13.5} weight={isSelected ? 'duotone' : 'regular'} className={isSelected ? 'text-[#ff6b00]' : ''} />
                  <span>{cat.title}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Pinned & Most Used / Recent Strip (shown when not searching) */}
        {!query.trim() && activeCategory === 'all' && (pinnedTools.length > 0 || highlightTools.length > 0) && (
          <div className={`grid grid-cols-1 ${pinnedTools.length > 0 && highlightTools.length > 0 ? 'lg:grid-cols-2' : ''} gap-4`}>
            {pinnedTools.length > 0 && (
              <section className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#131419]/80 p-4.5 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-800 dark:text-zinc-200">
                    <PushPin size={14} weight="duotone" className="text-[#ff6b00]" />
                    <span>Pinned</span>
                  </div>
                  <span className="text-[11px] text-zinc-400">Synced to sidebar</span>
                </div>
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${highlightTools.length === 0 ? 'lg:grid-cols-3' : ''} gap-2.5`}>
                  {pinnedTools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <div
                        key={tool.key}
                        className="group flex items-center justify-between gap-2 p-2.5 rounded-xl border border-zinc-200/70 dark:border-white/[0.06] bg-zinc-50/70 dark:bg-white/[0.025] hover:bg-white dark:hover:bg-white/[0.05] hover:border-[#ff6b00]/40 hover:shadow-xs transition-all"
                      >
                        <button
                          type="button"
                          onClick={() => onLaunchTool(tool)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="w-8.5 h-8.5 rounded-lg bg-[#ff6b00]/10 text-[#ff6b00] ring-1 ring-[#ff6b00]/15 flex items-center justify-center shrink-0">
                            <Icon size={16} weight="duotone" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100 truncate">
                              {tool.label}
                            </div>
                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {tool.description}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onTogglePin(tool.key)}
                          title="Unpin tool"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-[#ff6b00] hover:bg-[#ff6b00]/10 transition-colors cursor-pointer shrink-0"
                        >
                          <PushPinSlash size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {highlightTools.length > 0 && (
              <section className="rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#131419]/80 p-4.5 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-zinc-800 dark:text-zinc-200">
                    {isShowingTopUsed ? (
                      <TrendUp size={14} weight="duotone" className="text-[#ff6b00]" />
                    ) : (
                      <ClockCounterClockwise size={14} weight="duotone" className="text-zinc-500" />
                    )}
                    <span>{isShowingTopUsed ? 'Most Used' : 'Recently Used'}</span>
                  </div>
                  <span className="text-[11px] text-zinc-400">
                    {isShowingTopUsed ? 'Your top tools' : 'Quick resume'}
                  </span>
                </div>
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${pinnedTools.length === 0 ? 'lg:grid-cols-3' : ''} gap-2.5`}>
                  {highlightTools.map((tool) => {
                    const Icon = tool.icon;
                    const count = usageMap?.[tool.key]?.count;
                    return (
                      <button
                        key={tool.key}
                        type="button"
                        onClick={() => onLaunchTool(tool)}
                        className="group flex items-center justify-between gap-2 p-2.5 rounded-xl border border-zinc-200/70 dark:border-white/[0.06] bg-zinc-50/70 dark:bg-white/[0.025] hover:bg-white dark:hover:bg-white/[0.05] hover:border-[#ff6b00]/40 hover:shadow-xs text-left transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8.5 h-8.5 rounded-lg bg-zinc-200/60 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 group-hover:text-[#ff6b00] flex items-center justify-center shrink-0 transition-colors">
                            <Icon size={16} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-medium text-zinc-900 dark:text-zinc-100 truncate">
                              {tool.label}
                            </div>
                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                              {tool.description}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {typeof count === 'number' && count > 0 && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-white/[0.07] text-zinc-500 dark:text-zinc-400">
                              {count}×
                            </span>
                          )}
                          <ArrowRight
                            size={13}
                            className="text-zinc-400 group-hover:text-[#ff6b00] group-hover:translate-x-0.5 transition-all"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Categorized Tool Directory */}
        {groupedTools.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-white/10 p-10 text-center">
            <p className="text-[14px] font-medium text-zinc-700 dark:text-zinc-200">
              No tools matched &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
              className="mt-3 px-3 py-1.5 rounded-lg bg-[#ff6b00]/10 text-[#ff6b00] text-[12px] font-medium hover:bg-[#ff6b00]/15 cursor-pointer"
            >
              Reset filter
            </button>
          </div>
        ) : (
          groupedTools.map((group) => {
            const GroupIcon = group.icon;
            return (
              <section key={group.id} className="flex flex-col gap-3">
                <div className="flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-2">
                    <GroupIcon size={16} weight="duotone" className="text-[#ff6b00]" />
                    <h3 className="text-[14px] font-semibold text-zinc-900 dark:text-white">
                      {group.title}
                    </h3>
                    <span className="text-[11px] font-mono text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-1.5 py-0.5 rounded">
                      {group.items.length}
                    </span>
                  </div>
                  <span className="hidden sm:inline text-[12px] text-zinc-500 dark:text-zinc-400">
                    {group.subtitle}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.items.map((tool) => {
                    const Icon = tool.icon;
                    const isPinned = pinnedKeys.includes(tool.key);
                    return (
                      <div
                        key={tool.key}
                        className="group relative flex items-start justify-between gap-2 p-4 rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-white/85 dark:bg-[#131419]/85 hover:-translate-y-0.5 hover:border-[#ff6b00]/45 hover:shadow-[0_8px_24px_-10px_rgba(255,107,0,0.18)] transition-all duration-200"
                      >
                        <button
                          type="button"
                          onClick={() => onLaunchTool(tool)}
                          className="flex items-start gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="w-9.5 h-9.5 rounded-xl bg-zinc-100/90 dark:bg-white/[0.05] ring-1 ring-zinc-950/[0.04] dark:ring-white/[0.07] text-zinc-600 dark:text-zinc-300 group-hover:bg-[#ff6b00]/10 group-hover:ring-[#ff6b00]/25 group-hover:text-[#ff6b00] flex items-center justify-center shrink-0 transition-all mt-0.5">
                            <Icon size={18} weight="duotone" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[13.5px] font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-[#ff6b00] transition-colors truncate">
                                {tool.label}
                              </span>
                              {tool.badge && (
                                <span className="text-[9.5px] font-semibold uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-[#ff6b00]/10 text-[#ff6b00] shrink-0">
                                  {tool.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[12px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5 leading-relaxed">
                              {tool.description}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onTogglePin(tool.key)}
                          title={isPinned ? 'Unpin from sidebar' : 'Pin to sidebar'}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer shrink-0 ${
                            isPinned
                              ? 'text-[#ff6b00] bg-[#ff6b00]/10'
                              : 'text-zinc-300 dark:text-zinc-600 opacity-0 group-hover:opacity-100 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <PushPin size={13} weight={isPinned ? 'fill' : 'regular'} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};

export default HomeHub;
