import React, { useState, useEffect, useRef } from 'react';
import type { Icon } from '@phosphor-icons/react';
import {
  MagnifyingGlass,
  GitDiff,
  Database,
  Sparkle,
  Wrench,
  Smiley,
  Sun,
  Moon,
  NotePencil,
  Binary,
  Link,
  TextAa,
  Key,
  ShieldCheck,
  BracketsCurly,
  Asterisk,
  ListNumbers,
  FileArchive,
  Lightbulb,
  X,
  Fingerprint,
  Clock,
  CalendarDots,
  Images,
  FlowArrow,
  Palette,
  SquareHalf,
  Gradient,
  FileSvg,
  GridFour,
  ListChecks,
  TerminalWindow,
  CodeBlock,
  Browser,
  RocketLaunch
} from '@phosphor-icons/react';

export interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  category: 'Tools' | 'Design Studio' | 'Dev Toolbox' | 'Actions' | 'Languages';
  icon: Icon;
  action: () => void;
  keywords?: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tabId: string) => void;
  onNavigateToolbox?: (toolId: string) => void;
  onNavigateDesign?: (toolId: string) => void;
  onOpenWhatsNew?: () => void;
  onToggleTheme: () => void;
  currentTheme: 'light' | 'dark';
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
  onNavigateToolbox,
  onNavigateDesign,
  onOpenWhatsNew,
  onToggleTheme,
  currentTheme
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Global keydown handler for Escape & arrow keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const items: CommandItem[] = [
    // Primary Tools
    {
      id: 'tab-diff',
      title: 'Code Compare',
      subtitle: 'Compare side-by-side or inline code diffs',
      category: 'Tools',
      icon: GitDiff,
      action: () => { onNavigateTab('diff'); onClose(); },
      keywords: ['compare', 'diff', 'code', 'merge', 'git']
    },
    {
      id: 'tab-image-diff',
      title: 'Visual / Image Diff',
      subtitle: 'Compare UI screenshots with slider, onion-skin & pixel delta',
      category: 'Tools',
      icon: Images,
      action: () => { onNavigateTab('image-diff'); onClose(); },
      keywords: ['image', 'visual', 'screenshot', 'figma', 'qa', 'pixel', 'diff']
    },
    {
      id: 'tab-sql',
      title: 'SQL Compare',
      subtitle: 'Smart dialect comparisons and Redgate formatters',
      category: 'Tools',
      icon: Database,
      action: () => { onNavigateTab('sql-compare'); onClose(); },
      keywords: ['sql', 'database', 'query', 'mysql', 'postgres', 'redgate']
    },
    {
      id: 'tab-beautifier',
      title: 'Code Beautifier',
      subtitle: 'Format JS, TS, HTML, CSS, JSON, SQL & Python',
      category: 'Tools',
      icon: Sparkle,
      action: () => { onNavigateTab('beautifier'); onClose(); },
      keywords: ['beautify', 'format', 'prettify', 'indent', 'clean']
    },
    {
      id: 'tab-markdown',
      title: 'Markdown Studio',
      subtitle: 'Live dual-pane Markdown editor with GitHub preview',
      category: 'Tools',
      icon: NotePencil,
      action: () => { onNavigateTab('markdown'); onClose(); },
      keywords: ['markdown', 'md', 'preview', 'readme', 'documentation']
    },
    {
      id: 'tab-html-css',
      title: 'HTML & CSS Live Preview',
      subtitle: 'Live responsive HTML + CSS sandbox with Desktop/Tablet/Mobile viewports',
      category: 'Tools',
      icon: Browser,
      action: () => { onNavigateTab('html-css'); onClose(); },
      keywords: ['html', 'css', 'preview', 'live', 'codepen', 'sandbox', 'responsive', 'browser']
    },
    {
      id: 'tab-diagrams',
      title: 'Mermaid Diagrams',
      subtitle: 'Live flowcharts, sequence, ER schemas & SVG export',
      category: 'Tools',
      icon: FlowArrow,
      action: () => { onNavigateTab('diagrams'); onClose(); },
      keywords: ['mermaid', 'diagram', 'flowchart', 'sequence', 'er', 'architecture']
    },
    {
      id: 'tab-toolbox',
      title: 'Dev Toolbox',
      subtitle: 'Multi-purpose offline developer utility collection',
      category: 'Tools',
      icon: Wrench,
      action: () => { onNavigateTab('toolbox'); onClose(); },
      keywords: ['toolbox', 'utilities', 'tools', 'dev']
    },
    {
      id: 'tab-destress',
      title: 'Destress Zone',
      subtitle: 'Relaxation mini-games and team coffee lounge',
      category: 'Tools',
      icon: Smiley,
      action: () => { onNavigateTab('destress'); onClose(); },
      keywords: ['games', 'destress', 'fun', 'break', 'coffee', 'balloon']
    },
    {
      id: 'tab-feedback',
      title: 'Request Feature / Suggestion',
      subtitle: 'Send feedback and new ideas directly to info@vaptechsol.com',
      category: 'Tools',
      icon: Lightbulb,
      action: () => { onNavigateTab('feature-request'); onClose(); },
      keywords: ['request', 'feature', 'suggest', 'suggestion', 'feedback', 'mail', 'email', 'vaptechsol']
    },

    // Design Studio
    {
      id: 'design-colors',
      title: 'Colors & WCAG Contrast',
      subtitle: '10-step Tailwind shade scale & AA/AAA contrast checker',
      category: 'Design Studio',
      icon: Palette,
      action: () => { onNavigateTab('design'); onNavigateDesign?.('colors'); onClose(); },
      keywords: ['color', 'palette', 'tailwind', 'contrast', 'wcag', 'shades']
    },
    {
      id: 'design-shadows',
      title: 'Shadows & Glassmorphism Lab',
      subtitle: 'Multi-layer box shadow, backdrop blur & radius builder',
      category: 'Design Studio',
      icon: SquareHalf,
      action: () => { onNavigateTab('design'); onNavigateDesign?.('shadows'); onClose(); },
      keywords: ['shadow', 'glass', 'glassmorphism', 'blur', 'elevation', 'css']
    },
    {
      id: 'design-gradients',
      title: 'CSS Gradient Studio',
      subtitle: 'Linear, radial & conic gradients with CSS/Tailwind output',
      category: 'Design Studio',
      icon: Gradient,
      action: () => { onNavigateTab('design'); onNavigateDesign?.('gradients'); onClose(); },
      keywords: ['gradient', 'linear', 'radial', 'conic', 'mesh', 'background']
    },
    {
      id: 'design-svg',
      title: 'SVG Optimizer & JSX',
      subtitle: 'Preview, minify SVG & convert directly to React JSX',
      category: 'Design Studio',
      icon: FileSvg,
      action: () => { onNavigateTab('design'); onNavigateDesign?.('svg'); onClose(); },
      keywords: ['svg', 'optimize', 'minify', 'jsx', 'react', 'icon', 'vector']
    },
    {
      id: 'design-layout',
      title: 'Layout & Fluid Typography',
      subtitle: 'Flexbox/Grid playground & clamp() responsive font generator',
      category: 'Design Studio',
      icon: GridFour,
      action: () => { onNavigateTab('design'); onNavigateDesign?.('layout'); onClose(); },
      keywords: ['grid', 'flex', 'flexbox', 'layout', 'typography', 'clamp', 'rem']
    },

    // Dev Toolbox Sub-tools
    {
      id: 'tool-regex',
      title: 'Regex Lab',
      subtitle: 'Interactive regex pattern tester with capture groups',
      category: 'Dev Toolbox',
      icon: Asterisk,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('regex');
        onClose();
      },
      keywords: ['regex', 'regexp', 'regular expression', 'pattern', 'test', 'match']
    },
    {
      id: 'tool-text',
      title: 'Text & List Tools',
      subtitle: 'Sort lines, deduplicate, casing converters & line counters',
      category: 'Dev Toolbox',
      icon: ListNumbers,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('text-tools');
        onClose();
      },
      keywords: ['sort', 'dedupe', 'lines', 'case', 'trim', 'slug', 'casing', 'text']
    },
    {
      id: 'tool-gzip',
      title: 'Gzip Encrypt / Decrypt',
      subtitle: 'Compress & decompress Gzip/Deflate payloads (Base64 & Hex)',
      category: 'Dev Toolbox',
      icon: FileArchive,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('gzip');
        onClose();
      },
      keywords: ['gzip', 'gunzip', 'compress', 'decompress', 'encrypt', 'decrypt', 'deflate', 'archive', 'zip']
    },
    {
      id: 'tool-uuid',
      title: 'UUID & Token Generator',
      subtitle: 'Generate bulk UUID v4, sortable ULIDs, and 128-bit Hex tokens',
      category: 'Dev Toolbox',
      icon: Fingerprint,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('uuid');
        onClose();
      },
      keywords: ['uuid', 'guid', 'ulid', 'id', 'token', 'random', 'generate']
    },
    {
      id: 'tool-timestamp',
      title: 'Unix Timestamp Converter',
      subtitle: 'Convert epoch seconds/ms to ISO 8601, UTC, and local time',
      category: 'Dev Toolbox',
      icon: Clock,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('timestamp');
        onClose();
      },
      keywords: ['timestamp', 'epoch', 'unix', 'date', 'time', 'iso']
    },
    {
      id: 'tool-cron',
      title: 'Cron Expression Parser',
      subtitle: 'Explain 5-field cron schedules and preview next 5 runs',
      category: 'Dev Toolbox',
      icon: CalendarDots,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('cron');
        onClose();
      },
      keywords: ['cron', 'schedule', 'crontab', 'timer', 'interval']
    },
    {
      id: 'tool-json',
      title: 'JSON Studio',
      subtitle: 'Validate, format, and minify JSON payloads',
      category: 'Dev Toolbox',
      icon: BracketsCurly,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('json');
        onClose();
      },
      keywords: ['json', 'format', 'minify', 'validate']
    },
    {
      id: 'tool-base64',
      title: 'Base64 Encoder / Decoder',
      subtitle: 'Bidirectional UTF-8 safe Base64 converter',
      category: 'Dev Toolbox',
      icon: Binary,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('base64');
        onClose();
      },
      keywords: ['base64', 'encode', 'decode', 'binary']
    },
    {
      id: 'tool-url',
      title: 'URL Encoder / Decoder',
      subtitle: 'Safe URI component encoder & decoder',
      category: 'Dev Toolbox',
      icon: Link,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('url');
        onClose();
      },
      keywords: ['url', 'uri', 'encode', 'decode', 'params']
    },
    {
      id: 'tool-hash',
      title: 'Cryptographic Hashes',
      subtitle: 'Generate SHA-256, SHA-512 & SHA-1 hashes locally',
      category: 'Dev Toolbox',
      icon: Key,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('hash');
        onClose();
      },
      keywords: ['hash', 'sha256', 'sha512', 'sha1', 'crypto']
    },
    {
      id: 'tool-jwt',
      title: 'JWT Token Inspector',
      subtitle: 'Decode and inspect JWT headers, payload & expiration',
      category: 'Dev Toolbox',
      icon: ShieldCheck,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('jwt');
        onClose();
      },
      keywords: ['jwt', 'token', 'decode', 'auth', 'bearer']
    },
    {
      id: 'tool-case',
      title: 'Quick Case Converter',
      subtitle: 'CamelCase, kebab-case, snake_case & title case',
      category: 'Dev Toolbox',
      icon: TextAa,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('case');
        onClose();
      },
      keywords: ['case', 'camel', 'kebab', 'snake', 'pascal']
    },
    {
      id: 'tool-env',
      title: '.env & Config Compare',
      subtitle: 'Compare environment variables with Secret Shield masking',
      category: 'Dev Toolbox',
      icon: ListChecks,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('env');
        onClose();
      },
      keywords: ['env', 'dotenv', 'config', 'variables', 'secrets', 'diff']
    },
    {
      id: 'tool-curl',
      title: 'cURL Converter & HTTP Codes',
      subtitle: 'Convert cURL to Fetch, Axios & Python + status cheatsheet',
      category: 'Dev Toolbox',
      icon: TerminalWindow,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('curl');
        onClose();
      },
      keywords: ['curl', 'fetch', 'axios', 'http', 'api', 'requests']
    },
    {
      id: 'tool-schema',
      title: 'JSON → TS / Zod & Mock Data',
      subtitle: 'Infer TypeScript/Zod schemas & generate JSON/CSV mock rows',
      category: 'Dev Toolbox',
      icon: CodeBlock,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('schema');
        onClose();
      },
      keywords: ['typescript', 'zod', 'schema', 'mock', 'csv', 'json', 'types']
    },
    {
      id: 'tool-scratchpad',
      title: 'Offline Scratchpad',
      subtitle: 'Auto-saved local note repository',
      category: 'Dev Toolbox',
      icon: NotePencil,
      action: () => {
        onNavigateTab('toolbox');
        onNavigateToolbox?.('scratchpad');
        onClose();
      },
      keywords: ['notes', 'scratchpad', 'memo', 'save', 'buffer']
    },

    // Actions
    {
      id: 'action-whats-new',
      title: "What's New in Align Studio v2.0.0",
      subtitle: 'Interactive personalized release tour tailored to your role',
      category: 'Actions',
      icon: RocketLaunch,
      action: () => {
        onClose();
        onOpenWhatsNew?.();
      },
      keywords: ['whats new', 'release', 'changelog', 'updates', 'v2', 'tour', 'features']
    },
    {
      id: 'action-shield',
      title: 'Secret Shield Protection',
      subtitle: 'Auto-mask sensitive API keys, tokens & credentials on paste',
      category: 'Actions',
      icon: ShieldCheck,
      action: () => {
        onNavigateTab('diff');
        onClose();
      },
      keywords: ['shield', 'secret', 'token', 'key', 'mask', 'security', 'privacy', 'password']
    },
    {
      id: 'action-inspect',
      title: 'Inspect What Changed',
      subtitle: 'Open detailed hunk and token breakdown of current diff',
      category: 'Actions',
      icon: Sparkle,
      action: () => {
        onNavigateTab('diff');
        onClose();
      },
      keywords: ['inspect', 'what changed', 'breakdown', 'tokens', 'hunk', 'details']
    },
    {
      id: 'action-theme',
      title: currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      subtitle: currentTheme === 'dark' ? 'Industrial White interface' : 'Carbon Slate interface',
      category: 'Actions',
      icon: currentTheme === 'dark' ? Sun : Moon,
      action: () => { onToggleTheme(); onClose(); },
      keywords: ['theme', 'dark', 'light', 'mode', 'color']
    }
  ];

  const filteredItems = items.filter(item => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const titleMatch = item.title.toLowerCase().includes(q);
    const subMatch = item.subtitle?.toLowerCase().includes(q);
    const kwMatch = item.keywords?.some(k => k.toLowerCase().includes(q));
    const catMatch = item.category.toLowerCase().includes(q);
    return titleMatch || subMatch || kwMatch || catMatch;
  });

  const handleKeyDownList = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (filteredItems.length || 1));
      scrollSelectedIntoView((selectedIndex + 1) % (filteredItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % (filteredItems.length || 1));
      scrollSelectedIntoView((selectedIndex - 1 + filteredItems.length) % (filteredItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    }
  };

  const scrollSelectedIntoView = (index: number) => {
    const list = listRef.current;
    if (!list) return;
    const element = list.children[index] as HTMLElement;
    if (element) {
      element.scrollIntoView({ block: 'nearest' });
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-xl bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[72vh] animate-slide-up"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyDownList}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-white/[0.08]">
          <MagnifyingGlass size={16} weight="duotone" className="text-[#ff6b00] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search tools, utilities, or commands..."
            className="flex-1 bg-transparent border-none outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 text-sm"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 rounded text-zinc-500 dark:text-zinc-400">
              ESC
            </kbd>
            <button
              onClick={onClose}
              className="sm:hidden p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded"
              title="Close (ESC)"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Command list */}
        <div 
          ref={listRef}
          className="flex-1 overflow-y-auto p-1.5 space-y-0.5"
        >
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-zinc-400 text-xs">
              No matching commands or tools found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ${
                    isSelected 
                      ? 'bg-[#ff6b00]/12 text-zinc-900 dark:text-white' 
                      : 'hover:bg-zinc-100/70 dark:hover:bg-white/[0.04] text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                      isSelected 
                        ? 'bg-[#ff6b00] border-transparent text-white' 
                        : 'bg-zinc-100 dark:bg-white/[0.05] border-zinc-200 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400'
                    }`}>
                      <Icon size={16} weight={isSelected ? 'duotone' : 'regular'} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className={`text-xs truncate ${isSelected ? 'font-semibold' : 'font-medium'}`}>
                        {item.title}
                      </span>
                      {item.subtitle && (
                        <span className="text-[11px] truncate text-zinc-400 dark:text-zinc-500">
                          {item.subtitle}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-md border ${
                      isSelected 
                        ? 'border-[#ff6b00]/30 bg-[#ff6b00]/10 text-[#ff6b00] font-medium' 
                        : 'border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.03] text-zinc-400'
                    }`}>
                      {item.category}
                    </span>
                    {isSelected && (
                      <kbd className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 bg-zinc-100 dark:bg-white/10 text-zinc-500 dark:text-zinc-300 rounded">
                        ↵
                      </kbd>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-zinc-50/80 dark:bg-white/[0.02] border-t border-zinc-200 dark:border-white/[0.07] flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1 font-mono bg-zinc-200/70 dark:bg-white/10 rounded">↑↓</kbd> navigate</span>
            <span><kbd className="px-1 font-mono bg-zinc-200/70 dark:bg-white/10 rounded">↵</kbd> select</span>
          </div>
          <span className="text-[#ff6b00] font-medium">Align Studio</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
