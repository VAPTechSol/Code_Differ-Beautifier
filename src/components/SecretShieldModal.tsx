import { ShieldWarning, Check, ArrowCounterClockwise, X, EyeSlash, Lock } from '@phosphor-icons/react';
import { AnimatedShield } from './AnimatedIcons';
import type { DetectedSecret } from '../utils/secretDetector';

interface SecretShieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  secrets: DetectedSecret[];
  onUnmask?: () => void;
  autoMaskEnabled: boolean;
  onToggleAutoMask: (enabled: boolean) => void;
}

export default function SecretShieldModal({
  isOpen,
  onClose,
  secrets,
  onUnmask,
  autoMaskEnabled,
  onToggleAutoMask
}: SecretShieldModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.1] shadow-2xl w-full max-w-lg rounded-2xl overflow-hidden animate-slide-up flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-white/[0.02] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#ff6b00]/10 border border-[#ff6b00]/20 rounded-xl text-[#ff6b00] flex items-center justify-center shrink-0">
              <ShieldWarning size={18} weight="duotone" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-zinc-900 dark:text-white">
                  Secret Shield
                </h3>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#ff6b00]/10 text-[#ff6b00] border border-[#ff6b00]/20">
                  {secrets.length} Protected
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                Automatically masks sensitive keys upon paste
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-lg transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col gap-4 overflow-y-auto max-h-[60vh]">
          <div className="p-3 bg-zinc-50 dark:bg-white/[0.03] rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed flex items-start gap-2.5">
            <Lock size={14} weight="duotone" className="text-[#ff6b00] shrink-0 mt-0.5" />
            <span>
              Tokens, API keys, and credentials detected in pasted text are masked with asterisks to prevent accidental exposure during screen shares or PR reviews.
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
              Masked Items ({secrets.length})
            </span>

            {secrets.length === 0 ? (
              <div className="p-4 text-center text-xs text-zinc-400 bg-zinc-50/50 dark:bg-white/[0.02] rounded-xl border border-dashed border-zinc-200 dark:border-white/[0.08]">
                No active masked secrets in this buffer.
              </div>
            ) : (
              secrets.map((sec, idx) => (
                <div 
                  key={idx}
                  className="p-3 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] flex flex-col gap-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#ff6b00] text-xs flex items-center gap-1.5">
                      <EyeSlash size={12} />
                      {sec.name}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">Masked</span>
                  </div>
                  <code className="font-mono text-zinc-700 dark:text-zinc-300 text-[11px] bg-white dark:bg-[#09090b] p-1.5 px-2 rounded-lg border border-zinc-200 dark:border-white/[0.08] select-all truncate">
                    {sec.masked}
                  </code>
                </div>
              ))
            )}
          </div>

          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AnimatedShield protectedCount={1} size={15} />
              <div className="flex flex-col">
                <span className="text-xs font-medium text-zinc-900 dark:text-white">Auto-Mask on Paste</span>
                <span className="text-[11px] text-zinc-400">Detect and mask API keys automatically</span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={autoMaskEnabled} 
                onChange={(e) => onToggleAutoMask(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-zinc-300 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-zinc-600 peer-checked:bg-[#ff6b00]" />
            </label>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-white/[0.02] flex items-center justify-between gap-3 shrink-0">
          {onUnmask && secrets.length > 0 ? (
            <button
              onClick={() => {
                onUnmask();
                onClose();
              }}
              className="btn-secondary h-8 px-3 text-xs text-rose-500 hover:text-rose-600"
              title="Reveal and restore original raw credentials"
            >
              <ArrowCounterClockwise size={13} />
              <span>Unmask Original</span>
            </button>
          ) : <div />}

          <button
            onClick={onClose}
            className="btn-primary h-8 px-4 text-xs"
          >
            <Check size={13} />
            <span>Keep Masked</span>
          </button>
        </div>
      </div>
    </div>
  );
}
