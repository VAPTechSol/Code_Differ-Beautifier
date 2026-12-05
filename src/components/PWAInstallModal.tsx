import React from 'react';
import { X, Export, PlusSquare, DeviceMobile, CheckCircle } from '@phosphor-icons/react';
import { AnimatedDownload } from './AnimatedIcons';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstall: () => Promise<boolean>;
  canPromptDirectly: boolean;
  isIOS: boolean;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  onInstall,
  canPromptDirectly,
  isIOS
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="w-full max-w-md p-6 bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.1] shadow-2xl rounded-2xl relative flex flex-col gap-4 text-zinc-900 dark:text-zinc-100 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
          title="Close modal"
        >
          <X size={16} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 dark:border-white/15 flex items-center justify-center shrink-0">
            <img src="/pwa-192x192.png" alt="Align Studio" className="w-8 h-8 rounded-lg object-contain" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-base tracking-tight">Install Align Studio</h3>
              <span className="text-[10px] font-mono font-semibold text-[#ff6b00] px-1.5 py-0.5 rounded-full bg-[#ff6b00]/10 border border-[#ff6b00]/20">
                PWA
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Precision Code Diff &amp; Beautifier on your device
            </p>
          </div>
        </div>

        {/* Features Checklist */}
        <div className="space-y-2 py-3 border-y border-zinc-200 dark:border-white/[0.08] text-xs">
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <CheckCircle size={14} weight="duotone" className="text-emerald-500 shrink-0" />
            <span>100% Offline Support — works without internet</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <CheckCircle size={14} weight="duotone" className="text-emerald-500 shrink-0" />
            <span>Fast native app launch &amp; home screen shortcut</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
            <CheckCircle size={14} weight="duotone" className="text-emerald-500 shrink-0" />
            <span>Zero cloud sync — code never leaves your device</span>
          </div>
        </div>

        {/* Instructions for iOS Safari */}
        {isIOS && !canPromptDirectly ? (
          <div className="space-y-3 bg-zinc-50 dark:bg-white/[0.03] p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-xs">
            <div className="font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
              <DeviceMobile size={14} weight="duotone" className="text-[#ff6b00]" />
              <span>iOS Safari Installation</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-zinc-600 dark:text-zinc-300">
              <li className="flex items-start gap-2">
                <span className="font-semibold text-[#ff6b00]">1.</span>
                <span>Tap the <strong className="inline-flex items-center gap-1 text-zinc-900 dark:text-white"><Export size={12} /> Share</strong> button in Safari toolbar.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold text-[#ff6b00]">2.</span>
                <span>Scroll down and select <strong className="inline-flex items-center gap-1 text-zinc-900 dark:text-white"><PlusSquare size={12} /> Add to Home Screen</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-semibold text-[#ff6b00]">3.</span>
                <span>Tap <strong className="text-zinc-900 dark:text-white">Add</strong> in top right.</span>
              </li>
            </ol>
            <button
              onClick={onClose}
              className="w-full btn-primary h-9 text-xs mt-1"
            >
              Got it
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 pt-1">
            <button
              onClick={async () => {
                const installed = await onInstall();
                if (installed) onClose();
              }}
              className="flex-1 btn-primary h-9 px-4 text-xs"
            >
              <AnimatedDownload size={14} />
              <span>Install App</span>
            </button>
            <button
              onClick={onClose}
              className="btn-secondary h-9 px-4 text-xs"
            >
              Later
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
