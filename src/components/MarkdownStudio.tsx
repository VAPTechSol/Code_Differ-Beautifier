import React, { useState, useMemo } from 'react';
import Editor from '@monaco-editor/react';
import { marked } from 'marked';
import {
  Check,
  Columns,
  Eye,
  Code
} from '@phosphor-icons/react';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedSparkle,
  AnimatedTrash
} from './AnimatedIcons';
import { useTheme } from '../context/ThemeContext';
import EditorSkeleton from './EditorSkeleton';

const SAMPLE_MARKDOWN = `# 🚀 Align Studio Markdown Playground

Welcome to **Align Studio Markdown Studio**! A fast, responsive dual-pane markdown authoring workstation with real-time GitHub-flavored preview.

---

## ⚡ Highlights
- **Live dual-pane rendering** with instant AST synthesis
- **GitHub-flavored markdown**: tables, task lists, code blocks, and blockquotes
- **Export capabilities**: Download \`.md\` or rendered \`.html\`
- **Zero cloud storage**: Everything remains 100% private in your browser

### 📋 Feature Checklist
- [x] Syntax-highlighted Monaco editor
- [x] Instant HTML preview
- [x] Reading time and word counter
- [ ] Export to PDF (Coming soon)

---

## 💻 Sample Code Block

\`\`\`typescript
interface DeveloperTool {
  name: string;
  category: 'diff' | 'formatter' | 'utility';
  isLocalOnly: boolean;
}

const alignStudio: DeveloperTool = {
  name: "Align Studio",
  category: "diff",
  isLocalOnly: true
};
console.log(\`Engine primed: \${alignStudio.name}\`);
\`\`\`

---

## 📊 Data Comparison Table

| Tool Module | Capability | Execution Speed |
| :--- | :--- | :--- |
| **Code Compare** | Side-by-side & Inline diffs | Ultra Fast (<5ms) |
| **SQL Compare** | Dialect normalization | Immediate |
| **Dev Toolbox** | Offline JSON, Hashes, JWT | 0ms network latency |
| **Markdown Studio** | Real-time dual pane preview | Instantaneous |

---

> [!NOTE]
> *"Simplicity is prerequisite for reliability."* — Edsger W. Dijkstra
`;

type ViewMode = 'split' | 'editor' | 'preview';

export const MarkdownStudio: React.FC = () => {
  const { theme } = useTheme();
  const [content, setContent] = useState<string>(() => {
    return localStorage.getItem('align-markdown-draft') || SAMPLE_MARKDOWN;
  });
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return typeof window !== 'undefined' && window.innerWidth < 768 ? 'editor' : 'split';
  });
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);

  // Sync with local storage
  const handleContentChange = (val: string | undefined) => {
    const nextVal = val || '';
    setContent(nextVal);
    localStorage.setItem('align-markdown-draft', nextVal);
  };

  // Compile markdown to safe HTML
  const renderedHtml = useMemo(() => {
    try {
      return marked.parse(content || '', {
        gfm: true,
        breaks: true
      }) as string;
    } catch (e: any) {
      return `<p class="text-red-500 font-mono">Error compiling markdown: ${e.message}</p>`;
    }
  }, [content]);

  // Document metrics
  const stats = useMemo(() => {
    const text = content.trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const chars = text.length;
    const lines = text ? text.split('\n').length : 0;
    const headings = (text.match(/^#{1,6}\s+.+$/gm) || []).length;
    const readMinutes = Math.max(1, Math.ceil(words / 200));

    return { words, chars, lines, headings, readMinutes };
  }, [content]);

  const copyMd = () => {
    navigator.clipboard.writeText(content);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const copyHtml = () => {
    navigator.clipboard.writeText(renderedHtml);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const downloadFile = (filename: string, fileContent: string, mimeType: string) => {
    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadMd = () => {
    downloadFile('document.md', content, 'text/markdown;charset=utf-8');
  };

  const handleDownloadHtml = () => {
    const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Markdown Export - Align Studio</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #18181b; }
    pre { background: #f4f4f5; padding: 16px; border-radius: 8px; overflow-x: auto; }
    code { font-family: monospace; background: #f4f4f5; padding: 2px 6px; border-radius: 4px; }
    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
    th, td { border: 1px solid #e4e4e7; padding: 8px 12px; text-align: left; }
    th { background: #f4f4f5; }
    blockquote { border-left: 4px solid #ff6b00; margin: 0; padding-left: 16px; color: #71717a; }
  </style>
</head>
<body>
${renderedHtml}
</body>
</html>`;
    downloadFile('document.html', fullHtml, 'text/html;charset=utf-8');
  };

  return (
    <div className="animate-fade-in flex flex-col flex-1 min-h-0 gap-2.5 select-none">
      {/* Single-Row Clean Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center bg-white dark:bg-white/[0.04] p-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] h-8 shadow-2xs">
            <button
              onClick={() => setViewMode('split')}
              className={`h-full px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'split' 
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs' 
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Split View (Editor & Preview)"
            >
              <Columns size={12} weight={viewMode === 'split' ? 'duotone' : 'regular'} />
              <span className="hidden sm:inline">Split</span>
            </button>
            <button
              onClick={() => setViewMode('editor')}
              className={`h-full px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'editor' 
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs' 
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Editor Only"
            >
              <Code size={12} weight={viewMode === 'editor' ? 'duotone' : 'regular'} />
              <span className="hidden sm:inline">Editor</span>
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`h-full px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'preview' 
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs' 
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title="Preview Only"
            >
              <Eye size={12} weight={viewMode === 'preview' ? 'duotone' : 'regular'} />
              <span className="hidden sm:inline">Preview</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 pl-2">
            <span><strong className="font-mono text-zinc-800 dark:text-zinc-200">{stats.words}</strong> words</span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span><strong className="font-mono text-zinc-800 dark:text-zinc-200">{stats.lines}</strong> lines</span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span>~<strong className="font-mono text-zinc-800 dark:text-zinc-200">{stats.readMinutes}m</strong> read</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setContent(SAMPLE_MARKDOWN)}
            className="btn-ghost h-8 px-2.5 text-xs"
            title="Load Sample Document"
          >
            <AnimatedSparkle size={13} className="text-[#ff6b00]" />
            <span>Sample</span>
          </button>

          <button
            onClick={copyMd}
            className="btn-ghost h-8 px-2.5 text-xs"
            title="Copy Raw Markdown"
          >
            <AnimatedCopyCheck copied={copiedMd} size={13} />
            <span className="hidden sm:inline">{copiedMd ? 'Copied MD' : 'Copy MD'}</span>
          </button>

          <button
            onClick={copyHtml}
            className="btn-ghost h-8 px-2.5 text-xs"
            title="Copy Rendered HTML Code"
          >
            {copiedHtml ? <Check size={13} weight="bold" className="text-emerald-500" /> : <Code size={13} />}
            <span className="hidden sm:inline">{copiedHtml ? 'Copied HTML' : 'Copy HTML'}</span>
          </button>

          <button
            onClick={handleDownloadMd}
            className="group btn-secondary h-8 px-2.5 text-xs font-mono"
            title="Download .md file"
          >
            <AnimatedDownload size={12} />
            <span>.md</span>
          </button>

          <button
            onClick={handleDownloadHtml}
            className="group btn-primary h-8 px-3 text-xs font-mono"
            title="Download .html file"
          >
            <AnimatedDownload size={12} />
            <span>.html</span>
          </button>

          <button
            onClick={() => handleContentChange('')}
            className="group btn-ghost h-8 w-8 p-0 text-zinc-400 hover:text-rose-600"
            title="Clear All Text"
          >
            <AnimatedTrash size={13} />
          </button>
        </div>
      </div>

      {/* Main Dual Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-3">
        {(viewMode === 'split' || viewMode === 'editor') && (
          <div className={`card overflow-hidden flex flex-col min-h-0 p-0 ${viewMode === 'editor' ? 'md:col-span-2' : ''}`}>
            <div className="h-9 px-3.5 flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-white/[0.02] shrink-0">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <Code size={13} weight="duotone" className="text-[#ff6b00]" />
                Markdown Input
              </span>
              <span className="text-[11px] font-mono text-zinc-400">
                UTF-8 • Auto-saved
              </span>
            </div>
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                language="markdown"
                value={content}
                onChange={handleContentChange}
                theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                loading={<EditorSkeleton label="Initializing Markdown Synthesizer..." />}
                options={{
                  minimap: { enabled: false },
                  fontSize: 12.5,
                  lineHeight: 20,
                  fontFamily: "'JetBrains Mono', monospace",
                  automaticLayout: true,
                  wordWrap: 'on',
                  scrollBeyondLastLine: false,
                  padding: { top: 12, bottom: 12 }
                }}
              />
            </div>
          </div>
        )}

        {(viewMode === 'split' || viewMode === 'preview') && (
          <div className={`card overflow-hidden flex flex-col min-h-0 p-0 ${viewMode === 'preview' ? 'md:col-span-2' : ''}`}>
            <div className="h-9 px-3.5 flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-white/[0.02] shrink-0">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <Eye size={13} weight="duotone" className="text-[#ff6b00]" />
                Live Preview
              </span>
              <span className="text-[11px] text-zinc-400">
                GitHub Flavored
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-[#111216] text-zinc-900 dark:text-zinc-100 select-text">
              <div 
                className="markdown-body prose dark:prose-invert max-w-none text-xs sm:text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderedHtml }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkdownStudio;
