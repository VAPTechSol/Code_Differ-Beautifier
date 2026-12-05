import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Icon, IconWeight } from '@phosphor-icons/react';
import {
  Check,
  Copy,
  Sun,
  Moon,
  Sparkle,
  ShieldCheck,
  ShieldWarning,
  Trash,
  DownloadSimple,
  ArrowsLeftRight,
  MagnifyingGlass
} from '@phosphor-icons/react';

type HoverEffect = 'lift' | 'spin' | 'tilt' | 'bounce' | 'swap' | 'none';

interface AnimatedIconProps {
  icon: Icon;
  size?: number;
  weight?: IconWeight;
  className?: string;
  effect?: HoverEffect;
  active?: boolean;
}

const springTransition = {
  type: 'spring' as const,
  stiffness: 450,
  damping: 22
};

const HOVER_VARIANTS: Record<HoverEffect, { scale?: number; scaleX?: number; y?: number; rotate?: number; x?: number }> = {
  lift: { scale: 1.1, y: -1.5 },
  spin: { rotate: 24, scale: 1.08 },
  tilt: { rotate: -12, scale: 1.08 },
  bounce: { y: 2, scale: 1.05 },
  swap: { scaleX: -1, scale: 1.06 },
  none: {}
};

export const AnimatedIcon: React.FC<AnimatedIconProps> = ({
  icon: IconComponent,
  size = 15,
  weight = 'regular',
  className = '',
  effect = 'lift',
  active = false
}) => {
  return (
    <motion.span
      className="inline-flex items-center justify-center shrink-0"
      whileHover={HOVER_VARIANTS[effect]}
      whileTap={{ scale: 0.92 }}
      animate={active ? { scale: 1.05 } : { scale: 1 }}
      transition={springTransition}
    >
      <IconComponent size={size} weight={active ? 'duotone' : weight} className={className} />
    </motion.span>
  );
};

export const AnimatedCopyCheck: React.FC<{
  copied: boolean;
  size?: number;
  className?: string;
}> = ({ copied, size = 12, className = '' }) => {
  return (
    <span className="inline-flex items-center justify-center w-3.5 h-3.5 shrink-0">
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={springTransition}
            className="inline-flex items-center justify-center"
          >
            <Check size={size} weight="bold" className={`text-emerald-500 ${className}`} />
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            whileHover={{ scale: 1.12, y: -1 }}
            transition={springTransition}
            className="inline-flex items-center justify-center"
          >
            <Copy size={size} weight="regular" className={className} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

export const AnimatedThemeIcon: React.FC<{
  theme: 'light' | 'dark';
  size?: number;
}> = ({ theme, size = 16 }) => {
  return (
    <span className="inline-flex items-center justify-center shrink-0">
      <AnimatePresence mode="wait" initial={false}>
        {theme === 'dark' ? (
          <motion.span
            key="sun"
            initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 60, scale: 0.6, opacity: 0 }}
            whileHover={{ rotate: 30, scale: 1.12 }}
            transition={springTransition}
            className="inline-flex items-center justify-center"
          >
            <Sun size={size} weight="duotone" className="text-amber-400" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 45, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -45, scale: 0.6, opacity: 0 }}
            whileHover={{ rotate: -18, scale: 1.12 }}
            transition={springTransition}
            className="inline-flex items-center justify-center"
          >
            <Moon size={size} weight="duotone" className="text-slate-700" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

export const AnimatedSparkle: React.FC<{
  size?: number;
  weight?: IconWeight;
  className?: string;
}> = ({ size = 14, weight = 'duotone', className = '' }) => (
  <motion.span
    className="inline-flex items-center justify-center shrink-0"
    whileHover={{ rotate: [0, -14, 14, 0], scale: 1.15 }}
    transition={{ duration: 0.45, ease: 'easeInOut' }}
  >
    <Sparkle size={size} weight={weight} className={className} />
  </motion.span>
);

export const AnimatedShield: React.FC<{
  protectedCount?: number;
  size?: number;
  className?: string;
}> = ({ protectedCount = 0, size = 14, className = '' }) => (
  <motion.span
    className="inline-flex items-center justify-center shrink-0"
    whileHover={{ rotate: [0, -8, 8, 0], scale: 1.12 }}
    transition={{ duration: 0.35 }}
  >
    {protectedCount > 0 ? (
      <ShieldWarning size={size} weight="duotone" className={`text-[#ff6b00] ${className}`} />
    ) : (
      <ShieldCheck size={size} weight="duotone" className={className} />
    )}
  </motion.span>
);

export const AnimatedTrash: React.FC<{ size?: number; className?: string }> = ({
  size = 14,
  className = ''
}) => (
  <motion.span
    className="inline-flex items-center justify-center shrink-0"
    whileHover={{ rotate: [0, -12, 10, 0], scale: 1.1 }}
    transition={{ duration: 0.3 }}
  >
    <Trash size={size} weight="regular" className={className} />
  </motion.span>
);

export const AnimatedDownload: React.FC<{ size?: number; className?: string }> = ({
  size = 14,
  className = ''
}) => (
  <motion.span
    className="inline-flex items-center justify-center shrink-0"
    whileHover={{ y: [0, 2.5, 0] }}
    transition={{ duration: 0.35 }}
  >
    <DownloadSimple size={size} weight="regular" className={className} />
  </motion.span>
);

export const AnimatedSwap: React.FC<{ size?: number; className?: string }> = ({
  size = 14,
  className = ''
}) => (
  <motion.span
    className="inline-flex items-center justify-center shrink-0"
    whileHover={{ scaleX: -1 }}
    transition={springTransition}
  >
    <ArrowsLeftRight size={size} weight="regular" className={className} />
  </motion.span>
);

export const AnimatedSearch: React.FC<{ size?: number; className?: string }> = ({
  size = 14,
  className = ''
}) => (
  <motion.span
    className="inline-flex items-center justify-center shrink-0"
    whileHover={{ rotate: -15, scale: 1.12 }}
    transition={springTransition}
  >
    <MagnifyingGlass size={size} weight="regular" className={className} />
  </motion.span>
);
