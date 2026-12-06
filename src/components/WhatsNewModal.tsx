import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Icon } from '@phosphor-icons/react';
import {
  RocketLaunch,
  Sparkle,
  Code,
  Palette,
  CheckCircle,
  Images,
  Browser,
  FlowArrow,
  ListChecks,
  TerminalWindow,
  CodeBlock,
  GitDiff,
  ArrowRight,
  X,
  Heart,
  ShieldCheck
} from '@phosphor-icons/react';
import { VERSION } from '../version';

export type CraftRole = 'all' | 'developer' | 'designer' | 'qa';

export interface LaunchTarget {
  tab: 'diff' | 'image-diff' | 'sql-compare' | 'beautifier' | 'markdown' | 'html-css' | 'diagrams' | 'design' | 'toolbox';
  designTool?: 'colors' | 'shadows' | 'gradients' | 'svg' | 'layout';
  toolboxTool?: 'env' | 'curl' | 'schema' | 'uuid' | 'timestamp' | 'cron';
}

interface FeatureHighlight {
  id: string;
  title: string;
  badge: string;
  description: string;
  icon: Icon;
  roles: Exclude<CraftRole, 'all'>[];
  accentBg: string;
  target: LaunchTarget;
}

const HIGHLIGHTS: FeatureHighlight[] = [
  {
    id: 'design-studio',
    title: 'Design Studio (5 Visual Labs)',
    badge: 'NEW WORKSPACE',
    description: '11-step Tailwind shades, WCAG AA/AAA contrast checker, Shadows & Glassmorphism, Gradients, SVG → React JSX & Flex/Grid + clamp().',
    icon: Palette,
    roles: ['designer', 'developer', 'qa'],
    accentBg: 'bg-orange-500/10 text-[#ff6b00] border-orange-500/20',
    target: { tab: 'design', designTool: 'colors' }
  },
  {
    id: 'image-diff',
    title: 'Visual Screenshot & Pixel Diff',
    badge: 'VISUAL QA',
    description: 'Drop Figma exports vs. live screenshots to compare via Split Slider, Side-by-Side, Onion Skin & Pixel Highlight (% match).',
    icon: Images,
    roles: ['qa', 'designer'],
    accentBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    target: { tab: 'image-diff' }
  },
  {
    id: 'html-css-preview',
    title: 'HTML & CSS Live Sandbox',
    badge: 'RESPONSIVE',
    description: 'Side-by-side HTML & CSS editors with instant Desktop, Tablet (768px) & Mobile (375px) viewport previews + .html export.',
    icon: Browser,
    roles: ['designer', 'developer', 'qa'],
    accentBg: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
    target: { tab: 'html-css' }
  },
  {
    id: 'env-compare',
    title: '.env & Config Compare + Shield',
    badge: 'DEVOPS / QA',
    description: 'Spot missing, added, and changed staging vs. prod environment keys with Secret Shield token masking ON by default.',
    icon: ListChecks,
    roles: ['developer', 'qa'],
    accentBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    target: { tab: 'toolbox', toolboxTool: 'env' }
  },
  {
    id: 'curl-schema',
    title: 'cURL Converter & TS/Zod + Mock Data',
    badge: 'API WORKFLOW',
    description: 'Turn Chrome cURL commands into Fetch, Axios or Python code, infer TS/Zod schemas, and generate mock JSON/CSV datasets.',
    icon: TerminalWindow,
    roles: ['developer', 'qa'],
    accentBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    target: { tab: 'toolbox', toolboxTool: 'curl' }
  },
  {
    id: 'diagrams',
    title: 'Mermaid Diagram Studio',
    badge: 'ARCHITECTURE',
    description: 'Write Flowcharts, Sequence, ER & State diagrams with automatic Light/Dark SVG rendering and 1-click export.',
    icon: FlowArrow,
    roles: ['developer', 'designer'],
    accentBg: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
    target: { tab: 'diagrams' }
  },
  {
    id: 'code-diff-upgrades',
    title: 'Drag & Drop + JSON Key-Sort + Hunk Merge',
    badge: 'PRO DIFF',
    description: 'Drop files straight onto editors, normalize JSON key order semantically before diffing, and merge hunks left or right.',
    icon: GitDiff,
    roles: ['developer', 'qa'],
    accentBg: 'bg-zinc-900/10 dark:bg-white/10 text-zinc-800 dark:text-zinc-100 border-zinc-300 dark:border-white/15',
    target: { tab: 'diff' }
  },
  {
    id: 'mock-generator',
    title: '16 Sidebar Dev Utilities + Smart Detect',
    badge: 'OFFLINE READY',
    description: 'UUID/ULIDs, Timestamps, Cron Parser, JWT Inspector, JSON/TS/Zod & Mock Data—all visible in the sidebar + Ctrl+K.',
    icon: CodeBlock,
    roles: ['developer', 'qa'],
    accentBg: 'bg-[#ff6b00]/10 text-[#ff6b00] border-[#ff6b00]/20',
    target: { tab: 'toolbox', toolboxTool: 'schema' }
  }
];

const ROLE_META: { id: CraftRole; label: string; icon: Icon; greeting: string }[] = [
  {
    id: 'all',
    label: 'Everything',
    icon: Sparkle,
    greeting: 'Tailored around how you build—zero accounts, zero noise, 100% yours.'
  },
  {
    id: 'developer',
    label: 'Developer',
    icon: Code,
    greeting: 'Crafted for Developers: diff configs safely, convert cURLs, infer TS/Zod & ship clean code.'
  },
  {
    id: 'designer',
    label: 'Designer',
    icon: Palette,
    greeting: 'Crafted for Designers: check WCAG contrast, tune glass shadows, gradients, SVGs & live UI layouts.'
  },
  {
    id: 'qa',
    label: 'QA Engineer',
    icon: CheckCircle,
    greeting: 'Crafted for QA Engineers: catch pixel shifts visually, compare .env files & seed mock JSON/CSV data.'
  }
];

interface WhatsNewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchFeature: (target: LaunchTarget) => void;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({
  isOpen,
  onClose,
  onLaunchFeature
}) => {
  const [selectedRole, setSelectedRole] = useState<CraftRole>(() => {
    const saved = localStorage.getItem('align-studio-user-role');
    return saved === 'developer' || saved === 'designer' || saved === 'qa' ? saved : 'all';
  });

  useEffect(() => {
    localStorage.setItem('align-studio-user-role', selectedRole);
  }, [selectedRole]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const roleInfo = ROLE_META.find((r) => r.id === selectedRole) || ROLE_META[0];
  const visibleFeatures =
    selectedRole === 'all'
      ? HIGHLIGHTS
      : HIGHLIGHTS.filter((h) => h.roles.includes(selectedRole));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="whatsnew-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-sm select-none"
          onClick={onClose}
        >
          <motion.div
            key="whatsnew-dialog"
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Personalized Gradient Header */}
            <div className="relative px-5 sm:px-6 pt-5 pb-4 border-b border-zinc-200 dark:border-white/[0.08] bg-gradient-to-br from-[#fff7ed] via-white to-white dark:from-[#ff6b00]/12 dark:via-[#111216] dark:to-[#111216] shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <motion.div
                    initial={{ rotate: -14, scale: 0.85 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.08 }}
                    className="w-11 h-11 rounded-2xl bg-[#ff6b00] text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#ff6b00]/25"
                  >
                    <RocketLaunch size={22} weight="duotone" />
                  </motion.div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#ff6b00]/12 text-[#ff6b00] border border-[#ff6b00]/25">
                        What&rsquo;s New • v{VERSION}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck size={12} weight="duotone" />
                        <span>100% Client-Side</span>
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-white mt-1.5">
                      Welcome Developer &mdash; Crafted for your workflow
                    </h2>

                    <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
                      {roleInfo.greeting}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.08] rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Close (Esc)"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>

              {/* Role Filter Pill Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex flex-wrap items-center gap-1 bg-zinc-100/90 dark:bg-white/[0.05] p-1 rounded-xl border border-zinc-200/80 dark:border-white/[0.08]">
                  {ROLE_META.map((r) => {
                    const Icon = r.icon;
                    const isActive = selectedRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedRole(r.id)}
                        className={`relative px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isActive
                            ? 'text-white'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="whatsnew-role-pill"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            className="absolute inset-0 bg-zinc-900 dark:bg-[#ff6b00] rounded-lg shadow-2xs"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          <Icon size={13} weight={isActive ? 'duotone' : 'regular'} />
                          <span>{r.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Staggered Animated Feature Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-zinc-50/50 dark:bg-[#0c0d10]/60">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleFeatures.map((feat, idx) => {
                  const Icon = feat.icon;
                  return (
                    <motion.button
                      key={`${selectedRole}-${feat.id}`}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 360,
                        damping: 26,
                        delay: idx * 0.04
                      }}
                      whileHover={{ y: -2 }}
                      onClick={() => {
                        onLaunchFeature(feat.target);
                        onClose();
                      }}
                      className="group text-left p-4 rounded-xl bg-white dark:bg-[#14151a] border border-zinc-200/90 dark:border-white/[0.08] hover:border-[#ff6b00]/50 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${feat.accentBg}`}>
                            <Icon size={16} weight="duotone" />
                          </div>
                          <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-white/[0.06] text-zinc-500 dark:text-zinc-400">
                            {feat.badge}
                          </span>
                        </div>

                        <h3 className="text-[13.5px] font-semibold text-zinc-900 dark:text-white group-hover:text-[#ff6b00] transition-colors">
                          {feat.title}
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          {feat.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-white/[0.06] text-[11px] font-semibold text-[#ff6b00]">
                        <span>Try it right now</span>
                        <ArrowRight size={13} weight="bold" className="transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#111216] flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <span>Crafted with</span>
                <Heart size={12} weight="fill" className="text-[#ff6b00]" />
                <span>by <strong className="text-zinc-800 dark:text-zinc-200">VAPTechSol</strong> • Press <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-white/[0.06] font-mono text-[10px]">Ctrl+K</kbd> anytime</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="btn-primary h-8 px-4 text-xs"
              >
                <Sparkle size={13} weight="duotone" />
                <span>Start Exploring v{VERSION}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
