import React, { useState, useMemo } from 'react';
import {
  Palette,
  SquareHalf,
  Gradient,
  FileSvg,
  GridFour,
  ArrowsLeftRight,
  UploadSimple,
  Check,
  X,
  PlusSquare,
  SlidersHorizontal
} from '@phosphor-icons/react';
import { DESIGN_ITEMS, type DesignToolId } from '../constants/designItems';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedSparkle,
  AnimatedTrash
} from './AnimatedIcons';

interface DesignStudioProps {
  initialTool?: DesignToolId;
  onToolChange?: (tool: DesignToolId) => void;
}

interface ColorStop {
  id: string;
  color: string;
  position: number;
}

const BRAND_PRESETS = ['#ff6b00', '#2563eb', '#10b981', '#8b5cf6', '#e11d48', '#0f172a'];

const GRADIENT_PRESETS: { name: string; type: 'linear' | 'radial' | 'conic'; angle: number; stops: Omit<ColorStop, 'id'>[] }[] = [
  { name: 'Solar Flare', type: 'linear', angle: 135, stops: [{ color: '#ff6b00', position: 0 }, { color: '#fb923c', position: 50 }, { color: '#f43f5e', position: 100 }] },
  { name: 'Hyper Ocean', type: 'linear', angle: 120, stops: [{ color: '#0ea5e9', position: 0 }, { color: '#6366f1', position: 55 }, { color: '#a855f7', position: 100 }] },
  { name: 'Emerald Silk', type: 'linear', angle: 145, stops: [{ color: '#10b981', position: 0 }, { color: '#06b6d4', position: 100 }] },
  { name: 'Obsidian Glow', type: 'radial', angle: 135, stops: [{ color: '#3f3f46', position: 0 }, { color: '#18181b', position: 65 }, { color: '#09090b', position: 100 }] },
  { name: 'Prism Spin', type: 'conic', angle: 45, stops: [{ color: '#ff6b00', position: 0 }, { color: '#ec4899', position: 35 }, { color: '#6366f1', position: 70 }, { color: '#ff6b00', position: 100 }] }
];

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <!-- Align Studio Emblem -->
  <rect x="8" y="8" width="104" height="104" rx="24" fill="#18181b"/>
  <path d="M60 22V98" stroke="#ff6b00" stroke-width="6" stroke-dasharray="6 6" stroke-linecap="round"/>
  <path d="M40 36H28C23.5817 36 20 39.5817 20 44V76C20 80.4183 23.5817 84 28 84H40" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
  <path d="M80 36H92C96.4183 36 100 39.5817 100 44V76C100 80.4183 96.4183 84 92 84H80" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
  <circle cx="60" cy="60" r="9" fill="#ff6b00" stroke="#ffffff" stroke-width="3"/>
</svg>`;

function normalizeHex(hex: string): string {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean.split('').map((c) => c + c).join('').toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toLowerCase()}`;
  }
  return '#ff6b00';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16)
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(
    a.r + (b.r - a.r) * w,
    a.g + (b.g - a.g) * w,
    a.b + (b.b - a.b) * w
  );
}

function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const [rs, gs, bs] = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function buildShadeScale(baseHex: string): { step: number; hex: string }[] {
  const norm = normalizeHex(baseHex);
  return [
    { step: 50, hex: mixHex(norm, '#ffffff', 0.92) },
    { step: 100, hex: mixHex(norm, '#ffffff', 0.82) },
    { step: 200, hex: mixHex(norm, '#ffffff', 0.65) },
    { step: 300, hex: mixHex(norm, '#ffffff', 0.45) },
    { step: 400, hex: mixHex(norm, '#ffffff', 0.22) },
    { step: 500, hex: norm },
    { step: 600, hex: mixHex(norm, '#000000', 0.16) },
    { step: 700, hex: mixHex(norm, '#000000', 0.34) },
    { step: 800, hex: mixHex(norm, '#000000', 0.52) },
    { step: 900, hex: mixHex(norm, '#000000', 0.7) },
    { step: 950, hex: mixHex(norm, '#000000', 0.84) }
  ];
}

function optimizeSvgMarkup(raw: string): string {
  return raw
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<title[\s\S]*?<\/title>/gi, '')
    .replace(/<desc[\s\S]*?<\/desc>/gi, '')
    .replace(/\s+(?:xmlns:xlink|xml:space|data-name)="[^"]*"/gi, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function svgToReactJsx(svg: string): string {
  const attrMap: Record<string, string> = {
    class: 'className',
    'stroke-width': 'strokeWidth',
    'stroke-linecap': 'strokeLinecap',
    'stroke-linejoin': 'strokeLinejoin',
    'stroke-dasharray': 'strokeDasharray',
    'stroke-dashoffset': 'strokeDashoffset',
    'stroke-opacity': 'strokeOpacity',
    'fill-rule': 'fillRule',
    'clip-rule': 'clipRule',
    'clip-path': 'clipPath',
    'fill-opacity': 'fillOpacity',
    'stop-color': 'stopColor',
    'stop-opacity': 'stopOpacity',
    'font-size': 'fontSize',
    'font-family': 'fontFamily',
    'text-anchor': 'textAnchor'
  };

  let body = optimizeSvgMarkup(svg);
  Object.entries(attrMap).forEach(([kebab, camel]) => {
    body = body.replace(new RegExp(`\\b${kebab}=`, 'g'), `${camel}=`);
  });

  return `export function CustomIcon(props: React.SVGProps<SVGSVGElement>) {\n  return (\n    ${body.replace('<svg ', '<svg {...props} ')}\n  );\n}`;
}

export default function DesignStudio({ initialTool = 'colors', onToolChange }: DesignStudioProps) {
  const [internalTool, setInternalTool] = useState<DesignToolId>(initialTool);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeTool = onToolChange ? initialTool : internalTool;

  const selectTool = (nextTool: DesignToolId) => {
    setInternalTool(nextTool);
    onToolChange?.(nextTool);
  };

  const copyValue = (text: string, key = 'main') => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // --- 1. Color & Contrast States ---
  const [brandHex, setBrandHex] = useState('#ff6b00');
  const [fgHex, setFgHex] = useState('#18181b');
  const [bgHex, setBgHex] = useState('#ffffff');
  const [tokenName, setTokenName] = useState('brand');
  const [tokenFormat, setTokenFormat] = useState<'css' | 'tailwind' | 'json'>('tailwind');

  const shadeScale = useMemo(() => buildShadeScale(brandHex), [brandHex]);
  const contrastRatio = useMemo(() => getContrastRatio(fgHex, bgHex), [fgHex, bgHex]);

  const exportedTokens = useMemo(() => {
    const cleanName = tokenName.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-') || 'brand';
    if (tokenFormat === 'css') {
      return `:root {\n${shadeScale.map((s) => `  --color-${cleanName}-${s.step}: ${s.hex};`).join('\n')}\n}`;
    }
    if (tokenFormat === 'json') {
      const obj = Object.fromEntries(shadeScale.map((s) => [String(s.step), s.hex]));
      return JSON.stringify({ [cleanName]: obj }, null, 2);
    }
    return `@theme {\n${shadeScale.map((s) => `  --color-${cleanName}-${s.step}: ${s.hex};`).join('\n')}\n}`;
  }, [shadeScale, tokenName, tokenFormat]);

  // --- 2. Shadows & Glassmorphism States ---
  const [shadowX, setShadowX] = useState(0);
  const [shadowY, setShadowY] = useState(14);
  const [shadowBlur, setShadowBlur] = useState(34);
  const [shadowSpread, setShadowSpread] = useState(-6);
  const [shadowOpacity, setShadowOpacity] = useState(0.14);
  const [shadowColor, setShadowColor] = useState('#09090b');
  const [shadowInset, setShadowInset] = useState(false);
  const [glassEnabled, setGlassEnabled] = useState(true);
  const [glassBlur, setGlassBlur] = useState(14);
  const [glassOpacity, setGlassOpacity] = useState(0.76);
  const [cardRadius, setCardRadius] = useState(20);
  const [previewBackdrop, setPreviewBackdrop] = useState<'clean' | 'mesh' | 'dark'>('mesh');

  const shadowValue = useMemo(() => {
    const { r, g, b } = hexToRgb(shadowColor);
    const main = `${shadowInset ? 'inset ' : ''}${shadowX}px ${shadowY}px ${shadowBlur}px ${shadowSpread}px rgba(${r}, ${g}, ${b}, ${shadowOpacity.toFixed(2)})`;
    const ambient = shadowInset ? '' : `, 0 2px 6px rgba(${r}, ${g}, ${b}, ${(shadowOpacity * 0.4).toFixed(2)})`;
    return `${main}${ambient}`;
  }, [shadowX, shadowY, shadowBlur, shadowSpread, shadowColor, shadowOpacity, shadowInset]);

  const shadowCssSnippet = useMemo(() => {
    const lines = [
      `border-radius: ${cardRadius}px;`,
      `box-shadow: ${shadowValue};`
    ];
    if (glassEnabled) {
      lines.push(
        `background: rgba(255, 255, 255, ${glassOpacity.toFixed(2)});`,
        `backdrop-filter: blur(${glassBlur}px);`,
        `-webkit-backdrop-filter: blur(${glassBlur}px);`,
        `border: 1px solid rgba(255, 255, 255, 0.45);`
      );
    }
    return lines.join('\n');
  }, [cardRadius, shadowValue, glassEnabled, glassOpacity, glassBlur]);

  // --- 3. Gradient Builder States ---
  const [gradType, setGradType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [stops, setStops] = useState<ColorStop[]>([
    { id: 's1', color: '#ff6b00', position: 0 },
    { id: 's2', color: '#fb923c', position: 50 },
    { id: 's3', color: '#f43f5e', position: 100 }
  ]);

  const sortedStops = useMemo(() => [...stops].sort((a, b) => a.position - b.position), [stops]);

  const gradientCssValue = useMemo(() => {
    const stopList = sortedStops.map((s) => `${normalizeHex(s.color)} ${s.position}%`).join(', ');
    if (gradType === 'radial') return `radial-gradient(circle at center, ${stopList})`;
    if (gradType === 'conic') return `conic-gradient(from ${gradAngle}deg at 50% 50%, ${stopList})`;
    return `linear-gradient(${gradAngle}deg, ${stopList})`;
  }, [gradType, gradAngle, sortedStops]);

  const tailwindGradientClass = useMemo(() => {
    return `bg-[${gradientCssValue.replace(/,\s+/g, ',').replace(/\s+/g, '_')}]`;
  }, [gradientCssValue]);

  const addStop = () => {
    if (stops.length >= 6) return;
    setStops((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, color: '#6366f1', position: 50 }
    ]);
  };

  const updateStop = (id: string, patch: Partial<ColorStop>) => {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeStop = (id: string) => {
    if (stops.length <= 2) return;
    setStops((prev) => prev.filter((s) => s.id !== id));
  };

  // --- 4. SVG Studio States ---
  const [svgInput, setSvgInput] = useState(SAMPLE_SVG);
  const [svgCanvasBg, setSvgCanvasBg] = useState<'checker' | 'light' | 'dark'>('checker');
  const [svgOutputTab, setSvgOutputTab] = useState<'optimized' | 'jsx' | 'datauri'>('optimized');

  const optimizedSvg = useMemo(() => optimizeSvgMarkup(svgInput), [svgInput]);
  const jsxSvg = useMemo(() => (svgInput.trim() ? svgToReactJsx(svgInput) : ''), [svgInput]);
  const svgDataUri = useMemo(() => {
    if (!optimizedSvg) return '';
    return `url("data:image/svg+xml,${encodeURIComponent(optimizedSvg)}")`;
  }, [optimizedSvg]);

  const svgBytes = useMemo(() => {
    const rawSize = new Blob([svgInput]).size;
    const optSize = new Blob([optimizedSvg]).size;
    const savedPct = rawSize > 0 ? Math.max(0, Math.round(((rawSize - optSize) / rawSize) * 100)) : 0;
    return { rawSize, optSize, savedPct };
  }, [svgInput, optimizedSvg]);

  const safeSvgPreview = useMemo(() => {
    if (!optimizedSvg || !optimizedSvg.toLowerCase().includes('<svg')) return '';
    // Strip script tags and inline event handlers before live DOM preview
    return optimizedSvg
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  }, [optimizedSvg]);

  const handleSvgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') setSvgInput(ev.target.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const downloadOptimizedSvg = () => {
    if (!optimizedSvg) return;
    const blob = new Blob([optimizedSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'optimized-icon.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- 5. Layout & Fluid Typography States ---
  const [layoutMode, setLayoutMode] = useState<'flex' | 'grid'>('grid');
  const [gridCols, setGridCols] = useState(3);
  const [flexDir, setFlexDir] = useState<'row' | 'column'>('row');
  const [justifyContent, setJustifyContent] = useState<'flex-start' | 'center' | 'space-between'>('space-between');
  const [alignItems, setAlignItems] = useState<'stretch' | 'center' | 'flex-start'>('center');
  const [layoutGap, setLayoutGap] = useState(12);
  const [itemCount, setItemCount] = useState(6);

  const [minFontPx, setMinFontPx] = useState(16);
  const [maxFontPx, setMaxFontPx] = useState(28);
  const [minVpPx, setMinVpPx] = useState(375);
  const [maxVpPx, setMaxVpPx] = useState(1280);

  const fluidClampCss = useMemo(() => {
    const spanVp = Math.max(1, maxVpPx - minVpPx);
    const slope = ((maxFontPx - minFontPx) / spanVp) * 100;
    const interceptRem = (minFontPx - (slope / 100) * minVpPx) / 16;
    const minRem = (minFontPx / 16).toFixed(3).replace(/\.?0+$/, '');
    const maxRem = (maxFontPx / 16).toFixed(3).replace(/\.?0+$/, '');
    const sign = interceptRem >= 0 ? '+' : '-';
    return `clamp(${minRem}rem, ${Math.abs(interceptRem).toFixed(3)}rem ${sign} ${slope.toFixed(2)}vw, ${maxRem}rem)`;
  }, [minFontPx, maxFontPx, minVpPx, maxVpPx]);

  const layoutCodeOutput = useMemo(() => {
    if (layoutMode === 'grid') {
      const twCols = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[gridCols] || `grid-cols-[repeat(${gridCols},minmax(0,1fr))]`;
      return {
        css: `display: grid;\ngrid-template-columns: repeat(${gridCols}, minmax(0, 1fr));\ngap: ${layoutGap}px;\nalign-items: ${alignItems};`,
        tailwind: `grid ${twCols} gap-[${layoutGap}px] ${alignItems === 'center' ? 'items-center' : alignItems === 'flex-start' ? 'items-start' : 'items-stretch'}`
      };
    }
    return {
      css: `display: flex;\nflex-direction: ${flexDir};\njustify-content: ${justifyContent};\nalign-items: ${alignItems};\ngap: ${layoutGap}px;`,
      tailwind: `flex ${flexDir === 'column' ? 'flex-col' : 'flex-row'} ${
        justifyContent === 'center' ? 'justify-center' : justifyContent === 'space-between' ? 'justify-between' : 'justify-start'
      } ${alignItems === 'center' ? 'items-center' : alignItems === 'flex-start' ? 'items-start' : 'items-stretch'} gap-[${layoutGap}px]`
    };
  }, [layoutMode, gridCols, flexDir, justifyContent, alignItems, layoutGap]);

  const activeMeta = DESIGN_ITEMS.find((t) => t.id === activeTool) || DESIGN_ITEMS[0];

  return (
    <div className="flex flex-col h-full gap-3 animate-fade-in">
      {/* Compact Header & Tool Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 max-w-full">
          {DESIGN_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTool === item.id;
            return (
              <button
                key={item.id}
                onClick={() => selectTool(item.id)}
                className={`h-8 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs'
                    : 'bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-white/20'
                }`}
              >
                <Icon size={13} weight={isActive ? 'duotone' : 'regular'} className={isActive ? 'text-[#ff6b00]' : ''} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <SlidersHorizontal size={13} weight="duotone" className="text-[#ff6b00]" />
          <span>{activeMeta.description}</span>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
        {/* 1. COLORS & WCAG CONTRAST */}
        {activeTool === 'colors' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Left: Brand Scale Generator */}
            <div className="lg:col-span-7 card p-4 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Palette size={16} weight="duotone" className="text-[#ff6b00]" />
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Tailwind Shade Scale</h2>
                </div>
                <div className="flex items-center gap-1.5">
                  {BRAND_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => setBrandHex(hex)}
                      className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                        normalizeHex(brandHex) === hex ? 'ring-2 ring-[#ff6b00] ring-offset-1 border-white' : 'border-zinc-300 dark:border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                      title={`Use ${hex}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-2 bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.1] rounded-lg px-2.5 py-1.5 cursor-pointer">
                  <input
                    type="color"
                    value={normalizeHex(brandHex)}
                    onChange={(e) => setBrandHex(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={brandHex}
                    onChange={(e) => setBrandHex(e.target.value)}
                    className="w-20 text-xs font-mono bg-transparent outline-none text-zinc-800 dark:text-zinc-100"
                    placeholder="#ff6b00"
                  />
                </label>

                <input
                  type="text"
                  value={tokenName}
                  onChange={(e) => setTokenName(e.target.value)}
                  className="h-9 px-3 text-xs font-mono rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.04] outline-none focus:border-[#ff6b00] w-32"
                  placeholder="token name"
                />

                <div className="ml-auto flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.08]">
                  {(['tailwind', 'css', 'json'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setTokenFormat(fmt)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium uppercase cursor-pointer ${
                        tokenFormat === fmt ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* 11-step Swatch Strip */}
              <div className="grid grid-cols-3 sm:grid-cols-6 xl:grid-cols-11 gap-1.5">
                {shadeScale.map((s) => (
                  <button
                    key={s.step}
                    onClick={() => copyValue(s.hex, `shade-${s.step}`)}
                    className="group flex flex-col rounded-xl overflow-hidden border border-zinc-200/80 dark:border-white/[0.08] bg-white dark:bg-white/[0.02] hover:border-[#ff6b00] transition-all text-left cursor-pointer"
                    title={`Copy ${s.hex}`}
                  >
                    <div className="h-12 w-full flex items-center justify-center" style={{ backgroundColor: s.hex }}>
                      {copiedKey === `shade-${s.step}` && (
                        <span className="bg-black/60 text-white rounded-full p-1">
                          <Check size={11} weight="bold" />
                        </span>
                      )}
                    </div>
                    <div className="p-1.5">
                      <span className="text-[10px] font-semibold block text-zinc-700 dark:text-zinc-200">{s.step}</span>
                      <span className="text-[10px] font-mono text-zinc-400 block truncate">{s.hex}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="card dark-editor-card overflow-hidden p-0">
                <div className="h-8 px-3 dark-terminal-header flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-500">Generated Design Tokens</span>
                  <button onClick={() => copyValue(exportedTokens, 'tokens')} className="btn-terminal">
                    <AnimatedCopyCheck copied={copiedKey === 'tokens'} size={11} />
                    <span>{copiedKey === 'tokens' ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>
                <pre className="p-3 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto leading-relaxed max-h-44 select-text">
                  {exportedTokens}
                </pre>
              </div>
            </div>

            {/* Right: WCAG Contrast Checker */}
            <div className="lg:col-span-5 card p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">WCAG 2.1 Contrast Checker</h2>
                <button
                  onClick={() => {
                    const tmp = fgHex;
                    setFgHex(bgHex);
                    setBgHex(tmp);
                  }}
                  className="btn-ghost h-7 px-2 text-xs"
                  title="Swap Foreground & Background"
                >
                  <ArrowsLeftRight size={13} />
                  <span>Swap</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08]">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1.5">Foreground Text</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHex(fgHex)}
                      onChange={(e) => setFgHex(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={fgHex}
                      onChange={(e) => setFgHex(e.target.value)}
                      className="w-full text-xs font-mono bg-transparent outline-none text-zinc-800 dark:text-zinc-100"
                    />
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08]">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1.5">Background Surface</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHex(bgHex)}
                      onChange={(e) => setBgHex(e.target.value)}
                      className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={bgHex}
                      onChange={(e) => setBgHex(e.target.value)}
                      className="w-full text-xs font-mono bg-transparent outline-none text-zinc-800 dark:text-zinc-100"
                    />
                  </div>
                </div>
              </div>

              {/* Live Typography Preview Card */}
              <div
                className="p-5 rounded-xl border border-zinc-200 dark:border-white/[0.1] flex flex-col gap-1.5 transition-colors"
                style={{ backgroundColor: normalizeHex(bgHex), color: normalizeHex(fgHex) }}
              >
                <span className="text-lg font-bold tracking-tight">Heading Sample (18px+ Bold)</span>
                <p className="text-xs leading-relaxed opacity-95">
                  Clean UI typography should maintain high legibility across light and dark workspaces without eye strain.
                </p>
              </div>

              {/* Contrast Telemetry & Badges */}
              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-zinc-500 block">Contrast Ratio</span>
                  <span className="text-2xl font-mono font-bold text-zinc-900 dark:text-white">
                    {contrastRatio.toFixed(2)} : 1
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    contrastRatio >= 7
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : contrastRatio >= 4.5
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {contrastRatio >= 7 ? 'Excellent (AAA)' : contrastRatio >= 4.5 ? 'Good (AA)' : contrastRatio >= 3 ? 'Large Text Only' : 'Fails WCAG'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: 'Normal AA (4.5:1)', pass: contrastRatio >= 4.5 },
                  { label: 'Normal AAA (7.0:1)', pass: contrastRatio >= 7 },
                  { label: 'Large AA (3.0:1)', pass: contrastRatio >= 3 },
                  { label: 'UI / Icons (3.0:1)', pass: contrastRatio >= 3 }
                ].map((rule) => (
                  <div
                    key={rule.label}
                    className={`px-3 py-2 rounded-lg border flex items-center justify-between ${
                      rule.pass
                        ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-500/5 border-rose-500/20 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    <span className="font-medium">{rule.label}</span>
                    {rule.pass ? <Check size={13} weight="bold" /> : <X size={13} weight="bold" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. SHADOWS & GLASSMORPHISM */}
        {activeTool === 'shadows' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            <div className="lg:col-span-5 card p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SquareHalf size={16} weight="duotone" className="text-[#ff6b00]" />
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Elevation & Glass Controls</h2>
                </div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={glassEnabled}
                    onChange={(e) => setGlassEnabled(e.target.checked)}
                    className="accent-[#ff6b00]"
                  />
                  <span>Glass Effect</span>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { label: 'Offset X', val: shadowX, min: -40, max: 40, unit: 'px', set: setShadowX },
                  { label: 'Offset Y', val: shadowY, min: -40, max: 60, unit: 'px', set: setShadowY },
                  { label: 'Blur Radius', val: shadowBlur, min: 0, max: 90, unit: 'px', set: setShadowBlur },
                  { label: 'Spread', val: shadowSpread, min: -25, max: 25, unit: 'px', set: setShadowSpread },
                  { label: 'Corner Radius', val: cardRadius, min: 0, max: 40, unit: 'px', set: setCardRadius },
                  { label: 'Shadow Alpha', val: Math.round(shadowOpacity * 100), min: 2, max: 60, unit: '%', set: (n: number) => setShadowOpacity(n / 100) }
                ].map((ctrl) => (
                  <div key={ctrl.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">{ctrl.label}</span>
                      <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200">{ctrl.val}{ctrl.unit}</span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      value={ctrl.val}
                      onChange={(e) => ctrl.set(Number(e.target.value))}
                      className="accent-[#ff6b00] h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              {glassEnabled && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-200/80 dark:border-white/[0.07] text-xs">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Backdrop Blur</span>
                      <span className="font-mono font-medium">{glassBlur}px</span>
                    </div>
                    <input type="range" min={0} max={32} value={glassBlur} onChange={(e) => setGlassBlur(Number(e.target.value))} className="accent-[#ff6b00] h-1.5 cursor-pointer" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-500">Surface Alpha</span>
                      <span className="font-mono font-medium">{Math.round(glassOpacity * 100)}%</span>
                    </div>
                    <input type="range" min={10} max={95} value={Math.round(glassOpacity * 100)} onChange={(e) => setGlassOpacity(Number(e.target.value) / 100)} className="accent-[#ff6b00] h-1.5 cursor-pointer" />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-zinc-200/80 dark:border-white/[0.07] text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="color" value={normalizeHex(shadowColor)} onChange={(e) => setShadowColor(e.target.value)} className="w-6 h-6 rounded border-0 bg-transparent p-0" />
                  <span className="font-mono text-zinc-600 dark:text-zinc-300">Shadow Color ({shadowColor})</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={shadowInset} onChange={(e) => setShadowInset(e.target.checked)} className="accent-[#ff6b00]" />
                  <span>Inset</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-3.5">
              <div className="card p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Live Surface Preview</span>
                  <div className="flex items-center gap-1 bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
                    {(['mesh', 'clean', 'dark'] as const).map((bg) => (
                      <button
                        key={bg}
                        onClick={() => setPreviewBackdrop(bg)}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize cursor-pointer ${
                          previewBackdrop === bg ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`h-56 rounded-xl flex items-center justify-center p-6 transition-all ${
                    previewBackdrop === 'dark'
                      ? 'bg-zinc-950'
                      : previewBackdrop === 'clean'
                      ? 'bg-zinc-50 border border-zinc-200/80'
                      : 'bg-gradient-to-br from-orange-100 via-rose-50 to-indigo-100 dark:from-[#ff6b00]/25 dark:via-zinc-900 dark:to-indigo-950/60'
                  }`}
                >
                  <div
                    className="w-full max-w-xs p-5 transition-all"
                    style={{
                      borderRadius: `${cardRadius}px`,
                      boxShadow: shadowValue,
                      background: glassEnabled ? `rgba(255, 255, 255, ${glassOpacity})` : '#ffffff',
                      backdropFilter: glassEnabled ? `blur(${glassBlur}px)` : undefined,
                      border: glassEnabled ? '1px solid rgba(255, 255, 255, 0.45)' : '1px solid rgba(228, 228, 231, 0.9)'
                    }}
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <div className="w-7 h-7 rounded-lg bg-[#ff6b00] flex items-center justify-center text-white">
                        <AnimatedSparkle size={14} />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-zinc-900 block">Glass Surface Card</span>
                        <span className="text-[10px] text-zinc-500 block">Elevation & Blur Preview</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-zinc-600 leading-relaxed">
                      Adjust sliders on the left to dial in soft SaaS depth and translucent layers.
                    </p>
                  </div>
                </div>
              </div>

              <div className="card dark-editor-card overflow-hidden p-0">
                <div className="h-8 px-3 dark-terminal-header flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-500">Generated CSS</span>
                  <button onClick={() => copyValue(shadowCssSnippet, 'shadow-css')} className="btn-terminal">
                    <AnimatedCopyCheck copied={copiedKey === 'shadow-css'} size={11} />
                    <span>{copiedKey === 'shadow-css' ? 'Copied' : 'Copy CSS'}</span>
                  </button>
                </div>
                <pre className="p-3 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto leading-relaxed select-text">
                  {shadowCssSnippet}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* 3. GRADIENT BUILDER */}
        {activeTool === 'gradients' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            <div className="lg:col-span-5 card p-4 flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gradient size={16} weight="duotone" className="text-[#ff6b00]" />
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">CSS Gradient Studio</h2>
                </div>
                <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
                  {(['linear', 'radial', 'conic'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setGradType(t)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize cursor-pointer ${
                        gradType === t ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {gradType !== 'radial' && (
                <div className="flex flex-col gap-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Angle</span>
                    <span className="font-mono font-medium">{gradAngle}deg</span>
                  </div>
                  <input type="range" min={0} max={360} value={gradAngle} onChange={(e) => setGradAngle(Number(e.target.value))} className="accent-[#ff6b00] h-1.5 cursor-pointer" />
                </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300">Color Stops ({stops.length}/6)</span>
                  <button onClick={addStop} disabled={stops.length >= 6} className="btn-secondary h-7 px-2 text-[11px]">
                    <PlusSquare size={12} />
                    <span>Add Stop</span>
                  </button>
                </div>

                {stops.map((stop) => (
                  <div key={stop.id} className="flex items-center gap-2 p-2 rounded-lg bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08]">
                    <input
                      type="color"
                      value={normalizeHex(stop.color)}
                      onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                      className="w-6 h-6 rounded border-0 bg-transparent p-0 cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={stop.color}
                      onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                      className="w-16 text-[11px] font-mono bg-transparent outline-none"
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={stop.position}
                      onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
                      className="flex-1 accent-[#ff6b00] h-1.5 cursor-pointer"
                    />
                    <span className="text-[11px] font-mono w-8 text-right text-zinc-500">{stop.position}%</span>
                    <button
                      onClick={() => removeStop(stop.id)}
                      disabled={stops.length <= 2}
                      className="p-1 text-zinc-400 hover:text-rose-500 disabled:opacity-30 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-zinc-200/80 dark:border-white/[0.07]">
                <span className="text-[11px] font-medium text-zinc-400 block mb-2">Curated Presets</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {GRADIENT_PRESETS.map((p) => {
                    const bg = p.type === 'radial'
                      ? `radial-gradient(circle, ${p.stops.map((s) => `${s.color} ${s.position}%`).join(', ')})`
                      : p.type === 'conic'
                      ? `conic-gradient(from ${p.angle}deg, ${p.stops.map((s) => `${s.color} ${s.position}%`).join(', ')})`
                      : `linear-gradient(${p.angle}deg, ${p.stops.map((s) => `${s.color} ${s.position}%`).join(', ')})`;
                    return (
                      <button
                        key={p.name}
                        onClick={() => {
                          setGradType(p.type);
                          setGradAngle(p.angle);
                          setStops(p.stops.map((s, idx) => ({ ...s, id: `p-${idx}-${Date.now()}` })));
                        }}
                        className="flex items-center gap-2 p-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] hover:border-[#ff6b00] text-left cursor-pointer"
                      >
                        <span className="w-5 h-5 rounded-md shrink-0" style={{ background: bg }} />
                        <span className="text-[11px] font-medium truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-3.5">
              <div className="card p-2 overflow-hidden">
                <div className="h-60 rounded-xl w-full transition-all shadow-inner" style={{ background: gradientCssValue }} />
              </div>

              <div className="card dark-editor-card overflow-hidden p-0">
                <div className="h-8 px-3 dark-terminal-header flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-500">CSS & Tailwind Arbitrary Class</span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => copyValue(`background: ${gradientCssValue};`, 'grad-css')} className="btn-terminal">
                      <AnimatedCopyCheck copied={copiedKey === 'grad-css'} size={11} />
                      <span>{copiedKey === 'grad-css' ? 'Copied CSS' : 'Copy CSS'}</span>
                    </button>
                    <button onClick={() => copyValue(tailwindGradientClass, 'grad-tw')} className="btn-terminal">
                      <AnimatedCopyCheck copied={copiedKey === 'grad-tw'} size={11} />
                      <span>{copiedKey === 'grad-tw' ? 'Copied TW' : 'Copy Tailwind'}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto leading-relaxed select-text">
                  {`background: ${gradientCssValue};\n\n/* Tailwind */\nclassName="${tailwindGradientClass}"`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* 4. SVG OPTIMIZER & REACT JSX */}
        {activeTool === 'svg' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            <div className="lg:col-span-6 card dark-editor-card overflow-hidden p-0 flex flex-col">
              <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5">
                  <FileSvg size={14} weight="duotone" className="text-[#ff6b00]" />
                  Raw SVG Markup
                </span>
                <div className="flex items-center gap-1">
                  <label className="btn-terminal cursor-pointer">
                    <UploadSimple size={11} />
                    <span>Upload .svg</span>
                    <input type="file" accept=".svg,image/svg+xml" onChange={handleSvgUpload} className="hidden" />
                  </label>
                  <button onClick={() => setSvgInput(SAMPLE_SVG)} className="btn-terminal">Sample</button>
                  <button onClick={() => setSvgInput('')} className="group btn-terminal text-rose-500">
                    <AnimatedTrash size={11} />
                  </button>
                </div>
              </div>
              <textarea
                value={svgInput}
                onChange={(e) => setSvgInput(e.target.value)}
                placeholder="Paste raw <svg>...</svg> markup here..."
                rows={14}
                className="flex-1 p-3.5 font-mono text-xs bg-transparent outline-none resize-none text-zinc-800 dark:text-zinc-200 leading-relaxed select-text"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col gap-3.5">
              <div className="card p-3.5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">SVG Canvas</span>
                    <span className="font-mono text-[11px] text-zinc-400">
                      {svgBytes.rawSize}B → <strong className="text-emerald-600 dark:text-emerald-400">{svgBytes.optSize}B</strong> (-{svgBytes.savedPct}%)
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
                    {(['checker', 'light', 'dark'] as const).map((bg) => (
                      <button
                        key={bg}
                        onClick={() => setSvgCanvasBg(bg)}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize cursor-pointer ${
                          svgCanvasBg === bg ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`h-44 rounded-xl border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center p-4 overflow-hidden ${
                    svgCanvasBg === 'dark'
                      ? 'bg-zinc-950'
                      : svgCanvasBg === 'light'
                      ? 'bg-white'
                      : 'bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:14px_14px] bg-zinc-50 dark:bg-[#0d0e12]'
                  }`}
                >
                  {safeSvgPreview ? (
                    <div
                      className="max-w-[140px] max-h-[140px] w-full h-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-full [&>svg]:w-auto [&>svg]:h-auto"
                      dangerouslySetInnerHTML={{ __html: safeSvgPreview }}
                    />
                  ) : (
                    <span className="text-xs text-zinc-400">Paste valid &lt;svg&gt; markup to preview</span>
                  )}
                </div>
              </div>

              <div className="card dark-editor-card overflow-hidden p-0 flex-1 flex flex-col">
                <div className="h-9 px-3 dark-terminal-header flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {([
                      { id: 'optimized', label: 'Minified SVG' },
                      { id: 'jsx', label: 'React JSX' },
                      { id: 'datauri', label: 'Data URI' }
                    ] as const).map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setSvgOutputTab(t.id)}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer ${
                          svgOutputTab === t.id ? 'bg-zinc-900 dark:bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        copyValue(
                          svgOutputTab === 'jsx' ? jsxSvg : svgOutputTab === 'datauri' ? svgDataUri : optimizedSvg,
                          'svg-out'
                        )
                      }
                      className="btn-terminal"
                    >
                      <AnimatedCopyCheck copied={copiedKey === 'svg-out'} size={11} />
                      <span>{copiedKey === 'svg-out' ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button onClick={downloadOptimizedSvg} className="group btn-terminal" title="Download optimized SVG">
                      <AnimatedDownload size={11} />
                      <span>.svg</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-auto leading-relaxed max-h-48 select-text">
                  {svgOutputTab === 'jsx' ? jsxSvg : svgOutputTab === 'datauri' ? svgDataUri : optimizedSvg}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* 5. LAYOUT & FLUID TYPOGRAPHY */}
        {activeTool === 'layout' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Flex / Grid Playground */}
            <div className="lg:col-span-7 card p-4 flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GridFour size={16} weight="duotone" className="text-[#ff6b00]" />
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Flexbox & CSS Grid Playground</h2>
                </div>
                <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
                  {(['grid', 'flex'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setLayoutMode(m)}
                      className={`px-2.5 py-0.5 rounded text-xs font-medium uppercase cursor-pointer ${
                        layoutMode === m ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {layoutMode === 'grid' ? (
                  <div className="flex flex-col gap-1">
                    <span className="text-zinc-400 text-[11px]">Columns</span>
                    <select value={gridCols} onChange={(e) => setGridCols(Number(e.target.value))} className="h-8 px-2 text-xs">
                      {[1, 2, 3, 4].map((c) => <option key={c} value={c}>{c} cols</option>)}
                    </select>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    <span className="text-zinc-400 text-[11px]">Direction</span>
                    <select value={flexDir} onChange={(e) => setFlexDir(e.target.value as 'row' | 'column')} className="h-8 px-2 text-xs">
                      <option value="row">row</option>
                      <option value="column">column</option>
                    </select>
                  </div>
                )}

                {layoutMode === 'flex' && (
                  <div className="flex flex-col gap-1">
                    <span className="text-zinc-400 text-[11px]">Justify</span>
                    <select value={justifyContent} onChange={(e) => setJustifyContent(e.target.value as 'flex-start' | 'center' | 'space-between')} className="h-8 px-2 text-xs">
                      <option value="flex-start">start</option>
                      <option value="center">center</option>
                      <option value="space-between">between</option>
                    </select>
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <span className="text-zinc-400 text-[11px]">Align Items</span>
                  <select value={alignItems} onChange={(e) => setAlignItems(e.target.value as 'stretch' | 'center' | 'flex-start')} className="h-8 px-2 text-xs">
                    <option value="stretch">stretch</option>
                    <option value="center">center</option>
                    <option value="flex-start">start</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-zinc-400 text-[11px]">Gap ({layoutGap}px)</span>
                  <input type="range" min={4} max={32} step={4} value={layoutGap} onChange={(e) => setLayoutGap(Number(e.target.value))} className="accent-[#ff6b00] mt-2 cursor-pointer" />
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-zinc-400 text-[11px]">Items ({itemCount})</span>
                  <input type="range" min={2} max={8} value={itemCount} onChange={(e) => setItemCount(Number(e.target.value))} className="accent-[#ff6b00] mt-2 cursor-pointer" />
                </div>
              </div>

              <div
                className="min-h-[160px] p-3.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-dashed border-zinc-300 dark:border-white/[0.12]"
                style={
                  layoutMode === 'grid'
                    ? { display: 'grid', gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`, gap: `${layoutGap}px`, alignItems }
                    : { display: 'flex', flexDirection: flexDir, justifyContent, alignItems, gap: `${layoutGap}px`, flexWrap: 'wrap' }
                }
              >
                {Array.from({ length: itemCount }, (_, i) => (
                  <div
                    key={i}
                    className="px-3 py-2.5 rounded-lg bg-[#ff6b00]/12 border border-[#ff6b00]/30 text-[#ff6b00] font-mono text-xs font-semibold flex items-center justify-center min-w-[52px]"
                  >
                    0{i + 1}
                  </div>
                ))}
              </div>

              <div className="card dark-editor-card overflow-hidden p-0">
                <div className="h-8 px-3 dark-terminal-header flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-500">Layout Output</span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => copyValue(layoutCodeOutput.css, 'lay-css')} className="btn-terminal">
                      <AnimatedCopyCheck copied={copiedKey === 'lay-css'} size={11} />
                      <span>{copiedKey === 'lay-css' ? 'Copied CSS' : 'Copy CSS'}</span>
                    </button>
                    <button onClick={() => copyValue(layoutCodeOutput.tailwind, 'lay-tw')} className="btn-terminal">
                      <AnimatedCopyCheck copied={copiedKey === 'lay-tw'} size={11} />
                      <span>{copiedKey === 'lay-tw' ? 'Copied TW' : 'Copy Tailwind'}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 text-[11px] font-mono text-zinc-700 dark:text-zinc-200 overflow-x-auto leading-relaxed select-text">
                  {`${layoutCodeOutput.css}\n\n/* Tailwind */\nclassName="${layoutCodeOutput.tailwind}"`}
                </pre>
              </div>
            </div>

            {/* Right: Fluid Typography & clamp() Calculator */}
            <div className="lg:col-span-5 card p-4 flex flex-col gap-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">Fluid Typography (`clamp()`)</h2>
                <button onClick={() => copyValue(`font-size: ${fluidClampCss};`, 'clamp')} className="btn-secondary h-7 px-2.5 text-xs">
                  <AnimatedCopyCheck copied={copiedKey === 'clamp'} size={11} />
                  <span>{copiedKey === 'clamp' ? 'Copied' : 'Copy clamp()'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {[
                  { label: 'Min Font (px)', val: minFontPx, set: setMinFontPx },
                  { label: 'Max Font (px)', val: maxFontPx, set: setMaxFontPx },
                  { label: 'Min Viewport (px)', val: minVpPx, set: setMinVpPx },
                  { label: 'Max Viewport (px)', val: maxVpPx, set: setMaxVpPx }
                ].map((f) => (
                  <label key={f.label} className="flex flex-col gap-1">
                    <span className="text-zinc-500 text-[11px]">{f.label}</span>
                    <input
                      type="number"
                      value={f.val}
                      onChange={(e) => f.set(Number(e.target.value) || 0)}
                      className="h-8 px-2.5 font-mono text-xs rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.04] outline-none focus:border-[#ff6b00]"
                    />
                  </label>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-zinc-900 dark:bg-zinc-950 text-white font-mono text-xs flex items-center justify-between gap-2">
                <span className="truncate text-[#ff6b00]">font-size: {fluidClampCss};</span>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08]">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block mb-1">Live Fluid Preview</span>
                <p className="font-semibold text-zinc-900 dark:text-white leading-tight" style={{ fontSize: fluidClampCss }}>
                  Align Studio Typography
                </p>
              </div>

              <div className="flex flex-col gap-1 text-xs">
                <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">Base 16px Scale Quick Reference</span>
                {[12, 14, 16, 18, 20, 24, 30, 36].map((px) => (
                  <div key={px} className="flex items-center justify-between px-2.5 py-1 rounded-md odd:bg-zinc-50 dark:odd:bg-white/[0.02] font-mono text-[11px]">
                    <span className="text-zinc-500">{px}px</span>
                    <span className="text-zinc-800 dark:text-zinc-200">{(px / 16).toFixed(3).replace(/\.?0+$/, '')}rem</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
