import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import {
  Columns,
  Rows,
  UploadSimple,
  FileText,
  ShareNetwork,
  EyeSlash,
  TextAlignLeft,
  CaretLeft,
  CaretRight,
  CaretDown,
  FolderOpen,
  TextAa,
  FileCode,
  SlidersHorizontal,
  SortAscending,
  ArrowLineLeft,
  ArrowLineRight,
  Check,
  ArrowsLeftRight,
  Copy
} from '@phosphor-icons/react';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedShield,
  AnimatedSparkle,
  AnimatedSwap,
  AnimatedTrash
} from './AnimatedIcons';
import { useTheme } from '../context/ThemeContext';
import EditorSkeleton from './EditorSkeleton';
import ChangeInspector from './ChangeInspector';
import SecretShieldModal from './SecretShieldModal';
import ToastContainer, { type ToastMessage } from './Toast';
import MobileCodeEditor from './MobileCodeEditor';
import MobileDiffViewer from './MobileDiffViewer';
import { 
  computeDetailedDiff, 
  downloadPatchFile, 
  downloadHtmlReport,
  encodeDiffShare, 
  decodeDiffShare,
  applyHunkMerge,
  sortAndFormatJson,
  type DiffHunk
} from '../utils/diffUtils';
import { 
  detectAndMaskSecrets, 
  unmaskSecrets, 
  type DetectedSecret 
} from '../utils/secretDetector';

const LANGUAGES = [
  // Popular first
  { value: 'plaintext', label: 'Plain Text' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'sql', label: 'SQL' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'php', label: 'PHP' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  
  // Others
  { value: 'ada', label: 'Ada' },
  { value: 'apex', label: 'Apex' },
  { value: 'clojure', label: 'Clojure' },
  { value: 'coffeescript', label: 'CoffeeScript' },
  { value: 'dart', label: 'Dart' },
  { value: 'elixir', label: 'Elixir' },
  { value: 'haskell', label: 'Haskell' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'lua', label: 'Lua' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'scala', label: 'Scala' },
  { value: 'shell', label: 'Shell / Bash' },
  { value: 'swift', label: 'Swift' },
  { value: 'xml', label: 'XML' },
  { value: 'yaml', label: 'YAML' }
];

const DIFF_PRESETS = [
  {
    id: 'js-es6',
    title: 'JavaScript: ES5 to Modern ES6+',
    lang: 'javascript',
    original: `// Legacy User Management Module
function processUser(user, options) {
  var discount = 0;
  if (options && options.isVip) {
    discount = 0.2;
  }
  var finalPrice = user.price - (user.price * discount);
  return {
    id: user.id,
    name: user.firstName + ' ' + user.lastName,
    total: finalPrice
  };
}`,
    modified: `// Modern User Management Module
export const processUser = (user, options = {}) => {
  const discount = options.isVip ? 0.2 : 0;
  const finalPrice = user.price * (1 - discount);
  
  return {
    id: user.id,
    fullName: \`\${user.firstName} \${user.lastName}\`.trim(),
    total: Number(finalPrice.toFixed(2)),
    processedAt: new Date().toISOString()
  };
};`
  },
  {
    id: 'ts-safe',
    title: 'TypeScript: Interface & Safety',
    lang: 'typescript',
    original: `function fetchConfig(env: string) {
  let endpoint = "http://localhost:3000";
  if (env === "prod") {
    endpoint = "https://api.myapp.com";
  }
  return { endpoint, timeout: 5000 };
}`,
    modified: `interface AppConfig {
  endpoint: string;
  timeout: number;
  retries?: number;
  debug: boolean;
}

export function fetchConfig(env: 'dev' | 'staging' | 'prod'): AppConfig {
  const endpoints: Record<string, string> = {
    dev: "http://localhost:3000",
    staging: "https://staging-api.myapp.com",
    prod: "https://api.myapp.com"
  };

  return {
    endpoint: endpoints[env] ?? endpoints.dev,
    timeout: env === 'prod' ? 10000 : 5000,
    retries: env === 'prod' ? 3 : 1,
    debug: env !== 'prod'
  };
}`
  },
  {
    id: 'json-config',
    title: 'JSON: App Config & Feature Flags',
    lang: 'json',
    original: `{
  "app": "CodeBeautifier",
  "version": "1.0.0",
  "features": {
    "darkMode": true,
    "experimentalDiff": false
  },
  "maxFileSizeMB": 5
}`,
    modified: `{
  "app": "AlignStudio",
  "version": "1.2.0",
  "features": {
    "darkMode": true,
    "experimentalDiff": true,
    "changeInspector": true,
    "smoothAnimations": true
  },
  "maxFileSizeMB": 25,
  "telemetry": false
}`
  },
  {
    id: 'sql-query',
    title: 'SQL: Query Optimization & Aggregations',
    lang: 'sql',
    original: `SELECT users.id, users.name, orders.amount
FROM users, orders
WHERE users.id = orders.user_id
AND orders.status = 'completed';`,
    modified: `SELECT 
  u.id AS user_id, 
  u.name, 
  COUNT(o.id) AS total_orders,
  SUM(o.amount) AS total_revenue
FROM users u
INNER JOIN orders o ON u.id = o.user_id
WHERE o.status = 'completed'
  AND o.created_at >= '2026-01-01'
GROUP BY u.id, u.name
ORDER BY total_revenue DESC;`
  }
];

export default function CodeDiff() {
  const { theme } = useTheme();
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [mobileTab, setMobileTab] = useState<'original' | 'modified' | 'diff'>('diff');

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('align-diff-language') || 'javascript';
  });
  const [splitView, setSplitView] = useState(() => {
    const saved = localStorage.getItem('align-diff-split');
    if (saved !== null) return saved !== 'false';
    return typeof window !== 'undefined' && window.innerWidth >= 768;
  });
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [wordWrap, setWordWrap] = useState(true);

  const [originalCode, setOriginalCode] = useState('// Paste original code here\nfunction calculateTotal(price, tax) {\n  var result = price + tax;\n  return result;\n}');
  const [modifiedCode, setModifiedCode] = useState('// Paste modified code here\nconst calculateTotal = (price, tax) => {\n  if (!price) return 0;\n  return price + tax;\n};');
  const [copiedOriginal, setCopiedOriginal] = useState(false);
  const [copiedModified, setCopiedModified] = useState(false);

  // Inspector & Navigation state
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [activeHunkIndex, setActiveHunkIndex] = useState(0);
  const [activeHunkId, setActiveHunkId] = useState<string | null>(null);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((title: string, message?: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, title, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Sensitive Information Shield State
  const [autoMaskSecrets, setAutoMaskSecrets] = useState(() => {
    return localStorage.getItem('align-diff-automask') !== 'false';
  });
  const [protectedSecrets, setProtectedSecrets] = useState<DetectedSecret[]>([]);
  const [isShieldModalOpen, setIsShieldModalOpen] = useState(false);
  const [lastMaskedOp, setLastMaskedOp] = useState<{
    target: 'original' | 'modified';
    secrets: DetectedSecret[];
  } | null>(null);
  const [openMenu, setOpenMenu] = useState<'options' | 'export' | null>(null);
  const [dragTarget, setDragTarget] = useState<'original' | 'modified' | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleAutoMask = (enabled: boolean) => {
    setAutoMaskSecrets(enabled);
    localStorage.setItem('align-diff-automask', String(enabled));
    addToast(
      enabled ? '🛡️ Secret Shield Activated' : '⚠️ Secret Shield Disabled',
      enabled ? 'Will automatically mask pasted tokens and API keys' : 'Pasted tokens will remain unmasked',
      enabled ? 'success' : 'warning'
    );
  };

  const handleUnmask = useCallback(() => {
    if (!lastMaskedOp || !diffEditorRef.current) return;
    const targetEditor = lastMaskedOp.target === 'original'
      ? diffEditorRef.current.getOriginalEditor()
      : diffEditorRef.current.getModifiedEditor();

    if (targetEditor) {
      const fullValue = targetEditor.getValue();
      const unmasked = unmaskSecrets(fullValue, lastMaskedOp.secrets);
      targetEditor.setValue(unmasked);
      if (lastMaskedOp.target === 'original') setOriginalCode(unmasked);
      else setModifiedCode(unmasked);
    }
    setProtectedSecrets([]);
    setLastMaskedOp(null);
    addToast('Secrets Unmasked', 'Reverted back to raw original values', 'info');
  }, [lastMaskedOp, addToast]);

  // Sync settings back to localStorage
  useEffect(() => {
    localStorage.setItem('align-diff-language', language);
    localStorage.setItem('align-diff-split', String(splitView));
  }, [language, splitView]);

  // Decode shared link from URL hash on mount
  useEffect(() => {
    const shared = decodeDiffShare(window.location.hash);
    if (shared) {
      if (shared.original) setOriginalCode(shared.original);
      if (shared.modified) setModifiedCode(shared.modified);
      if (shared.lang) setLanguage(shared.lang);
      if (diffEditorRef.current) {
        diffEditorRef.current.getOriginalEditor().setValue(shared.original);
        diffEditorRef.current.getModifiedEditor().setValue(shared.modified);
      }
      addToast('Shared Diff Loaded', 'Populated code from URL hash link', 'info');
    }
  }, [addToast]);

  const diffEditorRef = useRef<any>(null);

  // Compute detailed diff with hunk analysis and token-level diffs
  const detailedDiff = useMemo(() => {
    return computeDetailedDiff(originalCode, modifiedCode, {
      ignoreWhitespace,
      ignoreCase,
      language
    });
  }, [originalCode, modifiedCode, ignoreWhitespace, ignoreCase, language]);

  const handleEditorMount = (editor: any) => {
    diffEditorRef.current = editor;
    const origEditor = editor.getOriginalEditor();
    const modEditor = editor.getModifiedEditor();

    // Listen to changes in original editor
    origEditor.onDidChangeModelContent(() => {
      setOriginalCode(origEditor.getValue());
    });

    // Listen to changes in modified editor
    modEditor.onDidChangeModelContent(() => {
      setModifiedCode(modEditor.getValue());
    });

    // Detect and auto-mask sensitive tokens & keys pasted into Original editor
    origEditor.onDidPaste((e: any) => {
      if (!autoMaskSecrets) return;
      const model = origEditor.getModel();
      if (!model) return;
      const pastedText = model.getValueInRange(e.range);
      const detection = detectAndMaskSecrets(pastedText);
      if (detection.hasSecrets) {
        origEditor.executeEdits('secret-shield', [
          {
            range: e.range,
            text: detection.maskedText,
            forceMoveMarkers: true
          }
        ]);
        setProtectedSecrets(prev => [...prev, ...detection.secrets]);
        setLastMaskedOp({
          target: 'original',
          secrets: detection.secrets
        });
        addToast(
          '🛡️ Sensitive Credentials Masked!',
          `Detected & masked ${detection.detectedCount} secret(s) (${detection.secretTypes.join(', ')}). Your credentials are protected.`,
          'warning'
        );
      }
    });

    // Detect and auto-mask sensitive tokens & keys pasted into Modified editor
    modEditor.onDidPaste((e: any) => {
      if (!autoMaskSecrets) return;
      const model = modEditor.getModel();
      if (!model) return;
      const pastedText = model.getValueInRange(e.range);
      const detection = detectAndMaskSecrets(pastedText);
      if (detection.hasSecrets) {
        modEditor.executeEdits('secret-shield', [
          {
            range: e.range,
            text: detection.maskedText,
            forceMoveMarkers: true
          }
        ]);
        setProtectedSecrets(prev => [...prev, ...detection.secrets]);
        setLastMaskedOp({
          target: 'modified',
          secrets: detection.secrets
        });
        addToast(
          '🛡️ Sensitive Credentials Masked!',
          `Detected & masked ${detection.detectedCount} secret(s) (${detection.secretTypes.join(', ')}). Your credentials are protected.`,
          'warning'
        );
      }
    });
  };

  const loadFileIntoPanel = useCallback((file: File, target: 'original' | 'modified') => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      let textToLoad = text;

      if (autoMaskSecrets) {
        const detection = detectAndMaskSecrets(text);
        if (detection.hasSecrets) {
          textToLoad = detection.maskedText;
          setProtectedSecrets(prev => [...prev, ...detection.secrets]);
          addToast(
            '🛡️ Sensitive Credentials Masked in File!',
            `Masked ${detection.detectedCount} secret(s) (${detection.secretTypes.join(', ')}) from ${file.name}.`,
            'warning'
          );
        }
      }

      if (target === 'original') {
        setOriginalCode(textToLoad);
        if (diffEditorRef.current) {
          diffEditorRef.current.getOriginalEditor().setValue(textToLoad);
        }
      } else {
        setModifiedCode(textToLoad);
        if (diffEditorRef.current) {
          diffEditorRef.current.getModifiedEditor().setValue(textToLoad);
        }
      }

      addToast(`Loaded ${file.name}`, `Loaded into ${target} editor`, 'success');

      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext) {
        const langMap: Record<string, string> = {
          js: 'javascript',
          jsx: 'javascript',
          ts: 'typescript',
          tsx: 'typescript',
          html: 'html',
          htm: 'html',
          css: 'css',
          json: 'json',
          sql: 'sql',
          py: 'python',
          java: 'java',
          cpp: 'cpp',
          cc: 'cpp',
          h: 'cpp',
          cs: 'csharp',
          php: 'php',
          go: 'go',
          rs: 'rust',
          rb: 'ruby',
          swift: 'swift',
          kt: 'kotlin',
          dart: 'dart',
          r: 'r',
          pl: 'perl',
          scala: 'scala',
          lua: 'lua',
          md: 'markdown',
          sh: 'shell',
          bash: 'shell',
          xml: 'xml',
          yaml: 'yaml',
          yml: 'yaml',
          txt: 'plaintext'
        };
        if (langMap[ext]) {
          setLanguage(langMap[ext]);
        }
      }
    };
    reader.readAsText(file);
  }, [autoMaskSecrets, addToast]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'original' | 'modified') => {
    const file = e.target.files?.[0];
    if (!file) return;
    loadFileIntoPanel(file, target);
    e.target.value = '';
  };

  const handleEditorDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeft = !splitView || (e.clientX - rect.left) < rect.width / 2;
    setDragTarget(isLeft ? 'original' : 'modified');
  };

  const handleEditorDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const target = dragTarget || 'original';
    setDragTarget(null);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      loadFileIntoPanel(file, target);
    }
  };

  const handleNormalizeJson = () => {
    try {
      const nextOrig = originalCode.trim() ? sortAndFormatJson(originalCode) : originalCode;
      const nextMod = modifiedCode.trim() ? sortAndFormatJson(modifiedCode) : modifiedCode;
      setOriginalCode(nextOrig);
      setModifiedCode(nextMod);
      setLanguage('json');
      if (diffEditorRef.current) {
        diffEditorRef.current.getOriginalEditor().setValue(nextOrig);
        diffEditorRef.current.getModifiedEditor().setValue(nextMod);
      }
      addToast('JSON Normalized', 'Sorted object keys & formatted both panels', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
      addToast('JSON Parse Error', msg, 'warning');
    }
  };

  const handleMergeActiveHunk = (direction: 'orig-to-mod' | 'mod-to-orig') => {
    if (detailedDiff.hunks.length === 0) return;
    const safeIdx = Math.min(activeHunkIndex, detailedDiff.hunks.length - 1);
    const hunk = detailedDiff.hunks[safeIdx];
    if (!hunk) return;

    if (direction === 'orig-to-mod') {
      const updated = applyHunkMerge(modifiedCode, hunk, 'orig-to-mod');
      setModifiedCode(updated);
      if (diffEditorRef.current) {
        diffEditorRef.current.getModifiedEditor().setValue(updated);
      }
      addToast('Applied Original → Modified', `Merged change #${safeIdx + 1}`, 'success');
    } else {
      const updated = applyHunkMerge(originalCode, hunk, 'mod-to-orig');
      setOriginalCode(updated);
      if (diffEditorRef.current) {
        diffEditorRef.current.getOriginalEditor().setValue(updated);
      }
      addToast('Applied Modified → Original', `Merged change #${safeIdx + 1}`, 'success');
    }
    setActiveHunkIndex(0);
  };

  const handleSwap = () => {
    const temp = originalCode;
    setOriginalCode(modifiedCode);
    setModifiedCode(temp);
    
    if (diffEditorRef.current) {
      diffEditorRef.current.getOriginalEditor().setValue(modifiedCode);
      diffEditorRef.current.getModifiedEditor().setValue(temp);
    }
    addToast('Panels Swapped', 'Original and Modified panels interchanged', 'info');
  };

  const handleClear = () => {
    setOriginalCode('');
    setModifiedCode('');
    if (diffEditorRef.current) {
      diffEditorRef.current.getOriginalEditor().setValue('');
      diffEditorRef.current.getModifiedEditor().setValue('');
    }
    addToast('Cleared Editors', 'Both panels have been emptied', 'info');
  };

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    addToast('Copied to Clipboard', label, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(detailedDiff.markdownChangelog);
    addToast('PR Changelog Copied!', 'Markdown formatted diff ready for GitHub/GitLab PRs', 'success');
  };

  const handleShareLink = () => {
    const encoded = encodeDiffShare(originalCode, modifiedCode, language);
    const url = `${window.location.origin}${window.location.pathname}#diff=${encoded}`;
    navigator.clipboard.writeText(url);
    addToast('Diff Link Copied!', 'Shareable URL with embedded code is in your clipboard', 'success');
  };

  const handleDownloadPatch = () => {
    downloadPatchFile(originalCode, modifiedCode, `align_diff_${Date.now()}.patch`);
    addToast('Downloaded .patch', 'Standard unified patch file saved', 'success');
  };

  const handleExportHtml = () => {
    downloadHtmlReport(originalCode, modifiedCode, `diff_${language}_report.html`, language);
    addToast('Exported HTML Report', 'Self-contained interactive HTML file downloaded', 'success');
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = DIFF_PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    setOriginalCode(preset.original);
    setModifiedCode(preset.modified);
    setLanguage(preset.lang);

    if (diffEditorRef.current) {
      diffEditorRef.current.getOriginalEditor().setValue(preset.original);
      diffEditorRef.current.getModifiedEditor().setValue(preset.modified);
    }
    addToast(`Loaded ${preset.title}`, `Set language to ${preset.lang}`, 'info');
  };

  // Jump to specific hunk in Monaco editor
  const handleJumpToHunk = useCallback((hunk: DiffHunk) => {
    if (!diffEditorRef.current) return;
    const originalEditor = diffEditorRef.current.getOriginalEditor();
    const modifiedEditor = diffEditorRef.current.getModifiedEditor();

    if (hunk.origStartLine > 0 && originalEditor) {
      originalEditor.revealLineInCenter(hunk.origStartLine);
      originalEditor.setPosition({ lineNumber: hunk.origStartLine, column: 1 });
    }
    if (hunk.modStartLine > 0 && modifiedEditor) {
      modifiedEditor.revealLineInCenter(hunk.modStartLine);
      modifiedEditor.setPosition({ lineNumber: hunk.modStartLine, column: 1 });
    }
    setActiveHunkId(hunk.id);
  }, []);

  // Jump to Next / Prev Difference
  const handleNextDiff = useCallback(() => {
    if (detailedDiff.hunks.length === 0) return;
    const nextIdx = (activeHunkIndex + 1) % detailedDiff.hunks.length;
    setActiveHunkIndex(nextIdx);
    handleJumpToHunk(detailedDiff.hunks[nextIdx]);
  }, [activeHunkIndex, detailedDiff.hunks, handleJumpToHunk]);

  const handlePrevDiff = useCallback(() => {
    if (detailedDiff.hunks.length === 0) return;
    const prevIdx = (activeHunkIndex - 1 + detailedDiff.hunks.length) % detailedDiff.hunks.length;
    setActiveHunkIndex(prevIdx);
    handleJumpToHunk(detailedDiff.hunks[prevIdx]);
  }, [activeHunkIndex, detailedDiff.hunks, handleJumpToHunk]);

  // Keyboard shortcut listener for F7 / Shift+F7 to navigate differences
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F7') {
        e.preventDefault();
        if (e.shiftKey) {
          handlePrevDiff();
        } else {
          handleNextDiff();
        }
      }
      if (e.key === 'Escape' && isInspectorOpen) {
        setIsInspectorOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNextDiff, handlePrevDiff, isInspectorOpen]);

  const isIdentical = originalCode.trim() === modifiedCode.trim();
  const { stats, hunks } = detailedDiff;

  const activeOptionCount = (ignoreWhitespace ? 1 : 0) + (ignoreCase ? 1 : 0) + (wordWrap ? 1 : 0);

  return (
    <div className="animate-fade-in flex flex-col gap-2.5 flex-1 min-h-0 relative">
      
      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Change Inspector Modal */}
      <ChangeInspector
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        detailedDiff={detailedDiff}
        onJumpToHunk={handleJumpToHunk}
        onExportHtml={handleExportHtml}
        onCopyChangelog={handleCopyMarkdown}
        activeHunkId={activeHunkId}
      />

      {/* Secret Shield Modal */}
      <SecretShieldModal
        isOpen={isShieldModalOpen}
        onClose={() => setIsShieldModalOpen(false)}
        secrets={protectedSecrets}
        onUnmask={lastMaskedOp ? handleUnmask : undefined}
        autoMaskEnabled={autoMaskSecrets}
        onToggleAutoMask={handleToggleAutoMask}
      />

      {/* Single-Row Clean Workspace Header */}
      <div ref={menuContainerRef} className="flex flex-wrap items-center justify-between gap-2 shrink-0 relative z-30">
        {/* Left Cluster: Language, Samples, View Mode, Options */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            className="h-8 py-1 px-2.5 pr-7 text-xs font-medium shadow-2xs"
            title="Select Language"
          >
            {LANGUAGES.map(lang => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>

          <div className="relative flex items-center">
            <FolderOpen size={13} weight="duotone" className="text-[#ff6b00] absolute left-2.5 pointer-events-none z-10" />
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleLoadPreset(e.target.value);
                  e.target.value = '';
                }
              }}
              className="h-8 py-1 !pl-8 pr-7 text-xs font-medium shadow-2xs max-w-[130px]"
              title="Load Sample Preset"
            >
              <option value="" disabled>Samples...</option>
              {DIFF_PRESETS.map(preset => (
                <option key={preset.id} value={preset.id}>{preset.title}</option>
              ))}
            </select>
          </div>

          {/* Layout Split / Unified Segmented Control */}
          <div className="flex items-center bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-lg p-0.5 h-8 shadow-2xs">
            <button 
              onClick={() => {
                setSplitView(true);
                localStorage.setItem('align-diff-split', 'true');
              }}
              className={`h-full px-2.5 rounded-md transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                splitView 
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs' 
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Side-by-side Split View"
            >
              <Columns size={12} weight={splitView ? 'duotone' : 'regular'} />
              <span>Split</span>
            </button>
            <button 
              onClick={() => {
                setSplitView(false);
                localStorage.setItem('align-diff-split', 'false');
              }}
              className={`h-full px-2.5 rounded-md transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                !splitView 
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs' 
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Unified Inline View"
            >
              <Rows size={12} weight={!splitView ? 'duotone' : 'regular'} />
              <span>Unified</span>
            </button>
          </div>

          {/* Options Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'options' ? null : 'options')}
              className={`btn-secondary h-8 px-2.5 text-xs ${openMenu === 'options' ? 'border-zinc-300 dark:border-white/20 bg-zinc-50 dark:bg-white/[0.06]' : ''}`}
              title="Diff & Editor Options"
            >
              <SlidersHorizontal size={12} weight="duotone" className="text-zinc-500" />
              <span>Options</span>
              {activeOptionCount > 0 && (
                <span className="text-[10px] font-mono px-1.5 rounded-full bg-zinc-100 dark:bg-white/10 text-zinc-700 dark:text-zinc-300">
                  {activeOptionCount}
                </span>
              )}
              <CaretDown size={11} className="text-zinc-400" />
            </button>

            {openMenu === 'options' && (
              <div className="absolute left-0 top-full mt-1.5 w-60 bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.1] rounded-xl shadow-xl p-1.5 z-50 animate-fade-in">
                <button
                  type="button"
                  onClick={() => setIgnoreWhitespace(!ignoreWhitespace)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><EyeSlash size={13} className="text-zinc-400" /> Ignore Whitespace</span>
                  <span className={`w-2 h-2 rounded-full ${ignoreWhitespace ? 'bg-[#ff6b00]' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setIgnoreCase(!ignoreCase)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><TextAa size={13} className="text-zinc-400" /> Ignore Case</span>
                  <span className={`w-2 h-2 rounded-full ${ignoreCase ? 'bg-[#ff6b00]' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setWordWrap(!wordWrap)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><TextAlignLeft size={13} className="text-zinc-400" /> Word Wrap</span>
                  <span className={`w-2 h-2 rounded-full ${wordWrap ? 'bg-[#ff6b00]' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                </button>
                <button
                  type="button"
                  onClick={() => { handleNormalizeJson(); setOpenMenu(null); }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><SortAscending size={13} weight="duotone" className="text-[#ff6b00]" /> Sort JSON Keys</span>
                  <span className="text-[10px] font-mono text-zinc-400">Semantic</span>
                </button>
                <div className="my-1 border-t border-zinc-100 dark:border-white/[0.06]" />
                <button
                  type="button"
                  onClick={() => { setOpenMenu(null); setIsShieldModalOpen(true); }}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><AnimatedShield protectedCount={protectedSecrets.length} size={13} /> Secret Shield</span>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {protectedSecrets.length > 0 ? `${protectedSecrets.length} masked` : (autoMaskSecrets ? 'ON' : 'OFF')}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Cluster: Diff Navigator, Merge, Share, Export Menu, Swap/Clear, Primary CTA */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Compact Hunk Navigator + Quick Merge */}
          <div className="hidden sm:flex items-center bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-lg p-0.5 h-8 shadow-2xs">
            <button
              onClick={() => handleMergeActiveHunk('mod-to-orig')}
              disabled={hunks.length === 0}
              className="h-full px-1.5 text-zinc-500 hover:text-[#ff6b00] disabled:opacity-30 cursor-pointer"
              title="Accept Modified change into Original (←)"
            >
              <ArrowLineLeft size={12} />
            </button>
            <div className="h-3.5 w-px bg-zinc-200 dark:bg-white/[0.08]" />
            <button
              onClick={handlePrevDiff}
              disabled={hunks.length === 0}
              className="h-full px-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
              title="Previous Difference (Shift + F7)"
            >
              <CaretLeft size={13} />
            </button>
            <span className="text-[11px] font-mono font-medium px-1.5 text-zinc-600 dark:text-zinc-300">
              {hunks.length > 0 ? `${Math.min(activeHunkIndex + 1, hunks.length)}/${hunks.length}` : '0/0'}
            </span>
            <button
              onClick={handleNextDiff}
              disabled={hunks.length === 0}
              className="h-full px-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
              title="Next Difference (F7)"
            >
              <CaretRight size={13} />
            </button>
            <div className="h-3.5 w-px bg-zinc-200 dark:bg-white/[0.08]" />
            <button
              onClick={() => handleMergeActiveHunk('orig-to-mod')}
              disabled={hunks.length === 0}
              className="h-full px-1.5 text-zinc-500 hover:text-[#ff6b00] disabled:opacity-30 cursor-pointer"
              title="Apply Original change into Modified (→)"
            >
              <ArrowLineRight size={12} />
            </button>
          </div>

          {language === 'json' && (
            <button
              onClick={handleNormalizeJson}
              className="btn-secondary h-8 px-2.5 text-xs"
              title="Sort JSON keys alphabetically & format both panels"
            >
              <SortAscending size={13} weight="duotone" className="text-[#ff6b00]" />
              <span className="hidden md:inline">Sort JSON</span>
            </button>
          )}

          <button 
            onClick={handleShareLink} 
            className="btn-ghost h-8 px-2.5 text-xs"
            title="Copy shareable compressed URL link"
          >
            <ShareNetwork size={13} />
            <span className="hidden md:inline">Share</span>
          </button>

          {/* Export Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'export' ? null : 'export')}
              className={`group btn-ghost h-8 px-2.5 text-xs ${openMenu === 'export' ? 'bg-zinc-200/70 dark:bg-white/[0.06] text-zinc-900 dark:text-white' : ''}`}
              title="Export Diff"
            >
              <AnimatedDownload size={13} />
              <span className="hidden sm:inline">Export</span>
              <CaretDown size={11} className="text-zinc-400" />
            </button>

            {openMenu === 'export' && (
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-white dark:bg-[#111216] border border-zinc-200 dark:border-white/[0.1] rounded-xl shadow-xl p-1.5 z-50 animate-fade-in">
                <button
                  type="button"
                  onClick={() => { handleCopyMarkdown(); setOpenMenu(null); }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <Copy size={13} className="text-zinc-400" />
                  <span>Copy PR Notes</span>
                </button>
                <button
                  type="button"
                  onClick={() => { handleExportHtml(); setOpenMenu(null); }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <FileCode size={13} weight="duotone" className="text-[#ff6b00]" />
                  <span>HTML Diff Report</span>
                </button>
                <button
                  type="button"
                  onClick={() => { handleDownloadPatch(); setOpenMenu(null); }}
                  className="group w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <AnimatedDownload size={13} className="text-zinc-400" />
                  <span>Download .patch</span>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleSwap}
            className="group btn-ghost h-8 w-8 p-0"
            title="Swap Panels"
          >
            <AnimatedSwap size={13} />
          </button>
          
          <button
            onClick={handleClear}
            className="group btn-ghost h-8 w-8 p-0 text-zinc-400 hover:text-rose-600"
            title="Clear All"
          >
            <AnimatedTrash size={13} />
          </button>

          <button
            onClick={() => setIsInspectorOpen(true)}
            className="btn-primary h-8 px-3 text-xs ml-0.5"
            title="Open Detailed What Changed Inspector"
          >
            <AnimatedSparkle size={13} />
            <span>Inspect ({hunks.length})</span>
          </button>
        </div>
      </div>

      {/* Mobile Workspace Mode vs Desktop Monaco Mode */}
      {isMobile ? (
        <div className="flex flex-col flex-1 min-h-0 gap-2">
          <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] shrink-0 select-none">
            <button
              onClick={() => setMobileTab('original')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all text-center flex items-center justify-center gap-1.5 ${
                mobileTab === 'original' 
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' 
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <FileText size={13} />
              <span>Original</span>
            </button>
            <button
              onClick={() => setMobileTab('modified')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all text-center flex items-center justify-center gap-1.5 ${
                mobileTab === 'modified' 
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' 
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <FileText size={13} />
              <span>Modified</span>
            </button>
            <button
              onClick={() => setMobileTab('diff')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all text-center flex items-center justify-center gap-1.5 ${
                mobileTab === 'diff' 
                  ? 'bg-[#ff6b00] text-white shadow-2xs' 
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <ArrowsLeftRight size={13} />
              <span>Diff ({hunks.length})</span>
            </button>
          </div>

          {mobileTab === 'original' && (
            <MobileCodeEditor
              title="Original Code"
              value={originalCode}
              onChange={(val) => {
                setOriginalCode(val);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getOriginalEditor().setValue(val);
                }
              }}
              language={language}
              onFileUpload={(content, name) => {
                setOriginalCode(content);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getOriginalEditor().setValue(content);
                }
                addToast(`Uploaded ${name}`, 'Loaded into original editor', 'success');
              }}
            />
          )}

          {mobileTab === 'modified' && (
            <MobileCodeEditor
              title="Modified Code"
              value={modifiedCode}
              onChange={(val) => {
                setModifiedCode(val);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getModifiedEditor().setValue(val);
                }
              }}
              language={language}
              onFileUpload={(content, name) => {
                setModifiedCode(content);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getModifiedEditor().setValue(content);
                }
                addToast(`Uploaded ${name}`, 'Loaded into modified editor', 'success');
              }}
            />
          )}

          {mobileTab === 'diff' && (
            <MobileDiffViewer
              detailedDiff={detailedDiff}
              originalCode={originalCode}
              modifiedCode={modifiedCode}
            />
          )}
        </div>
      ) : (
        /* Desktop Unified Monaco Diff Card */
        <div className="card dark-editor-card flex-1 min-h-0 flex flex-col overflow-hidden p-0">
          {/* Integrated Editor Header + Quiet Inline Metrics */}
          <div className="h-9 px-3.5 border-b border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.02] flex items-center justify-between gap-3 shrink-0">
            {/* Left: Original actions */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <FileText size={13} weight="duotone" className="text-zinc-400" />
                Original
              </span>
              <div className="flex items-center gap-0.5 ml-1">
                <label className="btn-terminal cursor-pointer">
                  <UploadSimple size={11} />
                  <span>Upload</span>
                  <input 
                    type="file" 
                    onChange={(e) => handleFileUpload(e, 'original')}
                    className="hidden" 
                    accept=".txt,.js,.jsx,.ts,.tsx,.json,.css,.html,.sql,.py,.java,.cpp,.cc,.h,.cs,.php,.go,.rs,.rb,.swift,.kt,.dart,.r,.pl,.scala,.lua,.md,.sh,.xml,.yaml,.yml"
                  />
                </label>
                <button 
                  onClick={() => copyToClipboard(originalCode, setCopiedOriginal, 'Original code copied')} 
                  className="btn-terminal"
                >
                  <AnimatedCopyCheck copied={copiedOriginal} size={11} />
                  <span>{copiedOriginal ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Center: Quiet Diff Telemetry */}
            <div className="flex items-center gap-2.5 text-[11px]">
              <span className="font-mono text-zinc-500 dark:text-zinc-400">
                <strong className="text-zinc-800 dark:text-zinc-200">{stats.similarity}%</strong> match
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <div className="flex items-center gap-1.5 font-mono font-medium">
                <span className="text-emerald-600 dark:text-emerald-400">+{stats.additions}</span>
                <span className="text-rose-600 dark:text-rose-400">-{stats.deletions}</span>
                <span className="text-amber-600 dark:text-amber-400">~{stats.modifiedCount}</span>
              </div>
              <span className="text-zinc-300 dark:text-zinc-700 hidden lg:inline">•</span>
              <button
                onClick={() => setIsShieldModalOpen(true)}
                className={`hidden lg:inline-flex items-center gap-1 font-medium cursor-pointer transition-colors ${
                  protectedSecrets.length > 0 ? 'text-[#ff6b00]' : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
                title="Secret Shield settings"
              >
                <AnimatedShield protectedCount={protectedSecrets.length} size={11} />
                <span>{protectedSecrets.length > 0 ? `${protectedSecrets.length} masked` : (autoMaskSecrets ? 'Shield ON' : 'Shield OFF')}</span>
              </button>
              <span className="text-zinc-300 dark:text-zinc-700 hidden xl:inline">•</span>
              <span className="hidden xl:inline-flex items-center gap-1 text-zinc-500">
                {isIdentical ? (
                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><Check size={11} weight="bold" /> Identical</span>
                ) : (
                  <span>{hunks.length} {hunks.length === 1 ? 'change' : 'changes'}</span>
                )}
              </span>
            </div>

            {/* Right: Modified actions */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 mr-1">
                <label className="btn-terminal cursor-pointer">
                  <UploadSimple size={11} />
                  <span>Upload</span>
                  <input 
                    type="file" 
                    onChange={(e) => handleFileUpload(e, 'modified')}
                    className="hidden" 
                    accept=".txt,.js,.jsx,.ts,.tsx,.json,.css,.html,.sql,.py,.java,.cpp,.cc,.h,.cs,.php,.go,.rs,.rb,.swift,.kt,.dart,.r,.pl,.scala,.lua,.md,.sh,.xml,.yaml,.yml"
                  />
                </label>
                <button 
                  onClick={() => copyToClipboard(modifiedCode, setCopiedModified, 'Modified code copied')} 
                  className="btn-terminal"
                >
                  <AnimatedCopyCheck copied={copiedModified} size={11} />
                  <span>{copiedModified ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <FileText size={13} weight="duotone" className="text-[#ff6b00]" />
                Modified
              </span>
            </div>
          </div>

          {/* DiffEditor Viewport with Drag-and-Drop File Loading */}
          <div
            className="flex-1 min-h-0 relative"
            onDragOver={handleEditorDragOver}
            onDragLeave={() => setDragTarget(null)}
            onDrop={handleEditorDrop}
          >
            {dragTarget && (
              <div className="absolute inset-0 z-40 pointer-events-none grid grid-cols-2 bg-white/60 dark:bg-black/50 backdrop-blur-[2px]">
                <div className={`m-3 rounded-xl border-2 border-dashed flex items-center justify-center text-xs font-medium transition-colors ${
                  dragTarget === 'original'
                    ? 'border-[#ff6b00] bg-[#ff6b00]/10 text-[#ff6b00]'
                    : 'border-zinc-300 dark:border-zinc-700 text-zinc-400'
                }`}>
                  Drop file into Original
                </div>
                <div className={`m-3 rounded-xl border-2 border-dashed flex items-center justify-center text-xs font-medium transition-colors ${
                  dragTarget === 'modified'
                    ? 'border-[#ff6b00] bg-[#ff6b00]/10 text-[#ff6b00]'
                    : 'border-zinc-300 dark:border-zinc-700 text-zinc-400'
                }`}>
                  Drop file into Modified
                </div>
              </div>
            )}
            <DiffEditor
              height="100%"
              language={language}
              original={originalCode}
              modified={modifiedCode}
              onMount={handleEditorMount}
              loading={<EditorSkeleton label="Aligning Diff Syntax Trees..." />}
              theme={theme === 'dark' ? 'vs-dark' : 'vs'}
              options={{
                originalEditable: true,
                readOnly: false,
                renderSideBySide: splitView,
                minimap: { enabled: !isMobile },
                scrollBeyondLastLine: false,
                fontSize: 12.5,
                lineHeight: 19,
                fontFamily: "'JetBrains Mono', monospace",
                automaticLayout: true,
                ignoreTrimWhitespace: ignoreWhitespace,
                diffWordWrap: wordWrap ? 'on' : 'off',
                wordWrap: wordWrap ? 'on' : 'off',
                padding: { top: 10, bottom: 10 }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
