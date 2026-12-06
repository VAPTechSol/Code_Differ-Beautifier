import { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import { FlowArrow, Eye } from '@phosphor-icons/react';
import { useTheme } from '../context/ThemeContext';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedSparkle,
  AnimatedTrash
} from './AnimatedIcons';

const DIAGRAM_PRESETS: { label: string; code: string }[] = [
  {
    label: 'Flowchart',
    code: `flowchart LR
  A[Paste Code / SQL] --> B{Secret Shield}
  B -->|API Key Found| C[Mask Token Locally]
  B -->|Clean| D[Monaco Diff Engine]
  C --> D
  D --> E[Export HTML / Patch]`
  },
  {
    label: 'Sequence',
    code: `sequenceDiagram
  autonumber
  participant User
  participant AlignStudio
  participant Worker as Local Sandbox
  User->>AlignStudio: Drop Files / Paste JSON
  AlignStudio->>Worker: Normalize Keys & Format
  Worker-->>AlignStudio: Compute Word & Line Hunks
  AlignStudio-->>User: Interactive Diff + Inspector`
  },
  {
    label: 'ER Schema',
    code: `erDiagram
  USERS ||--o{ PROJECTS : owns
  PROJECTS ||--o{ DIFF_RUNS : tracks
  USERS {
    uuid id PK
    string email
  }
  DIFF_RUNS {
    uuid id PK
    string language
    int similarity
  }`
  },
  {
    label: 'State Machine',
    code: `stateDiagram-v2
  [*] --> Draft
  Draft --> Reviewing: Run Diff Check
  Reviewing --> Masked: Secrets Detected
  Masked --> Reviewing: Unmask Verified
  Reviewing --> Exported: Copy PR Notes
  Exported --> [*]`
  }
];

export default function DiagramStudio() {
  const { theme } = useTheme();
  const [code, setCode] = useState(DIAGRAM_PRESETS[0].code);
  const [svgOutput, setSvgOutput] = useState('');
  const [renderError, setRenderError] = useState('');
  const [copied, setCopied] = useState(false);
  const renderCounter = useRef(0);

  useEffect(() => {
    let active = true;
    const renderDiagram = async () => {
      if (!code.trim()) {
        setSvgOutput('');
        setRenderError('');
        return;
      }
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: theme === 'dark' ? 'dark' : 'neutral',
          securityLevel: 'strict'
        });
        renderCounter.current += 1;
        const { svg } = await mermaid.render(`align-mermaid-${renderCounter.current}`, code);
        if (active) {
          setSvgOutput(svg);
          setRenderError('');
        }
      } catch (err) {
        if (active) {
          setRenderError(err instanceof Error ? err.message : 'Invalid Mermaid syntax');
        }
      }
    };

    const timer = setTimeout(renderDiagram, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [code, theme]);

  const copySource = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadSvg = () => {
    if (!svgOutput) return;
    const blob = new Blob([svgOutput], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'align-diagram.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full gap-3 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-1.5 flex-wrap">
          {DIAGRAM_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => setCode(preset.code)}
              className="btn-secondary h-8 px-2.5 text-xs"
            >
              <AnimatedSparkle size={12} className="text-[#ff6b00]" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={copySource} className="btn-ghost h-8 px-2.5 text-xs">
            <AnimatedCopyCheck copied={copied} size={13} />
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
          <button onClick={downloadSvg} disabled={!svgOutput} className="group btn-primary h-8 px-3 text-xs">
            <AnimatedDownload size={13} />
            <span>Export SVG</span>
          </button>
          <button onClick={() => setCode('')} className="group btn-ghost h-8 w-8 p-0 text-zinc-400 hover:text-rose-600" title="Clear">
            <AnimatedTrash size={13} />
          </button>
        </div>
      </div>

      {/* Split Editor & Live SVG Canvas */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="card dark-editor-card overflow-hidden flex flex-col p-0 min-h-[260px]">
          <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between shrink-0">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
              <FlowArrow size={13} weight="duotone" className="text-[#ff6b00]" />
              Mermaid Syntax
            </span>
            <span className="text-[11px] font-mono text-zinc-400">Live Auto-Render</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Write Mermaid diagram syntax (flowchart, sequenceDiagram, erDiagram)..."
            className="flex-1 p-4 font-mono text-xs bg-transparent outline-none resize-none text-zinc-800 dark:text-zinc-200 leading-relaxed select-text"
          />
        </div>

        <div className="card dark-editor-card overflow-hidden flex flex-col p-0 min-h-[260px]">
          <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between shrink-0">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
              <Eye size={13} weight="duotone" className="text-[#ff6b00]" />
              Diagram Preview
            </span>
            {renderError ? (
              <span className="text-[11px] font-medium text-rose-500">Syntax Error</span>
            ) : (
              <span className="text-[11px] font-mono text-emerald-500">SVG Ready</span>
            )}
          </div>
          <div className="flex-1 overflow-auto p-6 bg-white dark:bg-[#111216] flex items-center justify-center">
            {renderError ? (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-mono text-rose-600 dark:text-rose-400 max-w-md">
                {renderError}
              </div>
            ) : svgOutput ? (
              <div
                className="w-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: svgOutput }}
              />
            ) : (
              <span className="text-xs text-zinc-400">Enter Mermaid syntax to preview your diagram</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
