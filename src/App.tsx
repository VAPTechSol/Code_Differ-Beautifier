import { useState, useEffect, lazy, Suspense } from 'react';
import { MotionConfig } from 'motion/react';
import {
  GitDiff,
  Images,
  Database,
  Sparkle,
  Wrench,
  Smiley,
  SidebarSimple,
  BookOpen,
  Command,
  Lightbulb,
  List,
  X,
  DownloadSimple,
  DotsThree,
  Eye,
  FlowArrow,
  Browser,
  RocketLaunch,
  Palette,
  House,
  PushPin
} from '@phosphor-icons/react';
import {
  AnimatedIcon,
  AnimatedThemeIcon,
  AnimatedSearch
} from './components/AnimatedIcons';
import CodeDiff from './components/CodeDiff';
import ImageDiff from './components/ImageDiff';
import SqlCompare from './components/SqlCompare';
import Beautifier from './components/Beautifier';
import MarkdownStudio from './components/MarkdownStudio';
import HtmlCssPreview from './components/HtmlCssPreview';
import DesignStudio from './components/DesignStudio';
import DevToolbox from './components/DevToolbox';
import HomeHub, { ALL_HUB_TOOLS, type ToolEntry } from './components/HomeHub';
import EditorSkeleton from './components/EditorSkeleton';
import { TOOLBOX_ITEMS, type ToolCategory } from './constants/toolboxItems';
import { DESIGN_ITEMS, type DesignToolId } from './constants/designItems';
import DestressZone from './components/DestressZone';
import FeatureRequest from './components/FeatureRequest';
import CommandPalette from './components/CommandPalette';
import { PWAInstallModal } from './components/PWAInstallModal';
import { WhatsNewModal, type LaunchTarget } from './components/WhatsNewModal';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useAppUpdate } from './hooks/useAppUpdate';
import { useVisitorCount } from './hooks/useVisitorCount';
import { useDocumentSeo } from './hooks/useDocumentSeo';
import { resolveRouteFromLocation } from './utils/seoRoutes';
import { getUsageMap, trackToolUsage, type ToolUsageMap } from './utils/usageTracker';
import { useTheme } from './context/ThemeContext';
import './App.css';
import { VERSION } from './version';

const DiagramStudio = lazy(() => import('./components/DiagramStudio'));

type Tab =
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

function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-xl';
  const iconDim = size === 'sm' ? 'w-4 h-4' : 'w-4.5 h-4.5';
  return (
    <div
      className={`${dim} relative bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 dark:border-white/15 flex items-center justify-center shrink-0 shadow-xs overflow-hidden group-hover:border-[#ff6b00]/60 transition-colors`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-[#ff6b00]/20 via-transparent to-transparent opacity-80" />
      <svg
        className={`relative z-10 ${iconDim} text-white`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="12" y1="3" x2="12" y2="21" stroke="#ff6b00" strokeWidth="2" strokeDasharray="2 2" />
        <line x1="4" y1="12" x2="20" y2="12" stroke="#ff6b00" strokeWidth="2.2" />
        <path d="M8 6H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" stroke="currentColor" strokeWidth="2.2" />
        <path d="M16 6h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="2" fill="#ff6b00" stroke="white" strokeWidth="1" />
      </svg>
    </div>
  );
}

function App() {
  const [initialRoute] = useState(() => resolveRouteFromLocation());
  const [activeTab, setActiveTab] = useState<Tab>(initialRoute.tab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [pinnedKeys, setPinnedKeys] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('align-studio-pinned-tools');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return ['tab:diff', 'tab:beautifier', 'toolbox:json'];
  });
  const [recentKeys, setRecentKeys] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('align-studio-recent-tools');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });
  const [usageMap, setUsageMap] = useState<ToolUsageMap>(() => getUsageMap());
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isWhatsNewOpen, setIsWhatsNewOpen] = useState(false);
  const [designInitialTool, setDesignInitialTool] = useState<DesignToolId>(initialRoute.designTool);
  const [toolboxInitialTool, setToolboxInitialTool] = useState<ToolCategory>(initialRoute.toolboxTool);
  const { theme, toggleTheme } = useTheme();
  const { isInstallable, canPromptDirectly, isInstalled, isIOS, installApp } = usePWAInstall();
  const { showUpdateBanner, latestVersion, applyUpdate, dismissUpdate } = useAppUpdate();
  const visitorCount = useVisitorCount();
  const activeSeo = useDocumentSeo(activeTab, designInitialTool, toolboxInitialTool);

  // Sync browser back/forward navigation with active workspace
  useEffect(() => {
    const handlePopState = () => {
      const next = resolveRouteFromLocation();
      setActiveTab(next.tab);
      setDesignInitialTool(next.designTool);
      setToolboxInitialTool(next.toolboxTool);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Auto-show personalized "What's New" modal once per major version after splash finishes
  useEffect(() => {
    const seen = localStorage.getItem('align-studio-seen-version');
    if (seen === VERSION) return;
    const timer = setTimeout(() => {
      setIsWhatsNewOpen(true);
    }, 650);
    return () => clearTimeout(timer);
  }, []);

  const handleCloseWhatsNew = () => {
    localStorage.setItem('align-studio-seen-version', VERSION);
    setIsWhatsNewOpen(false);
  };

  const handleLaunchFromWhatsNew = (target: LaunchTarget) => {
    if (target.designTool) setDesignInitialTool(target.designTool);
    if (target.toolboxTool) setToolboxInitialTool(target.toolboxTool as ToolCategory);
    setActiveTab(target.tab);
    setIsMobileMenuOpen(false);
  };

  // Keyboard shortcut Ctrl+K / Cmd+K for Command Palette
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const recordRecentKey = (key: string) => {
    setUsageMap(trackToolUsage(key));
    setRecentKeys((prev) => {
      const next = [key, ...prev.filter((k) => k !== key)].slice(0, 8);
      try {
        localStorage.setItem('align-studio-recent-tools', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleTogglePin = (key: string) => {
    setPinnedKeys((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key].slice(0, 6);
      try {
        localStorage.setItem('align-studio-pinned-tools', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleLaunchHubTool = (entry: ToolEntry) => {
    if (entry.designTool) setDesignInitialTool(entry.designTool);
    if (entry.toolboxTool) setToolboxInitialTool(entry.toolboxTool);
    setActiveTab(entry.tab);
    recordRecentKey(entry.key);
    setIsMobileMenuOpen(false);
  };

  const compareNavItems = [
    { id: 'diff' as Tab, label: 'Code Compare', icon: GitDiff, description: 'Side-by-side & inline code diffs' },
    { id: 'image-diff' as Tab, label: 'Visual Diff', icon: Images, description: 'Screenshot slider & pixel compare' },
    { id: 'sql-compare' as Tab, label: 'SQL Compare', icon: Database, description: 'Dialect-aware SQL query diffs' }
  ];

  const formatNavItems = [
    { id: 'beautifier' as Tab, label: 'Beautifier', icon: Sparkle, description: 'Format JS, TS, HTML, CSS, JSON & SQL' },
    { id: 'markdown' as Tab, label: 'Markdown Studio', icon: BookOpen, description: 'Dual-pane markdown editor & export' },
    { id: 'html-css' as Tab, label: 'HTML / CSS Preview', icon: Browser, description: 'Live responsive HTML & CSS sandbox' },
    { id: 'diagrams' as Tab, label: 'Mermaid Diagrams', icon: FlowArrow, description: 'Live flowcharts, sequence & ER diagrams' }
  ];

  const primaryNavItems = [...compareNavItems, ...formatNavItems];

  const secondaryNavItems = [
    { id: 'destress' as Tab, label: 'Destress Zone', icon: Smiley, description: 'Mini-games & quick developer break' },
    { id: 'feature-request' as Tab, label: 'Feature Request', icon: Lightbulb, description: 'Share ideas with VAPTechSol' }
  ];

  const handleNavigateToolbox = (toolId: string) => {
    setToolboxInitialTool(toolId as ToolCategory);
  };

  const handleNavigateDesign = (toolId: string) => {
    setDesignInitialTool(toolId as DesignToolId);
  };

  const handleTabSelect = (tab: Tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const handleToolboxSelect = (toolId: ToolCategory) => {
    setToolboxInitialTool(toolId);
    setActiveTab('toolbox');
    setIsMobileMenuOpen(false);
  };

  const handleDesignSelect = (toolId: DesignToolId) => {
    setDesignInitialTool(toolId);
    setActiveTab('design');
    setIsMobileMenuOpen(false);
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="flex flex-col md:flex-row h-[100dvh] w-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-main)] font-sans">
      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateTab={(tab) => setActiveTab(tab as Tab)}
        onNavigateToolbox={handleNavigateToolbox}
        onNavigateDesign={handleNavigateDesign}
        onOpenWhatsNew={() => setIsWhatsNewOpen(true)}
        onToggleTheme={toggleTheme}
        currentTheme={theme}
      />

      {/* Personalized "What's New" Animated Experience */}
      <WhatsNewModal
        isOpen={isWhatsNewOpen}
        onClose={handleCloseWhatsNew}
        onLaunchFeature={handleLaunchFromWhatsNew}
      />

      {/* PWA Install Modal */}
      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        onInstall={installApp}
        canPromptDirectly={canPromptDirectly}
        isIOS={isIOS}
      />

      {/* Live Release Update Banner */}
      {showUpdateBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-11 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-zinc-900 dark:bg-zinc-950 text-white border border-white/15 shadow-2xl backdrop-blur-md animate-fade-in"
        >
          <span className="w-2 h-2 rounded-full bg-[#ff6b00] animate-pulse shrink-0" />
          <span className="text-[12.5px] font-medium whitespace-nowrap">
            New release available{latestVersion ? ` (v${latestVersion})` : ''}
          </span>
          <button
            type="button"
            onClick={applyUpdate}
            className="px-3 py-1 rounded-lg bg-[#ff6b00] hover:bg-[#e56000] text-white text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Update &amp; Reload
          </button>
          <button
            type="button"
            onClick={dismissUpdate}
            aria-label="Dismiss update notification"
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Mobile Top Header (< md) */}
      <header className="md:hidden pt-safe flex items-center justify-between px-3.5 py-2.5 bg-white/95 dark:bg-[#111216]/95 backdrop-blur-md border-b border-zinc-200 dark:border-white/[0.08] shrink-0 z-30 select-none">
        <div
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => handleTabSelect('diff')}
        >
          <BrandMark size="sm" />
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-sm tracking-tight text-zinc-900 dark:text-white leading-none">
              Align
            </span>
            <span className="text-[10px] font-semibold text-[#ff6b00] px-1.5 py-0.5 rounded-full bg-[#ff6b00]/10 border border-[#ff6b00]/20 leading-none">
              Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {isInstallable && !isInstalled && (
            <button
              onClick={() => setIsInstallModalOpen(true)}
              className="btn-primary py-1 px-2.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 mr-1"
              title="Install Align Studio App"
            >
              <DownloadSimple size={12} weight="bold" />
              <span>Install</span>
            </button>
          )}

          <button
            onClick={() => setIsCommandPaletteOpen(true)}
            className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors"
            title="Search Tools (Cmd+K)"
          >
            <AnimatedSearch size={16} />
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors"
            title="Toggle theme"
          >
            <AnimatedThemeIcon theme={theme} size={16} />
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors"
            title="Open Menu"
            aria-label="Toggle navigation drawer"
          >
            {isMobileMenuOpen ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Panel */}
      <aside
        className={`md:hidden fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-white dark:bg-[#111216] border-l border-zinc-200 dark:border-white/[0.08] z-50 flex flex-col justify-between pt-safe pb-safe shadow-2xl transition-transform duration-250 ease-out select-none ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="px-4 py-3.5 border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-zinc-900 dark:text-white">
              Workspace
            </span>
            <span className="text-[10px] font-mono text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] px-1.5 py-0.5 rounded">
              v{VERSION}
            </span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06]"
          >
            <X size={17} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
          <span className="px-2 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Studio
          </span>
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabSelect(item.id)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all ${
                  isActive
                    ? 'bg-[#ff6b00]/10 text-[#ff6b00] border border-[#ff6b00]/25 font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-[#ff6b00]' : 'text-zinc-400 dark:text-zinc-500'} />
                <div className="min-w-0">
                  <span className="text-[13px] font-medium block truncate">{item.label}</span>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500 block truncate">
                    {item.description}
                  </span>
                </div>
              </button>
            );
          })}

          <span className="px-2 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Design Studio ({DESIGN_ITEMS.length})
          </span>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {DESIGN_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeTab === 'design' && designInitialTool === item.id;
              const isLastOdd = idx === DESIGN_ITEMS.length - 1 && DESIGN_ITEMS.length % 2 === 1;
              return (
                <button
                  key={item.id}
                  onClick={() => handleDesignSelect(item.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-left transition-all ${
                    isLastOdd ? 'col-span-2' : ''
                  } ${
                    isActive
                      ? 'bg-[#ff6b00]/10 text-[#ff6b00] border border-[#ff6b00]/25 font-semibold'
                      : 'text-zinc-700 dark:text-zinc-300 bg-zinc-50/70 dark:bg-white/[0.03] hover:bg-zinc-100 dark:hover:bg-white/[0.06] border border-zinc-200/70 dark:border-white/[0.06]'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-[#ff6b00] shrink-0' : 'text-zinc-400 dark:text-zinc-500 shrink-0'} />
                  <span className="text-[12px] font-medium truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <span className="px-2 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Dev Utilities ({TOOLBOX_ITEMS.length})
          </span>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {TOOLBOX_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeTab === 'toolbox' && toolboxInitialTool === item.id;
              const isLastOdd = idx === TOOLBOX_ITEMS.length - 1 && TOOLBOX_ITEMS.length % 2 === 1;
              return (
                <button
                  key={item.id}
                  onClick={() => handleToolboxSelect(item.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-left transition-all ${
                    isLastOdd ? 'col-span-2' : ''
                  } ${
                    isActive
                      ? 'bg-[#ff6b00]/10 text-[#ff6b00] border border-[#ff6b00]/25 font-semibold'
                      : 'text-zinc-700 dark:text-zinc-300 bg-zinc-50/70 dark:bg-white/[0.03] hover:bg-zinc-100 dark:hover:bg-white/[0.06] border border-zinc-200/70 dark:border-white/[0.06]'
                  }`}
                >
                  <Icon size={14} className={isActive ? 'text-[#ff6b00] shrink-0' : 'text-zinc-400 dark:text-zinc-500 shrink-0'} />
                  <span className="text-[12px] font-medium truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <span className="px-2 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            More
          </span>
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              setIsWhatsNewOpen(true);
            }}
            className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-all bg-[#ff6b00]/8 border border-[#ff6b00]/25 text-[#ff6b00] hover:bg-[#ff6b00]/12 mb-0.5"
          >
            <div className="flex items-center gap-3 min-w-0">
              <RocketLaunch size={16} weight="duotone" className="text-[#ff6b00] shrink-0" />
              <div className="min-w-0">
                <span className="text-[13px] font-semibold block truncate">What&rsquo;s New</span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block truncate">
                  v{VERSION} tour tailored for you
                </span>
              </div>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#ff6b00] text-white shrink-0">NEW</span>
          </button>
          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabSelect(item.id)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all ${
                  isActive
                    ? 'bg-[#ff6b00]/10 text-[#ff6b00] border border-[#ff6b00]/25 font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-[#ff6b00]' : 'text-zinc-400 dark:text-zinc-500'} />
                <div className="min-w-0">
                  <span className="text-[13px] font-medium block truncate">{item.label}</span>
                  <span className="text-[11px] text-zinc-400 dark:text-zinc-500 block truncate">
                    {item.description}
                  </span>
                </div>
              </button>
            );
          })}

          {isInstallable && !isInstalled && (
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsInstallModalOpen(true);
              }}
              className="mt-2 flex items-center gap-3 p-3 rounded-xl bg-[#ff6b00]/8 border border-[#ff6b00]/25 text-[#ff6b00] text-left hover:bg-[#ff6b00]/12 transition-colors"
            >
              <DownloadSimple size={17} weight="duotone" />
              <div>
                <span className="text-[13px] font-semibold block">Install App (PWA)</span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                  Offline access on your home screen
                </span>
              </div>
            </button>
          )}
        </div>

        <div className="p-3.5 border-t border-zinc-200 dark:border-white/[0.08] flex flex-col gap-2 text-[11px] text-zinc-400">
          {visitorCount !== null && (
            <div className="flex items-center justify-center">
              <span className="inline-flex items-center gap-1 font-mono">
                <Eye size={12} className="text-[#ff6b00]" />
                <span>{visitorCount.toLocaleString()} visits</span>
              </span>
            </div>
          )}
          <div className="text-center">
            Made with ❤️ by{' '}
            <a
              href="https://www.vaptechsol.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ff6b00] hover:underline font-medium"
            >
              VAPTechSol
            </a>
          </div>
        </div>
      </aside>

      {/* Desktop Left Sidebar (>= md) */}
      <aside
        className={`hidden md:flex relative z-20 h-full bg-[var(--bg-sidebar)]/95 backdrop-blur-xl border-r border-zinc-200/70 dark:border-white/[0.06] flex-col justify-between transition-all duration-200 ease-out select-none shrink-0 ${
          sidebarCollapsed ? 'w-[60px]' : 'w-[244px]'
        }`}
      >
        {/* Brand Header */}
        <div className={`h-13 flex items-center shrink-0 ${sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'}`}>
          <div
            className="flex items-center gap-2.5 cursor-pointer group min-w-0"
            onClick={() => setActiveTab('diff')}
          >
            <BrandMark size="sm" />
            {!sidebarCollapsed && (
              <div className="flex items-baseline gap-1.5 min-w-0 animate-fade-in">
                <span className="font-semibold text-[15px] tracking-tight text-zinc-900 dark:text-white leading-none group-hover:text-[#ff6b00] transition-colors">
                  Align
                </span>
                <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 leading-none">
                  Studio
                </span>
              </div>
            )}
          </div>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setIsWhatsNewOpen(true)}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              title={`What's New in v${VERSION}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b00]" />
              <span>v{VERSION}</span>
            </button>
          )}
        </div>

        {/* Command Palette Quick Search */}
        <div className="px-3 pb-2">
          <button
            onClick={() => setIsCommandPaletteOpen(true)}
            className={`w-full flex items-center justify-between h-8 rounded-lg text-[12px] bg-white/80 dark:bg-white/[0.03] ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08] hover:ring-zinc-950/[0.14] dark:hover:ring-white/[0.16] text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-all cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-0' : 'px-2.5'
            }`}
            title="Quick Search & Commands (Ctrl + K)"
          >
            <div className="flex items-center gap-2">
              <AnimatedSearch size={13} className="text-zinc-400 shrink-0" />
              {!sidebarCollapsed && <span>Search tools...</span>}
            </div>
            {!sidebarCollapsed && (
              <kbd className="text-[10px] font-sans font-medium px-1.5 py-0.5 rounded bg-zinc-100/90 dark:bg-white/[0.06] text-zinc-400 tracking-wide">
                ⌘ K
              </kbd>
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Workspace and studio navigation" className="flex-1 px-2.5 py-1 flex flex-col gap-0.5 overflow-y-auto min-h-0 scrollbar-none">
          {/* Home Hub */}
          <button
            onClick={() => setActiveTab('home')}
            className={`relative flex items-center gap-2.5 h-8.5 rounded-lg transition-all duration-150 group cursor-pointer shrink-0 ${
              activeTab === 'home'
                ? 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04] font-normal'
            } ${sidebarCollapsed ? 'justify-center px-0' : 'px-2.5'}`}
            title="Home — All Tools & Pinned"
          >
            {activeTab === 'home' && !sidebarCollapsed && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#ff6b00]" />
            )}
            <AnimatedIcon
              icon={House}
              size={15}
              active={activeTab === 'home'}
              effect="lift"
              className={
                activeTab === 'home'
                  ? 'text-[#ff6b00] shrink-0'
                  : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 shrink-0'
              }
            />
            {!sidebarCollapsed && <span className="text-[13px] tracking-[-0.01em] truncate">Home</span>}
          </button>

          {/* Pinned Quick-Access */}
          {!sidebarCollapsed && pinnedKeys.length > 0 && (
            <>
              <div className="my-2 border-t border-zinc-200/60 dark:border-white/[0.05]" />
              <span className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400/90 dark:text-zinc-500 flex items-center gap-1">
                <PushPin size={10} weight="fill" className="text-[#ff6b00]" />
                Pinned
              </span>
              {pinnedKeys.map((key) => {
                const entry = ALL_HUB_TOOLS.find((t) => t.key === key);
                if (!entry) return null;
                const Icon = entry.icon;
                const isActive =
                  activeTab === entry.tab &&
                  (!entry.designTool || designInitialTool === entry.designTool) &&
                  (!entry.toolboxTool || toolboxInitialTool === entry.toolboxTool);
                return (
                  <button
                    key={`pin-${entry.key}`}
                    onClick={() => handleLaunchHubTool(entry)}
                    className={`relative flex items-center gap-2.5 h-7.5 px-2.5 rounded-lg transition-all duration-150 group cursor-pointer shrink-0 ${
                      isActive
                        ? 'text-[#ff6b00] bg-[#ff6b00]/8 font-medium'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04]'
                    }`}
                    title={entry.description}
                  >
                    <Icon size={13.5} weight={isActive ? 'duotone' : 'regular'} className="shrink-0" />
                    <span className="text-[12.5px] truncate">{entry.label}</span>
                  </button>
                );
              })}
            </>
          )}

          <div className="my-2 border-t border-zinc-200/60 dark:border-white/[0.05]" />

          {!sidebarCollapsed && (
            <span className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400/90 dark:text-zinc-500">
              Compare
            </span>
          )}
          {compareNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  recordRecentKey(`tab:${item.id}`);
                }}
                className={`relative flex items-center gap-2.5 h-8.5 rounded-lg transition-all duration-150 group cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04] font-normal'
                } ${sidebarCollapsed ? 'justify-center px-0' : 'px-2.5'}`}
                title={sidebarCollapsed ? item.label : item.description}
              >
                {isActive && !sidebarCollapsed && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#ff6b00]" />
                )}
                <AnimatedIcon
                  icon={Icon}
                  size={15}
                  active={isActive}
                  effect="lift"
                  className={
                    isActive
                      ? 'text-[#ff6b00] shrink-0'
                      : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 shrink-0'
                  }
                />
                {!sidebarCollapsed && (
                  <span className="text-[13px] tracking-[-0.01em] truncate">{item.label}</span>
                )}
              </button>
            );
          })}

          <div className="my-2 border-t border-zinc-200/60 dark:border-white/[0.05]" />

          {!sidebarCollapsed && (
            <span className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400/90 dark:text-zinc-500">
              Format &amp; Preview
            </span>
          )}
          {formatNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  recordRecentKey(`tab:${item.id}`);
                }}
                className={`relative flex items-center gap-2.5 h-8.5 rounded-lg transition-all duration-150 group cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04] font-normal'
                } ${sidebarCollapsed ? 'justify-center px-0' : 'px-2.5'}`}
                title={sidebarCollapsed ? item.label : item.description}
              >
                {isActive && !sidebarCollapsed && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#ff6b00]" />
                )}
                <AnimatedIcon
                  icon={Icon}
                  size={15}
                  active={isActive}
                  effect="lift"
                  className={
                    isActive
                      ? 'text-[#ff6b00] shrink-0'
                      : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 shrink-0'
                  }
                />
                {!sidebarCollapsed && (
                  <span className="text-[13px] tracking-[-0.01em] truncate">{item.label}</span>
                )}
              </button>
            );
          })}

          <div className="my-2 border-t border-zinc-200/60 dark:border-white/[0.05]" />

          {!sidebarCollapsed && (
            <span className="px-2.5 pb-1 text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400/90 dark:text-zinc-500">
              Suites
            </span>
          )}

          {/* Design Studio Suite */}
          <button
            type="button"
            onClick={() => setActiveTab('design')}
            className={`relative w-full flex items-center h-8.5 rounded-lg transition-all duration-150 group cursor-pointer shrink-0 ${
              activeTab === 'design'
                ? 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04] font-normal'
            } ${sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'}`}
            title="Design Studio — 5 Visual UI & CSS Tools"
          >
            {activeTab === 'design' && !sidebarCollapsed && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#ff6b00]" />
            )}
            <span className="flex items-center gap-2.5 min-w-0">
              <AnimatedIcon
                icon={Palette}
                size={15}
                active={activeTab === 'design'}
                effect="lift"
                className={
                  activeTab === 'design'
                    ? 'text-[#ff6b00] shrink-0'
                    : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 shrink-0'
                }
              />
              {!sidebarCollapsed && (
                <span className="text-[13px] tracking-[-0.01em] truncate">Design Studio</span>
              )}
            </span>
            {!sidebarCollapsed && (
              <span className="text-[10.5px] font-mono text-zinc-400 dark:text-zinc-500 shrink-0">
                {DESIGN_ITEMS.length}
              </span>
            )}
          </button>

          {/* Dev Utilities Suite */}
          <button
            type="button"
            onClick={() => setActiveTab('toolbox')}
            className={`relative w-full flex items-center h-8.5 rounded-lg transition-all duration-150 group cursor-pointer shrink-0 ${
              activeTab === 'toolbox'
                ? 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-medium shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08]'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04] font-normal'
            } ${sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-2.5'}`}
            title="Dev Utilities — 16 Offline Developer Tools"
          >
            {activeTab === 'toolbox' && !sidebarCollapsed && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[#ff6b00]" />
            )}
            <span className="flex items-center gap-2.5 min-w-0">
              <AnimatedIcon
                icon={Wrench}
                size={15}
                active={activeTab === 'toolbox'}
                effect="lift"
                className={
                  activeTab === 'toolbox'
                    ? 'text-[#ff6b00] shrink-0'
                    : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 shrink-0'
                }
              />
              {!sidebarCollapsed && (
                <span className="text-[13px] tracking-[-0.01em] truncate">Dev Utilities</span>
              )}
            </span>
            {!sidebarCollapsed && (
              <span className="text-[10.5px] font-mono text-zinc-400 dark:text-zinc-500 shrink-0">
                {TOOLBOX_ITEMS.length}
              </span>
            )}
          </button>
        </nav>

        {/* Minimal Sidebar Footer */}
        <div className="px-2.5 py-2 border-t border-zinc-200/60 dark:border-white/[0.05] flex flex-col gap-1 shrink-0">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveTab('destress')}
                className={`flex-1 flex items-center gap-2 h-7.5 px-2 rounded-lg text-[12px] transition-all cursor-pointer ${
                  activeTab === 'destress'
                    ? 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-medium ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08]'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04]'
                }`}
                title="Destress Zone — Mini-games & developer break"
              >
                <Smiley size={14} weight={activeTab === 'destress' ? 'duotone' : 'regular'} className={activeTab === 'destress' ? 'text-[#ff6b00]' : ''} />
                <span className="truncate">Destress</span>
              </button>
              <button
                onClick={() => setActiveTab('feature-request')}
                className={`flex-1 flex items-center gap-2 h-7.5 px-2 rounded-lg text-[12px] transition-all cursor-pointer ${
                  activeTab === 'feature-request'
                    ? 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-medium ring-1 ring-zinc-950/[0.06] dark:ring-white/[0.08]'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.04]'
                }`}
                title="Feature Request & Ideas"
              >
                <Lightbulb size={14} weight={activeTab === 'feature-request' ? 'duotone' : 'regular'} className={activeTab === 'feature-request' ? 'text-[#ff6b00]' : ''} />
                <span className="truncate">Ideas</span>
              </button>
            </div>
          )}

          <div className={`flex items-center ${sidebarCollapsed ? 'flex-col gap-1' : 'justify-between gap-1'}`}>
            <button
              onClick={toggleTheme}
              className={`flex items-center gap-2 h-8 rounded-lg text-[12px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.05] transition-all cursor-pointer ${
                sidebarCollapsed ? 'w-9 justify-center px-0' : 'flex-1 px-2'
              }`}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <AnimatedThemeIcon theme={theme} size={15} />
              {!sidebarCollapsed && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
            </button>

            {isInstallable && !isInstalled && (
              <button
                onClick={() => setIsInstallModalOpen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#ff6b00] hover:bg-[#ff6b00]/10 transition-all cursor-pointer shrink-0"
                title="Install Align Studio Desktop App (PWA)"
              >
                <DownloadSimple size={15} weight="duotone" />
              </button>
            )}

            {sidebarCollapsed && (
              <button
                onClick={() => setIsWhatsNewOpen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-[#ff6b00] hover:bg-zinc-200/45 dark:hover:bg-white/[0.05] transition-all cursor-pointer shrink-0"
                title={`What's New in v${VERSION}`}
              >
                <RocketLaunch size={15} weight="duotone" />
              </button>
            )}

            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/45 dark:hover:bg-white/[0.05] transition-all cursor-pointer shrink-0"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              <SidebarSimple size={15} weight={sidebarCollapsed ? 'duotone' : 'regular'} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace Viewport */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[var(--bg-app)] relative min-w-0">
        {/* Main Workspace Display Area */}
        <main aria-label={activeSeo.h1} className="content-pane relative z-10 flex-1 overflow-hidden p-2.5 sm:p-4 md:px-6 md:py-4 min-h-0 flex flex-col">
          <h1 className="sr-only">{activeSeo.h1}</h1>
          <div className="max-w-[1680px] mx-auto w-full flex-1 flex flex-col min-h-0">
            <div className={activeTab === 'home' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <HomeHub
                pinnedKeys={pinnedKeys}
                recentKeys={recentKeys}
                usageMap={usageMap}
                onTogglePin={handleTogglePin}
                onLaunchTool={handleLaunchHubTool}
                onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
              />
            </div>
            <div className={activeTab === 'diff' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <CodeDiff />
            </div>
            <div className={activeTab === 'image-diff' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <ImageDiff />
            </div>
            <div className={activeTab === 'sql-compare' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <SqlCompare />
            </div>
            <div className={activeTab === 'beautifier' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <Beautifier />
            </div>
            <div className={activeTab === 'markdown' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <MarkdownStudio />
            </div>
            <div className={activeTab === 'html-css' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <HtmlCssPreview />
            </div>
            {activeTab === 'diagrams' && (
              <div className="flex flex-col flex-1 min-h-0 animate-tab-switch">
                <Suspense fallback={<EditorSkeleton label="Loading Mermaid Diagram Studio..." />}>
                  <DiagramStudio />
                </Suspense>
              </div>
            )}
            <div className={activeTab === 'design' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <DesignStudio initialTool={designInitialTool} onToolChange={setDesignInitialTool} />
            </div>
            <div className={activeTab === 'toolbox' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <DevToolbox initialTool={toolboxInitialTool} onToolChange={setToolboxInitialTool} />
            </div>
            <div className={activeTab === 'destress' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <DestressZone />
            </div>
            <div className={activeTab === 'feature-request' ? 'flex flex-col flex-1 min-h-0 animate-tab-switch' : 'hidden'}>
              <FeatureRequest />
            </div>
          </div>
        </main>

        {/* Minimal Desktop Status Bar */}
        <footer className="hidden md:flex relative z-10 h-8 bg-white/85 dark:bg-[#111216]/85 border-t border-zinc-200/80 dark:border-white/[0.07] pl-5 pr-20 items-center justify-between gap-3 text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0 backdrop-blur-md select-none whitespace-nowrap overflow-hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setActiveTab('feature-request')}
              className="hover:text-[#ff6b00] font-medium transition-colors cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Lightbulb size={11} className="text-[#ff6b00]" />
              <span>Feedback</span>
            </button>
            <span className="hidden lg:inline text-zinc-300 dark:text-zinc-700 shrink-0">•</span>
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="hidden lg:flex items-center gap-1 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer shrink-0"
            >
              <Command size={11} />
              <span>
                <kbd className="px-1 py-0.2 bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 rounded font-mono text-[10px]">
                  Ctrl+K
                </kbd>{' '}
                palette
              </span>
            </button>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {visitorCount !== null && (
              <>
                <span
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400"
                  title="Total site visits"
                >
                  <Eye size={11} className="text-[#ff6b00]" />
                  <span>{visitorCount.toLocaleString()} visits</span>
                </span>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
              </>
            )}
            <button
              type="button"
              onClick={() => setIsWhatsNewOpen(true)}
              className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-500 hover:text-[#ff6b00] transition-colors cursor-pointer"
              title="Open What's New in v2.0.0"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b00] animate-pulse" />
              <span>v{VERSION}</span>
            </button>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span>
              Made with ❤️ by{' '}
              <a
                href="https://www.vaptechsol.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#ff6b00] hover:underline font-medium"
              >
                VAPTechSol
              </a>
            </span>
          </div>
        </footer>

        {/* Mobile Bottom Navigation Bar (< md) */}
        <nav className="md:hidden pb-safe relative z-30 bg-white/95 dark:bg-[#111216]/95 backdrop-blur-md border-t border-zinc-200 dark:border-white/[0.08] px-2 py-1.5 flex items-center justify-around shrink-0 select-none">
          <button
            onClick={() => handleTabSelect('home')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeTab === 'home'
                ? 'text-[#ff6b00] bg-[#ff6b00]/10 font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <House size={18} weight={activeTab === 'home' ? 'duotone' : 'regular'} />
            <span className="text-[10px] mt-0.5">Home</span>
          </button>

          <button
            onClick={() => handleTabSelect('diff')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeTab === 'diff'
                ? 'text-[#ff6b00] bg-[#ff6b00]/10 font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <GitDiff size={18} weight={activeTab === 'diff' ? 'duotone' : 'regular'} />
            <span className="text-[10px] mt-0.5">Compare</span>
          </button>

          <button
            onClick={() => handleTabSelect('beautifier')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeTab === 'beautifier'
                ? 'text-[#ff6b00] bg-[#ff6b00]/10 font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Sparkle size={18} weight={activeTab === 'beautifier' ? 'duotone' : 'regular'} />
            <span className="text-[10px] mt-0.5">Beautify</span>
          </button>

          <button
            onClick={() => handleTabSelect('toolbox')}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              activeTab === 'toolbox'
                ? 'text-[#ff6b00] bg-[#ff6b00]/10 font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <Wrench size={18} weight={activeTab === 'toolbox' ? 'duotone' : 'regular'} />
            <span className="text-[10px] mt-0.5">Toolbox</span>
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
              ['sql-compare', 'markdown', 'html-css', 'image-diff', 'diagrams', 'design', 'destress', 'feature-request'].includes(activeTab)
                ? 'text-[#ff6b00] bg-[#ff6b00]/10 font-semibold'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
            title="More Tools"
          >
            <DotsThree size={18} weight="bold" />
            <span className="text-[10px] mt-0.5">More</span>
          </button>
        </nav>
      </div>
    </div>
    </MotionConfig>
  );
}

export default App;
