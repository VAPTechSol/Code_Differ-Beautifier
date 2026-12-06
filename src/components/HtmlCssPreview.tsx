import { useState, useMemo } from 'react';
import Editor from '@monaco-editor/react';
import jsBeautify from 'js-beautify';
import {
  Browser,
  Code,
  PaintBrush,
  Eye,
  Columns,
  Monitor,
  DeviceTablet,
  DeviceMobile
} from '@phosphor-icons/react';
import { useTheme } from '../context/ThemeContext';
import EditorSkeleton from './EditorSkeleton';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedSparkle,
  AnimatedTrash
} from './AnimatedIcons';

type LayoutView = 'split' | 'code' | 'preview';
type DeviceFrame = 'desktop' | 'tablet' | 'mobile';

interface HtmlCssPreset {
  id: string;
  label: string;
  html: string;
  css: string;
}

const PRESETS: HtmlCssPreset[] = [
  {
    id: 'saas-card',
    label: 'Feature Card',
    html: `<section class="card">
  <span class="badge">New Release • v2.0</span>
  <h1>Ship pixel-perfect interfaces faster</h1>
  <p>Edit live HTML and CSS side-by-side with instant desktop, tablet, and mobile responsive previews.</p>
  <div class="metrics">
    <div class="metric">
      <strong>99.9%</strong>
      <span>Uptime</span>
    </div>
    <div class="metric">
      <strong>14ms</strong>
      <span>Render</span>
    </div>
    <div class="metric">
      <strong>Zero</strong>
      <span>Setup</span>
    </div>
  </div>
  <div class="actions">
    <button class="btn-primary">Get Started</button>
    <button class="btn-secondary">Live Docs</button>
  </div>
</section>`,
    css: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #18181b;
}

.card {
  width: 100%;
  max-width: 440px;
  background: #ffffff;
  border: 1px solid #e4e4e7;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 20px 45px -16px rgba(24, 24, 27, 0.14);
}

.badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: #ea580c;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  padding: 4px 10px;
  border-radius: 999px;
  margin-bottom: 14px;
}

h1 {
  font-size: 22px;
  line-height: 1.25;
  letter-spacing: -0.02em;
  margin-bottom: 10px;
}

p {
  font-size: 14px;
  line-height: 1.6;
  color: #52525b;
  margin-bottom: 20px;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 22px;
}

.metric {
  background: #fafafa;
  border: 1px solid #f4f4f5;
  border-radius: 12px;
  padding: 10px;
  text-align: center;
}

.metric strong {
  display: block;
  font-size: 15px;
  color: #09090b;
}

.metric span {
  font-size: 11px;
  color: #71717a;
}

.actions {
  display: flex;
  gap: 10px;
}

.btn-primary,
.btn-secondary {
  flex: 1;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.btn-primary {
  background: #ff6b00;
  color: #ffffff;
  border: none;
  box-shadow: 0 6px 18px rgba(255, 107, 0, 0.28);
}

.btn-primary:hover {
  transform: translateY(-1px);
  background: #ea580c;
}

.btn-secondary {
  background: #ffffff;
  color: #18181b;
  border: 1px solid #e4e4e7;
}

.btn-secondary:hover {
  background: #f4f4f5;
}`
  },
  {
    id: 'pricing',
    label: 'Pricing Grid',
    html: `<div class="pricing-grid">
  <div class="tier">
    <span class="tier-name">Starter</span>
    <div class="price">$0 <span>/ mo</span></div>
    <ul>
      <li>Unlimited local code diffs</li>
      <li>16 built-in Dev Utilities</li>
      <li>Offline PWA support</li>
    </ul>
    <button class="outline-btn">Current Plan</button>
  </div>
  <div class="tier featured">
    <span class="tier-name">Pro Studio</span>
    <div class="price">$19 <span>/ mo</span></div>
    <ul>
      <li>Everything in Starter</li>
      <li>Team snippet workspaces</li>
      <li>Custom design token sync</li>
    </ul>
    <button class="solid-btn">Upgrade Now</button>
  </div>
</div>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, sans-serif;
  padding: 28px;
  display: grid;
  place-items: center;
  min-height: 100vh;
}
.pricing-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  width: 100%;
  max-width: 580px;
}
.tier {
  background: #fff;
  border: 1px solid #e4e4e7;
  border-radius: 18px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tier.featured {
  border-color: #ff6b00;
  box-shadow: 0 18px 40px -15px rgba(255, 107, 0, 0.24);
}
.tier-name {
  font-size: 13px;
  font-weight: 600;
  color: #71717a;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.tier.featured .tier-name { color: #ff6b00; }
.price {
  font-size: 32px;
  font-weight: 800;
  color: #18181b;
}
.price span { font-size: 13px; font-weight: 500; color: #71717a; }
ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: #3f3f46;
  flex: 1;
}
li::before {
  content: "✓ ";
  color: #10b981;
  font-weight: 700;
}
button {
  padding: 10px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}
.outline-btn {
  background: #fafafa;
  border: 1px solid #e4e4e7;
  color: #18181b;
}
.solid-btn {
  background: #ff6b00;
  border: none;
  color: #fff;
}`
  },
  {
    id: 'bento',
    label: 'Bento Layout',
    html: `<div class="bento">
  <div class="tile wide">
    <h3>Design Tokens</h3>
    <p>Live HSL shades &amp; WCAG AA/AAA ratios.</p>
  </div>
  <div class="tile accent">
    <h3>60fps</h3>
    <p>Smooth CSS springs</p>
  </div>
  <div class="tile">
    <h3>CSS Grid</h3>
    <p>Auto-responsive tiles</p>
  </div>
  <div class="tile wide dark">
    <h3>Dark &amp; Light Ready</h3>
    <p>Preview components cleanly across viewports.</p>
  </div>
</div>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, sans-serif;
  padding: 24px;
  display: grid;
  place-items: center;
  min-height: 100vh;
}
.bento {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  width: 100%;
  max-width: 560px;
}
.tile {
  background: #ffffff;
  border: 1px solid #e4e4e7;
  border-radius: 16px;
  padding: 18px;
}
.wide { grid-column: span 2; }
.accent {
  background: linear-gradient(135deg, #ff6b00, #f43f5e);
  color: #ffffff;
  border: none;
}
.dark {
  background: #18181b;
  color: #ffffff;
  border-color: #27272a;
}
h3 { font-size: 15px; margin-bottom: 6px; }
p { font-size: 12px; opacity: 0.78; line-height: 1.5; }
@media (max-width: 520px) {
  .bento { grid-template-columns: 1fr; }
  .wide { grid-column: span 1; }
}`
  }
];

export default function HtmlCssPreview() {
  const { theme } = useTheme();
  const [htmlCode, setHtmlCode] = useState(PRESETS[0].html);
  const [cssCode, setCssCode] = useState(PRESETS[0].css);
  const [layout, setLayout] = useState<LayoutView>('split');
  const [device, setDevice] = useState<DeviceFrame>('desktop');
  const [canvasBg, setCanvasBg] = useState<'light' | 'subtle' | 'dark'>('subtle');
  const [activeEditorTab, setActiveEditorTab] = useState<'html' | 'css'>('html');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const combinedDocument = useMemo(() => {
    const bgColor = canvasBg === 'dark' ? '#09090b' : canvasBg === 'light' ? '#ffffff' : '#f4f4f5';
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    html, body { background-color: ${bgColor}; }
    ${cssCode}
  </style>
</head>
<body>
${htmlCode}
</body>
</html>`;
  }, [htmlCode, cssCode, canvasBg]);

  const copyText = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleFormatBoth = () => {
    try {
      const formattedHtml = jsBeautify.html(htmlCode, {
        indent_size: 2,
        indent_inner_html: true,
        wrap_line_length: 100
      });
      const formattedCss = jsBeautify.css(cssCode, {
        indent_size: 2,
        newline_between_rules: true
      });
      setHtmlCode(formattedHtml);
      setCssCode(formattedCss);
    } catch {
      // Preserve current editor text if beautifier encounters malformed syntax
    }
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([combinedDocument], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'align-preview.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const frameWidthClass =
    device === 'mobile'
      ? 'w-[375px] max-w-full'
      : device === 'tablet'
      ? 'w-[768px] max-w-full'
      : 'w-full';

  return (
    <div className="flex flex-col h-full gap-3 animate-fade-in">
      {/* Compact Single-Row Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* View Mode Segmented Switch */}
          <div className="flex items-center bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-lg p-0.5 h-8 shadow-2xs">
            {([
              { id: 'split', label: 'Split', icon: Columns },
              { id: 'code', label: 'HTML / CSS', icon: Code },
              { id: 'preview', label: 'Preview', icon: Eye }
            ] as const).map((tab) => {
              const Icon = tab.icon;
              const isActive = layout === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setLayout(tab.id)}
                  className={`h-full px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <Icon size={12} weight={isActive ? 'duotone' : 'regular'} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Preset Selector */}
          <div className="flex items-center gap-1">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setHtmlCode(p.html);
                  setCssCode(p.css);
                }}
                className="btn-secondary h-8 px-2.5 text-xs hidden md:inline-flex"
              >
                <AnimatedSparkle size={11} className="text-[#ff6b00]" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Controls: Viewport, Backdrop, Format, Export */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {layout !== 'code' && (
            <div className="flex items-center bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] rounded-lg p-0.5 h-8 shadow-2xs">
              {([
                { id: 'desktop', title: 'Desktop (100%)', icon: Monitor },
                { id: 'tablet', title: 'Tablet (768px)', icon: DeviceTablet },
                { id: 'mobile', title: 'Mobile (375px)', icon: DeviceMobile }
              ] as const).map((d) => {
                const Icon = d.icon;
                const isActive = device === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setDevice(d.id)}
                    title={d.title}
                    className={`h-full px-2 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                      isActive
                        ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon size={13} weight={isActive ? 'duotone' : 'regular'} />
                  </button>
                );
              })}
            </div>
          )}

          <button onClick={handleFormatBoth} className="btn-secondary h-8 px-2.5 text-xs" title="Format HTML & CSS">
            <AnimatedSparkle size={12} className="text-[#ff6b00]" />
            <span>Format</span>
          </button>

          <button onClick={() => copyText(combinedDocument, 'bundle')} className="btn-ghost h-8 px-2.5 text-xs">
            <AnimatedCopyCheck copied={copiedKey === 'bundle'} size={13} />
            <span className="hidden sm:inline">{copiedKey === 'bundle' ? 'Copied HTML' : 'Copy Bundle'}</span>
          </button>

          <button onClick={handleDownloadHtml} className="group btn-primary h-8 px-3 text-xs font-mono">
            <AnimatedDownload size={12} />
            <span>.html</span>
          </button>

          <button
            onClick={() => {
              setHtmlCode('');
              setCssCode('');
            }}
            className="group btn-ghost h-8 w-8 p-0 text-zinc-400 hover:text-rose-600"
            title="Clear HTML & CSS"
          >
            <AnimatedTrash size={13} />
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Editors Pane */}
        {(layout === 'split' || layout === 'code') && (
          <div className={`${layout === 'code' ? 'lg:col-span-12' : 'lg:col-span-6'} flex flex-col gap-3 min-h-0`}>
            {/* Compact Mobile/Narrow Switcher between HTML and CSS when stacked */}
            <div className="flex sm:hidden items-center bg-zinc-100 dark:bg-white/[0.05] p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] shrink-0">
              <button
                onClick={() => setActiveEditorTab('html')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 ${
                  activeEditorTab === 'html' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                }`}
              >
                <Code size={13} />
                <span>HTML</span>
              </button>
              <button
                onClick={() => setActiveEditorTab('css')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 ${
                  activeEditorTab === 'css' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                }`}
              >
                <PaintBrush size={13} />
                <span>CSS</span>
              </button>
            </div>

            <div className={`grid ${layout === 'code' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'} gap-3 flex-1 min-h-0`}>
              {/* HTML Editor Card */}
              <div className={`card dark-editor-card overflow-hidden flex-col p-0 min-h-[210px] ${activeEditorTab === 'css' ? 'hidden sm:flex' : 'flex'}`}>
                <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between shrink-0">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                    <Code size={13} weight="duotone" className="text-[#ff6b00]" />
                    HTML Markup
                  </span>
                  <button onClick={() => copyText(htmlCode, 'html')} className="btn-terminal">
                    <AnimatedCopyCheck copied={copiedKey === 'html'} size={11} />
                    <span>{copiedKey === 'html' ? 'Copied' : 'Copy HTML'}</span>
                  </button>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                  <Editor
                    height="100%"
                    language="html"
                    value={htmlCode}
                    onChange={(v) => setHtmlCode(v || '')}
                    theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                    loading={<EditorSkeleton label="Loading HTML Editor..." />}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 12.5,
                      wordWrap: 'on',
                      tabSize: 2,
                      padding: { top: 10 },
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace"
                    }}
                  />
                </div>
              </div>

              {/* CSS Editor Card */}
              <div className={`card dark-editor-card overflow-hidden flex-col p-0 min-h-[210px] ${activeEditorTab === 'html' ? 'hidden sm:flex' : 'flex'}`}>
                <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between shrink-0">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                    <PaintBrush size={13} weight="duotone" className="text-[#ff6b00]" />
                    CSS Stylesheet
                  </span>
                  <button onClick={() => copyText(cssCode, 'css')} className="btn-terminal">
                    <AnimatedCopyCheck copied={copiedKey === 'css'} size={11} />
                    <span>{copiedKey === 'css' ? 'Copied' : 'Copy CSS'}</span>
                  </button>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                  <Editor
                    height="100%"
                    language="css"
                    value={cssCode}
                    onChange={(v) => setCssCode(v || '')}
                    theme={theme === 'dark' ? 'vs-dark' : 'vs'}
                    loading={<EditorSkeleton label="Loading CSS Editor..." />}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 12.5,
                      wordWrap: 'on',
                      tabSize: 2,
                      padding: { top: 10 },
                      fontFamily: "'JetBrains Mono', 'Fira Code', monospace"
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Sandboxed Preview Pane */}
        {(layout === 'split' || layout === 'preview') && (
          <div className={`${layout === 'preview' ? 'lg:col-span-12' : 'lg:col-span-6'} card dark-editor-card overflow-hidden flex flex-col p-0 min-h-[300px]`}>
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between shrink-0">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <Browser size={13} weight="duotone" className="text-[#ff6b00]" />
                Live Browser Preview
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
                {(['light', 'subtle', 'dark'] as const).map((bg) => (
                  <button
                    key={bg}
                    onClick={() => setCanvasBg(bg)}
                    className={`px-2 py-0.5 rounded text-[10px] font-medium capitalize cursor-pointer ${
                      canvasBg === bg ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                    }`}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-auto p-3 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:14px_14px] bg-zinc-50 dark:bg-[#0d0e12] flex justify-center">
              <div className={`${frameWidthClass} h-full min-h-[260px] rounded-xl overflow-hidden border border-zinc-200 dark:border-white/[0.1] shadow-sm bg-white transition-all duration-200`}>
                <iframe
                  title="HTML & CSS Live Preview"
                  sandbox=""
                  srcDoc={combinedDocument}
                  className="w-full h-full border-0 block"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
