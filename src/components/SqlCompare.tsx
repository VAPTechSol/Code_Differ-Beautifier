import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { format } from 'sql-formatter';
import { 
  Database,
  ArrowsLeftRight, 
  Copy, 
  Check, 
  EyeSlash,
  Sliders,
  SlidersHorizontal,
  ShareNetwork,
  CaretLeft,
  CaretRight,
  CaretDown,
  FileCode,
  Columns,
  Rows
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
  type DiffHunk
} from '../utils/diffUtils';
import { 
  detectAndMaskSecrets, 
  unmaskSecrets, 
  type DetectedSecret 
} from '../utils/secretDetector';

const SQL_DIALECTS = [
  { value: 'sql', label: 'Standard SQL' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'plsql', label: 'Oracle PL/SQL' },
  { value: 'tsql', label: 'Transact-SQL (T-SQL)' }
];

export default function SqlCompare() {
  const { theme } = useTheme();
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [mobileTab, setMobileTab] = useState<'original' | 'modified' | 'diff'>('diff');

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const [splitView, setSplitView] = useState(() => {
    const saved = localStorage.getItem('kollidr-sql-split');
    if (saved !== null) return saved !== 'false';
    return typeof window !== 'undefined' && window.innerWidth >= 768;
  });

  const [dialect, setDialect] = useState<'sql' | 'mysql' | 'postgresql' | 'plsql' | 'tsql'>(() => {
    return (localStorage.getItem('kollidr-sql-dialect') as any) || 'sql';
  });
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(() => {
    return localStorage.getItem('kollidr-sql-ignore-ws') !== 'false';
  });
  const [stripComments, setStripComments] = useState(() => {
    return localStorage.getItem('kollidr-sql-strip-comments') === 'true';
  });
  const [keywordCase, setKeywordCase] = useState<'upper' | 'lower' | 'preserve'>(() => {
    return (localStorage.getItem('kollidr-sql-keyword-case') as any) || 'upper';
  });
  const [dataTypeCase, setDataTypeCase] = useState<'upper' | 'lower' | 'preserve'>(() => {
    return (localStorage.getItem('kollidr-sql-datatype-case') as any) || 'upper';
  });
  const [functionCase, setFunctionCase] = useState<'upper' | 'lower' | 'preserve'>(() => {
    return (localStorage.getItem('kollidr-sql-function-case') as any) || 'upper';
  });
  const [logicalOperatorNewline, setLogicalOperatorNewline] = useState<'before' | 'after'>(() => {
    return (localStorage.getItem('kollidr-sql-logical-nl') as any) || 'before';
  });
  const [expressionWidth, setExpressionWidth] = useState<number>(() => {
    const val = localStorage.getItem('kollidr-sql-expr-width');
    return val ? parseInt(val) : 50;
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [openMenu, setOpenMenu] = useState<'options' | 'export' | null>(null);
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

  // Sync settings back to localStorage
  useEffect(() => {
    localStorage.setItem('kollidr-sql-dialect', dialect);
    localStorage.setItem('kollidr-sql-ignore-ws', String(ignoreWhitespace));
    localStorage.setItem('kollidr-sql-strip-comments', String(stripComments));
    localStorage.setItem('kollidr-sql-keyword-case', keywordCase);
    localStorage.setItem('kollidr-sql-datatype-case', dataTypeCase);
    localStorage.setItem('kollidr-sql-function-case', functionCase);
    localStorage.setItem('kollidr-sql-logical-nl', logicalOperatorNewline);
    localStorage.setItem('kollidr-sql-expr-width', String(expressionWidth));
  }, [
    dialect,
    ignoreWhitespace,
    stripComments,
    keywordCase,
    dataTypeCase,
    functionCase,
    logicalOperatorNewline,
    expressionWidth
  ]);
  
  const [originalSql, setOriginalSql] = useState(
    `-- Original SQL\nSELECT user_id, user_name, email_address\nFROM users u\nJOIN orders o ON u.user_id = o.customer_id\nWHERE o.order_date > '2023-01-01' -- filter by date\nAND o.status = 'completed';`
  );
  
  const [modifiedSql, setModifiedSql] = useState(
    `/* Modified SQL - optimized query */\nselect u.user_id, u.user_name, u.email_address\nfrom users u\ninner join orders o on u.user_id=o.customer_id\nwhere o.order_date > '2023-01-01'\n  and o.status = 'completed'\norder by o.order_date desc;`
  );

  const [displayOriginal, setDisplayOriginal] = useState(originalSql);
  const [displayModified, setDisplayModified] = useState(modifiedSql);

  const [copiedOriginal, setCopiedOriginal] = useState(false);
  const [copiedModified, setCopiedModified] = useState(false);

  const diffEditorRef = useRef<any>(null);

  // Strip comments regex utility
  const removeComments = (sql: string) => {
    // Strip block comments /* ... */
    let result = sql.replace(/\/\*[\s\S]*?\*\//g, '');
    // Strip line comments -- ...
    result = result.replace(/--.*$/gm, '');
    // Remove empty lines created by removing comments
    return result.split('\n').filter(line => line.trim() !== '').join('\n');
  };

  // Process SQL based on rules
  const processSql = (sql: string, applyFormatting: boolean) => {
    let processed = sql;
    
    if (stripComments) {
      processed = removeComments(processed);
    }
    
    if (applyFormatting) {
      try {
        processed = format(processed, {
          language: dialect === 'tsql' ? 'sql' : dialect, // sql-formatter supports postgresql, mysql, plsql, sql
          keywordCase,
          dataTypeCase,
          functionCase,
          logicalOperatorNewline,
          expressionWidth,
          indentStyle: 'standard',
          tabWidth: 2
        });
      } catch (err) {
        console.warn('SQL format failed, showing raw SQL:', err);
      }
    }
    
    return processed;
  };

  // Re-run processing only when format settings change (not on raw edits to prevent cursor reset)
  useEffect(() => {
    const formattedOrig = processSql(originalSql, true);
    const formattedMod = processSql(modifiedSql, true);
    setDisplayOriginal(formattedOrig);
    setDisplayModified(formattedMod);
    
    // Pushing value to Monaco editor instances if mounted and value changed
    if (diffEditorRef.current) {
      const origEditor = diffEditorRef.current.getOriginalEditor();
      const modEditor = diffEditorRef.current.getModifiedEditor();
      if (origEditor && origEditor.getValue() !== formattedOrig) {
        origEditor.setValue(formattedOrig);
      }
      if (modEditor && modEditor.getValue() !== formattedMod) {
        modEditor.setValue(formattedMod);
      }
    }
  }, [
    dialect, 
    stripComments, 
    keywordCase, 
    dataTypeCase, 
    functionCase, 
    logicalOperatorNewline, 
    expressionWidth
  ]);

  const handleEditorMount = (editor: any) => {
    diffEditorRef.current = editor;
    const origEditor = editor.getOriginalEditor();
    const modEditor = editor.getModifiedEditor();

    // Sync edited values back to raw state and display state
    origEditor.onDidChangeModelContent(() => {
      const val = origEditor.getValue();
      setOriginalSql(val);
      setDisplayOriginal(val); // Keeps display state in sync, preventing Monaco from resetting cursor
    });

    modEditor.onDidChangeModelContent(() => {
      const val = modEditor.getValue();
      setModifiedSql(val);
      setDisplayModified(val); // Keeps display state in sync, preventing Monaco from resetting cursor
    });

    // Detect and auto-mask sensitive credentials pasted into Original SQL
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

    // Detect and auto-mask sensitive credentials pasted into Modified SQL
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

  const handleSwap = () => {
    const tempOrig = originalSql;
    const tempMod = modifiedSql;
    
    setOriginalSql(tempMod);
    setModifiedSql(tempOrig);
    setDisplayOriginal(tempMod);
    setDisplayModified(tempOrig);
    
    if (diffEditorRef.current) {
      const origEditor = diffEditorRef.current.getOriginalEditor();
      const modEditor = diffEditorRef.current.getModifiedEditor();
      if (origEditor) origEditor.setValue(tempMod);
      if (modEditor) modEditor.setValue(tempOrig);
    }
  };

  const handleClear = () => {
    setOriginalSql('');
    setModifiedSql('');
    setDisplayOriginal('');
    setDisplayModified('');
    if (diffEditorRef.current) {
      const origEditor = diffEditorRef.current.getOriginalEditor();
      const modEditor = diffEditorRef.current.getModifiedEditor();
      if (origEditor) origEditor.setValue('');
      if (modEditor) modEditor.setValue('');
    }
  };

  const formatInputsInPlace = () => {
    const formattedOrig = processSql(originalSql, true);
    const formattedMod = processSql(modifiedSql, true);
    setOriginalSql(formattedOrig);
    setModifiedSql(formattedMod);
    setDisplayOriginal(formattedOrig);
    setDisplayModified(formattedMod);
    
    if (diffEditorRef.current) {
      const origEditor = diffEditorRef.current.getOriginalEditor();
      const modEditor = diffEditorRef.current.getModifiedEditor();
      if (origEditor) origEditor.setValue(formattedOrig);
      if (modEditor) modEditor.setValue(formattedMod);
    }
  };

  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [activeHunkIndex, setActiveHunkIndex] = useState(0);
  const [activeHunkId, setActiveHunkId] = useState<string | null>(null);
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
    return localStorage.getItem('align-sql-automask') !== 'false';
  });
  const [protectedSecrets, setProtectedSecrets] = useState<DetectedSecret[]>([]);
  const [isShieldModalOpen, setIsShieldModalOpen] = useState(false);
  const [lastMaskedOp, setLastMaskedOp] = useState<{
    target: 'original' | 'modified';
    secrets: DetectedSecret[];
  } | null>(null);

  const handleToggleAutoMask = (enabled: boolean) => {
    setAutoMaskSecrets(enabled);
    localStorage.setItem('align-sql-automask', String(enabled));
    addToast(
      enabled ? '🛡️ Secret Shield Activated' : '⚠️ Secret Shield Disabled',
      enabled ? 'Will automatically mask credentials & connection strings on paste' : 'Secrets will remain unmasked',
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
      if (lastMaskedOp.target === 'original') {
        setOriginalSql(unmasked);
        setDisplayOriginal(unmasked);
      } else {
        setModifiedSql(unmasked);
        setDisplayModified(unmasked);
      }
    }
    setProtectedSecrets([]);
    setLastMaskedOp(null);
    addToast('Secrets Unmasked', 'Reverted back to raw original values', 'info');
  }, [lastMaskedOp, addToast]);

  const detailedDiff = useMemo(() => {
    return computeDetailedDiff(displayOriginal, displayModified, {
      language: 'sql',
      ignoreWhitespace
    });
  }, [displayOriginal, displayModified, ignoreWhitespace]);

  const diffStats = detailedDiff.stats;
  const hunks = detailedDiff.hunks;

  const handleJumpToHunk = useCallback((hunk: DiffHunk) => {
    if (!diffEditorRef.current) return;
    const origEditor = diffEditorRef.current.getOriginalEditor();
    const modEditor = diffEditorRef.current.getModifiedEditor();
    if (hunk.origStartLine > 0 && origEditor) {
      origEditor.revealLineInCenter(hunk.origStartLine);
      origEditor.setPosition({ lineNumber: hunk.origStartLine, column: 1 });
    }
    if (hunk.modStartLine > 0 && modEditor) {
      modEditor.revealLineInCenter(hunk.modStartLine);
      modEditor.setPosition({ lineNumber: hunk.modStartLine, column: 1 });
    }
    setActiveHunkId(hunk.id);
  }, []);

  const handleNextDiff = useCallback(() => {
    if (hunks.length === 0) return;
    const nextIdx = (activeHunkIndex + 1) % hunks.length;
    setActiveHunkIndex(nextIdx);
    handleJumpToHunk(hunks[nextIdx]);
  }, [activeHunkIndex, hunks, handleJumpToHunk]);

  const handlePrevDiff = useCallback(() => {
    if (hunks.length === 0) return;
    const prevIdx = (activeHunkIndex - 1 + hunks.length) % hunks.length;
    setActiveHunkIndex(prevIdx);
    handleJumpToHunk(hunks[prevIdx]);
  }, [activeHunkIndex, hunks, handleJumpToHunk]);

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

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void, label = 'Copied') => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    addToast('Copied to Clipboard', label, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareLink = () => {
    const encoded = encodeDiffShare(displayOriginal, displayModified, 'sql');
    const url = `${window.location.origin}${window.location.pathname}#diff=${encoded}`;
    navigator.clipboard.writeText(url);
    addToast('Share Link Copied', 'URL with encoded SQL is in your clipboard', 'success');
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(detailedDiff.markdownChangelog);
    addToast('PR Changelog Copied', 'Markdown formatted summary ready for PR', 'success');
  };

  const handleDownloadPatch = () => {
    downloadPatchFile(displayOriginal, displayModified, `align_sql_${Date.now()}.patch`);
    addToast('Downloaded .patch', 'Standard unified patch file saved', 'success');
  };

  const handleExportHtml = () => {
    downloadHtmlReport(displayOriginal, displayModified, `sql_diff_${dialect}_report.html`, 'sql');
    addToast('Exported HTML Report', 'Self-contained SQL diff report downloaded', 'success');
  };

  const isIdentical = displayOriginal.trim() === displayModified.trim();

  const activeOptionCount = (stripComments ? 1 : 0) + (ignoreWhitespace ? 1 : 0);

  return (
    <div className="animate-fade-in flex flex-col gap-2.5 flex-1 min-h-0 relative">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <ChangeInspector
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
        detailedDiff={detailedDiff}
        onJumpToHunk={handleJumpToHunk}
        onExportHtml={handleExportHtml}
        onCopyChangelog={handleCopyMarkdown}
        activeHunkId={activeHunkId}
      />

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
        <div className="flex items-center gap-1.5 flex-wrap">
          <select 
            value={dialect} 
            onChange={(e) => setDialect(e.target.value as any)}
            className="h-8 py-1 px-2.5 pr-7 text-xs font-medium shadow-2xs"
            title="SQL Dialect"
          >
            {SQL_DIALECTS.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>

          <div className="flex items-center bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-lg p-0.5 h-8 shadow-2xs">
            <button 
              onClick={() => {
                setSplitView(true);
                localStorage.setItem('kollidr-sql-split', 'true');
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
                localStorage.setItem('kollidr-sql-split', 'false');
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
                  onClick={() => setStripComments(!stripComments)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><EyeSlash size={13} className="text-zinc-400" /> Strip Comments</span>
                  <span className={`w-2 h-2 rounded-full ${stripComments ? 'bg-[#ff6b00]' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setIgnoreWhitespace(!ignoreWhitespace)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <span className="flex items-center gap-2"><Columns size={13} className="text-zinc-400" /> Ignore Whitespace</span>
                  <span className={`w-2 h-2 rounded-full ${ignoreWhitespace ? 'bg-[#ff6b00]' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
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

          <button 
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`btn-secondary h-8 px-2.5 text-xs ${showAdvanced ? 'bg-zinc-900 dark:bg-zinc-800 text-white border-transparent' : ''}`}
          >
            <Sliders size={12} weight={showAdvanced ? 'duotone' : 'regular'} />
            <span>Format Rules</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="hidden sm:flex items-center bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-lg p-0.5 h-8 shadow-2xs">
            <button
              onClick={handlePrevDiff}
              disabled={hunks.length === 0}
              className="h-full px-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
              title="Previous Difference (Shift + F7)"
            >
              <CaretLeft size={13} />
            </button>
            <span className="text-[11px] font-mono font-medium px-1.5 text-zinc-600 dark:text-zinc-300">
              {hunks.length > 0 ? `${activeHunkIndex + 1}/${hunks.length}` : '0/0'}
            </span>
            <button
              onClick={handleNextDiff}
              disabled={hunks.length === 0}
              className="h-full px-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
              title="Next Difference (F7)"
            >
              <CaretRight size={13} />
            </button>
          </div>

          <button 
            onClick={formatInputsInPlace} 
            className="btn-secondary h-8 px-2.5 text-xs"
            title="Auto-format and clean original inputs"
          >
            <AnimatedSparkle size={12} className="text-[#ff6b00]" />
            <span>Format</span>
          </button>

          <button 
            onClick={handleShareLink} 
            className="btn-ghost h-8 px-2.5 text-xs"
            title="Create shareable compressed URL link"
          >
            <ShareNetwork size={13} />
            <span className="hidden md:inline">Share</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'export' ? null : 'export')}
              className={`group btn-ghost h-8 px-2.5 text-xs ${openMenu === 'export' ? 'bg-zinc-200/70 dark:bg-white/[0.06] text-zinc-900 dark:text-white' : ''}`}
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
                  <span>HTML SQL Report</span>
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
            title="Inspect What Changed in SQL"
          >
            <AnimatedSparkle size={13} />
            <span>Inspect ({hunks.length})</span>
          </button>
        </div>
      </div>

      {/* Collapsible SQL Formatter Settings Drawer */}
      {showAdvanced && (
        <div className="card p-4 bg-white dark:bg-[#111216] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 animate-fade-in text-xs shrink-0">
          <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] flex flex-col gap-2">
            <span className="font-semibold text-[11px] text-zinc-400 uppercase tracking-wider">SQL Casing</span>
            <div className="flex items-center justify-between gap-2">
              <label className="text-zinc-600 dark:text-zinc-300 font-medium">Keywords</label>
              <select value={keywordCase} onChange={(e) => setKeywordCase(e.target.value as any)} className="py-1 px-2 pr-6 text-xs">
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
                <option value="preserve">Preserve</option>
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="text-zinc-600 dark:text-zinc-300 font-medium">Functions</label>
              <select value={functionCase} onChange={(e) => setFunctionCase(e.target.value as any)} className="py-1 px-2 pr-6 text-xs">
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
                <option value="preserve">Preserve</option>
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <label className="text-zinc-600 dark:text-zinc-300 font-medium">Data Types</label>
              <select value={dataTypeCase} onChange={(e) => setDataTypeCase(e.target.value as any)} className="py-1 px-2 pr-6 text-xs">
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
                <option value="preserve">Preserve</option>
              </select>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] flex flex-col gap-2">
            <span className="font-semibold text-[11px] text-zinc-400 uppercase tracking-wider">Operators Placement</span>
            <label className="text-zinc-600 dark:text-zinc-300 font-medium">Boolean break</label>
            <select value={logicalOperatorNewline} onChange={(e) => setLogicalOperatorNewline(e.target.value as any)} className="py-1 px-2.5 text-xs w-full">
              <option value="before">Before Operator (AND/OR start)</option>
              <option value="after">After Operator (AND/OR end)</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-zinc-50/70 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.07] flex flex-col gap-2">
            <span className="font-semibold text-[11px] text-zinc-400 uppercase tracking-wider">Width Rules</span>
            <div className="flex items-center justify-between gap-2">
              <label className="text-zinc-600 dark:text-zinc-300 font-medium">Wrap Threshold</label>
              <span className="font-mono font-semibold text-[#ff6b00]">{expressionWidth} chars</span>
            </div>
            <input 
              type="range" 
              min="20" 
              max="120" 
              step="5"
              value={expressionWidth} 
              onChange={(e) => setExpressionWidth(parseInt(e.target.value))}
              className="w-full accent-[#ff6b00] h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-[11px] text-zinc-400">Controls parentheses list breaking.</span>
          </div>

          <div className="p-3 rounded-xl bg-zinc-50/50 dark:bg-white/[0.02] border border-dashed border-zinc-200 dark:border-white/[0.1] flex flex-col gap-1.5">
            <span className="font-semibold text-[11px] text-zinc-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
              <AnimatedSparkle size={12} className="text-[#ff6b00]" />
              Redgate Normalization
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Aligns columns, normalizes JOIN conditions, and applies consistent dialect casing.
            </p>
          </div>
        </div>
      )}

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
              <Database size={13} />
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
              <Database size={13} />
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
              title="Original SQL"
              value={originalSql}
              onChange={(val) => {
                setOriginalSql(val);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getOriginalEditor().setValue(val);
                }
              }}
              language="sql"
              onFileUpload={(content) => {
                setOriginalSql(content);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getOriginalEditor().setValue(content);
                }
              }}
            />
          )}

          {mobileTab === 'modified' && (
            <MobileCodeEditor
              title="Modified SQL"
              value={modifiedSql}
              onChange={(val) => {
                setModifiedSql(val);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getModifiedEditor().setValue(val);
                }
              }}
              language="sql"
              onFileUpload={(content) => {
                setModifiedSql(content);
                if (diffEditorRef.current) {
                  diffEditorRef.current.getModifiedEditor().setValue(content);
                }
              }}
            />
          )}

          {mobileTab === 'diff' && (
            <MobileDiffViewer
              detailedDiff={detailedDiff}
              originalCode={displayOriginal}
              modifiedCode={displayModified}
            />
          )}
        </div>
      ) : (
        /* Desktop Unified Monaco SQL Diff Card */
        <div className="card dark-editor-card flex-1 min-h-0 flex flex-col overflow-hidden p-0">
          <div className="h-9 px-3.5 border-b border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.02] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <Database size={13} weight="duotone" className="text-zinc-400" />
                Original SQL
              </span>
              <button 
                onClick={() => copyToClipboard(displayOriginal, setCopiedOriginal)} 
                className="btn-terminal"
              >
                <AnimatedCopyCheck copied={copiedOriginal} size={11} />
                <span>{copiedOriginal ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 text-[11px]">
              <span className="font-mono text-zinc-500 dark:text-zinc-400">
                <strong className="text-zinc-800 dark:text-zinc-200">{diffStats.similarity}%</strong> match
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <div className="flex items-center gap-1.5 font-mono font-medium">
                <span className="text-emerald-600 dark:text-emerald-400">+{diffStats.additions}</span>
                <span className="text-rose-600 dark:text-rose-400">-{diffStats.deletions}</span>
              </div>
              <span className="text-zinc-300 dark:text-zinc-700 hidden lg:inline">•</span>
              <button
                onClick={() => setIsShieldModalOpen(true)}
                className={`hidden lg:inline-flex items-center gap-1 font-medium cursor-pointer transition-colors ${
                  protectedSecrets.length > 0 ? 'text-[#ff6b00]' : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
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

            <div className="flex items-center gap-2">
              <button 
                onClick={() => copyToClipboard(displayModified, setCopiedModified)} 
                className="btn-terminal"
              >
                <AnimatedCopyCheck copied={copiedModified} size={11} />
                <span>{copiedModified ? 'Copied' : 'Copy'}</span>
              </button>
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <Database size={13} weight="duotone" className="text-[#ff6b00]" />
                Modified SQL
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 relative">
            <DiffEditor
              height="100%"
              language="sql"
              original={displayOriginal}
              modified={displayModified}
              onMount={handleEditorMount}
              loading={<EditorSkeleton label="Analyzing SQL Dialects & Schemas..." />}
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
                scrollbar: {
                  verticalScrollbarSize: 10,
                  horizontalScrollbarSize: 10
                },
                diffWordWrap: 'on',
                wordWrap: 'on',
                padding: { top: 10, bottom: 10 }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
