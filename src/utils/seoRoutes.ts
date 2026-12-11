import type { ToolCategory } from '../constants/toolboxItems';
import type { DesignToolId } from '../constants/designItems';

export type AppTab =
  | 'home'
  | 'diff'
  | 'image-diff'
  | 'sql-compare'
  | 'beautifier'
  | 'markdown'
  | 'html-css'
  | 'diagrams'
  | 'design'
  | 'toolbox'
  | 'destress'
  | 'feature-request';

export interface RouteSeoEntry {
  path: string;
  tab: AppTab;
  designTool?: DesignToolId;
  toolboxTool?: ToolCategory;
  title: string;
  h1: string;
  description: string;
  keywords: string;
}

export const SEO_ROUTES: RouteSeoEntry[] = [
  {
    path: '/',
    tab: 'home',
    title: 'Align Studio — Online Code Diff, Visual Screenshot Diff, Design Studio & Dev Utilities',
    h1: 'Align Studio Code Compare & Developer Workspace',
    description:
      'Compare code, JSON, SQL, .env configs, and UI screenshots 100% locally in your browser. Includes Design Studio, HTML/CSS live preview, Mermaid diagrams, and 16 offline dev tools with Secret Shield.',
    keywords: 'code diff, online diff tool, visual image diff, design studio, html css preview, dev tools, align studio'
  },
  {
    path: '/code-compare',
    tab: 'diff',
    title: 'Code Compare & JSON Key-Sort Diff Online — Align Studio',
    h1: 'Code Compare & Semantic JSON Diff',
    description:
      'Side-by-side & unified Monaco code diff with drag-and-drop upload, semantic JSON key sorting, 1-click hunk merge, Change Inspector, HTML reports & Secret Shield.',
    keywords: 'code compare, json diff sort keys, merge diff online, monaco diff editor, secret shield'
  },
  {
    path: '/visual-diff',
    tab: 'image-diff',
    title: 'Visual Image & Screenshot Pixel Diff Online — Align Studio',
    h1: 'Visual Image & UI Screenshot Diff',
    description:
      'Compare UI mockups against live build screenshots locally using Split Slider, Side-by-Side, Onion Skin, and Canvas Pixel Diff Highlight with match percentage.',
    keywords: 'visual diff, image diff online, screenshot comparison, pixel diff qa, figma vs build compare'
  },
  {
    path: '/sql-compare',
    tab: 'sql-compare',
    title: 'SQL Query Compare & Dialect Formatter — Align Studio',
    h1: 'SQL Compare & Dialect Normalizer',
    description:
      'Compare SQL queries side-by-side with Redgate-style formatting, comment stripping, dialect casing (PostgreSQL, MySQL, T-SQL, BigQuery), and HTML SQL reports.',
    keywords: 'sql compare online, sql diff tool, sql formatter, postgresql diff, tsql compare'
  },
  {
    path: '/beautifier',
    tab: 'beautifier',
    title: 'Code Beautifier & Formatter (JS, TS, JSON, SQL, HTML, CSS) — Align Studio',
    h1: 'Multi-Language Code Beautifier & Formatter',
    description:
      'Format JavaScript, TypeScript, JSON, HTML, CSS, SQL, Python & YAML cleanly with custom indent/wrap rules and built-in Secret Shield credential masking.',
    keywords: 'code beautifier, json formatter, js beautifier, css formatter, sql beautifier'
  },
  {
    path: '/markdown-studio',
    tab: 'markdown',
    title: 'Markdown Editor & Live HTML Exporter — Align Studio',
    h1: 'Markdown Studio & Live GitHub Flavored Preview',
    description:
      'Split-pane GitHub Flavored Markdown editor with real-time HTML preview, word/read-time stats, and instant .md or .html download.',
    keywords: 'markdown editor online, markdown to html, github markdown preview'
  },
  {
    path: '/html-css-preview',
    tab: 'html-css',
    title: 'HTML & CSS Live Preview Sandbox (Desktop, Tablet, Mobile) — Align Studio',
    h1: 'HTML & CSS Responsive Live Preview',
    description:
      'Edit HTML and CSS side-by-side in Monaco with an instant sandboxed browser preview, 375px/768px/100% responsive viewports, formatter & .html bundle download.',
    keywords: 'html css live preview, online html editor, responsive viewport tester, css sandbox'
  },
  {
    path: '/mermaid-diagrams',
    tab: 'diagrams',
    title: 'Mermaid Diagram Studio & Live SVG Exporter — Align Studio',
    h1: 'Mermaid Diagram & Flowchart Studio',
    description:
      'Build Flowcharts, Sequence Diagrams, ER Schemas, and State Machines in live Mermaid syntax with Light/Dark SVG preview and instant SVG download.',
    keywords: 'mermaid live editor, flowchart generator, sequence diagram tool, er diagram svg'
  },
  // Design Studio
  {
    path: '/design-studio',
    tab: 'design',
    designTool: 'colors',
    title: 'Design Studio: Tailwind Colors, WCAG Contrast, Shadows, Gradients & SVG — Align Studio',
    h1: 'Design Studio for UI/UX Designers & Frontend Developers',
    description:
      '5 visual CSS & UI tools: 11-step Tailwind color scale + WCAG AA/AAA contrast checker, box-shadow & glassmorphism lab, gradient builder, SVG optimizer to JSX & Flex/Grid playground.',
    keywords: 'design studio, wcag contrast checker, tailwind color generator, glassmorphism css, svg optimizer jsx'
  },
  {
    path: '/colors-wcag',
    tab: 'design',
    designTool: 'colors',
    title: 'Tailwind Shade Generator & WCAG 2.1 Contrast Checker — Align Studio',
    h1: 'Tailwind Shade Scale & WCAG AA/AAA Contrast Checker',
    description:
      'Generate 50–950 Tailwind color ramps from any hex and verify WCAG 2.1 AA/AAA foreground-background contrast ratios with CSS, @theme & JSON export.',
    keywords: 'wcag contrast checker, tailwind shade generator, color accessibility tool, css color tokens'
  },
  {
    path: '/shadows-glass',
    tab: 'design',
    designTool: 'shadows',
    title: 'Box Shadow & Glassmorphism CSS Generator — Align Studio',
    h1: 'Box Shadow & Glassmorphism Studio',
    description:
      'Interactive sliders for multi-layer box-shadow depth, backdrop blur glassmorphism, corner radius & surface opacity with one-click CSS export.',
    keywords: 'box shadow generator, glassmorphism css generator, backdrop blur generator'
  },
  {
    path: '/css-gradients',
    tab: 'design',
    designTool: 'gradients',
    title: 'CSS Gradient & Tailwind Conic/Radial Builder — Align Studio',
    h1: 'CSS Linear, Radial & Conic Gradient Studio',
    description:
      'Create multi-stop linear, radial, and conic CSS gradients with presets and instant CSS background or Tailwind arbitrary class output.',
    keywords: 'css gradient generator, tailwind gradient builder, conic gradient css'
  },
  {
    path: '/svg-optimizer',
    tab: 'design',
    designTool: 'svg',
    title: 'SVG Optimizer, Live Preview & React JSX Converter — Align Studio',
    h1: 'SVG Optimizer & SVG to React JSX Converter',
    description:
      'Preview SVGs over Light, Dark or Checkerboard canvas, strip bloated metadata to shrink file size, and convert SVG markup directly to clean React JSX or Data URI.',
    keywords: 'svg optimizer online, svg to react jsx, svg data uri converter, minify svg'
  },
  {
    path: '/layout-typography',
    tab: 'design',
    designTool: 'layout',
    title: 'Flexbox/CSS Grid Playground & Fluid clamp() Typography Calculator — Align Studio',
    h1: 'Flexbox/Grid Layout Builder & Fluid Typography Calculator',
    description:
      'Interactive CSS Grid & Flexbox visual builder with CSS + Tailwind output and responsive CSS clamp() px-to-rem typography calculator.',
    keywords: 'css grid generator, flexbox playground, css clamp calculator, px to rem converter'
  },
  // Dev Toolbox
  {
    path: '/dev-toolbox',
    tab: 'toolbox',
    toolboxTool: 'json',
    title: '16 Offline Developer & QA Utilities (JSON, .env, cURL, TS/Zod, JWT) — Align Studio',
    h1: 'Offline Developer & QA Toolbox (16 Utilities)',
    description:
      '16 client-side utilities: .env Compare, cURL Converter, JSON to TS/Zod & Mock Data, Regex Lab, JWT Inspector, UUID/ULID, Unix Timestamp, Cron Parser, Base64, Gzip & SHA Hash.',
    keywords: 'developer toolbox, offline dev tools, json formatter, jwt decoder, curl converter'
  },
  {
    path: '/env-compare',
    tab: 'toolbox',
    toolboxTool: 'env',
    title: '.env File Compare & Secret Masking Diff Tool — Align Studio',
    h1: '.env & Environment Config Compare',
    description:
      'Compare local, staging, and production .env files to spot changed, added, and missing keys with automatic Secret Shield token masking.',
    keywords: 'env diff online, compare dotenv files, env compare secret mask'
  },
  {
    path: '/curl-converter',
    tab: 'toolbox',
    toolboxTool: 'curl',
    title: 'cURL to Fetch, Axios & Python Requests Converter — Align Studio',
    h1: 'cURL Command Converter & HTTP Status Reference',
    description:
      'Convert cURL commands cleanly into JavaScript fetch(), Axios, or Python requests code with searchable HTTP status code reference.',
    keywords: 'curl to fetch, curl to axios, curl to python, http status codes reference'
  },
  {
    path: '/json-ts-zod',
    tab: 'toolbox',
    toolboxTool: 'schema',
    title: 'JSON to TypeScript & Zod Schema + Mock Data Generator — Align Studio',
    h1: 'JSON to TypeScript / Zod & Mock JSON/CSV Generator',
    description:
      'Infer strict TypeScript interfaces and Zod validation schemas from sample JSON, or generate realistic mock user datasets in JSON or CSV.',
    keywords: 'json to typescript, json to zod schema, mock json generator, mock csv data generator'
  },
  {
    path: '/json-formatter',
    tab: 'toolbox',
    toolboxTool: 'json',
    title: 'JSON Formatter, Validator & Minifier Online — Align Studio',
    h1: 'JSON Formatter & Validator',
    description: 'Validate, pretty-print, and minify JSON payloads 100% locally in your browser.',
    keywords: 'json formatter, json validator, minify json online'
  },
  {
    path: '/regex-tester',
    tab: 'toolbox',
    toolboxTool: 'regex',
    title: 'Regex Tester & Capture Group Debugger — Align Studio',
    h1: 'Live Regex Tester & Cheatsheet',
    description: 'Test regular expressions with real-time match highlighting, flags, capture groups, and common pattern presets.',
    keywords: 'regex tester, regexp debugger, regex capture groups'
  },
  {
    path: '/uuid-generator',
    tab: 'toolbox',
    toolboxTool: 'uuid',
    title: 'UUID v4, ULID & Hex Token Generator — Align Studio',
    h1: 'Bulk UUID v4, ULID & Random Token Generator',
    description: 'Generate bulk cryptographic UUID v4, ULIDs, and 32-char hex tokens locally with uppercase and hyphen toggles.',
    keywords: 'uuid generator, ulid generator, random hex token generator'
  },
  {
    path: '/timestamp-converter',
    tab: 'toolbox',
    toolboxTool: 'timestamp',
    title: 'Unix Epoch Timestamp ↔ ISO 8601 Date Converter — Align Studio',
    h1: 'Unix Timestamp & ISO Date Converter',
    description: 'Convert Unix timestamps (seconds & milliseconds) to UTC, ISO 8601, local time, and relative offsets.',
    keywords: 'unix timestamp converter, epoch converter, iso 8601 date tool'
  },
  {
    path: '/cron-parser',
    tab: 'toolbox',
    toolboxTool: 'cron',
    title: 'Cron Expression Parser & Next Schedule Simulator — Align Studio',
    h1: 'Human-Readable Cron Expression Parser',
    description: 'Explain 5-field crontab schedules in plain English and preview upcoming execution dates and times.',
    keywords: 'cron expression parser, crontab explainer, cron schedule next runs'
  },
  {
    path: '/jwt-inspector',
    tab: 'toolbox',
    toolboxTool: 'jwt',
    title: 'Offline JWT Token Decoder & Claims Inspector — Align Studio',
    h1: 'JWT Header & Payload Inspector',
    description: 'Decode JSON Web Tokens (JWT) completely offline to inspect header, payload claims, and expiration safely.',
    keywords: 'jwt decoder offline, inspect jwt token, decode jwt safely'
  },
  {
    path: '/base64',
    tab: 'toolbox',
    toolboxTool: 'base64',
    title: 'UTF-8 Base64 Encoder & Decoder — Align Studio',
    h1: 'UTF-8 Safe Base64 Encoder / Decoder',
    description: 'Encode and decode UTF-8 text and Base64 strings locally in your browser.',
    keywords: 'base64 encode decode, utf8 base64 tool'
  },
  {
    path: '/url-encoder',
    tab: 'toolbox',
    toolboxTool: 'url',
    title: 'URL & URI Component Encoder / Decoder — Align Studio',
    h1: 'URL Encode & Decode Tool',
    description: 'Encode and decode query strings and full URI components safely offline.',
    keywords: 'url encoder decoder, uri encode online'
  },
  {
    path: '/case-converter',
    tab: 'toolbox',
    toolboxTool: 'case',
    title: 'Text Case Converter (camelCase, snake_case, kebab-case) — Align Studio',
    h1: 'Developer Case Converter',
    description: 'Convert strings between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, and Title Case.',
    keywords: 'case converter, snake case to camel case, kebab case converter'
  },
  {
    path: '/hash-generator',
    tab: 'toolbox',
    toolboxTool: 'hash',
    title: 'SHA-256, SHA-512 & SHA-1 Hash Generator — Align Studio',
    h1: 'Web Crypto SHA Hash Generator',
    description: 'Compute cryptographic SHA-256, SHA-512, and SHA-1 digests locally using the browser Web Crypto API.',
    keywords: 'sha256 hash generator, sha512 online, checksum tool'
  },
  {
    path: '/gzip',
    tab: 'toolbox',
    toolboxTool: 'gzip',
    title: 'Gzip & Deflate Text Compressor / Decompressor — Align Studio',
    h1: 'Gzip & Deflate Compression Studio',
    description: 'Compress and decompress strings with browser-native Gzip/Deflate into Base64 or Hex with compression ratio telemetry.',
    keywords: 'gzip compress online, gunzip base64, deflate text tool'
  },
  {
    path: '/text-tools',
    tab: 'toolbox',
    toolboxTool: 'text-tools',
    title: 'Text Line Sorter, Deduplicator & Formatter — Align Studio',
    h1: 'Text & List Utility Workbench',
    description: 'Sort lines A–Z/Z–A, remove duplicates, trim whitespace, remove empty lines, and wrap items with prefixes/suffixes.',
    keywords: 'remove duplicate lines, sort text lines, line prefix suffix tool'
  },
  {
    path: '/scratchpad',
    tab: 'toolbox',
    toolboxTool: 'scratchpad',
    title: 'Offline Auto-Saved Developer Scratchpad — Align Studio',
    h1: 'Offline Developer Notes Scratchpad',
    description: 'Local browser scratchpad that auto-saves Markdown notes, snippets, and payloads offline.',
    keywords: 'offline scratchpad, developer notepad browser'
  },
  {
    path: '/destress-zone',
    tab: 'destress',
    title: 'Developer Destress Zone — Mini-Games & Break — Align Studio',
    h1: 'Developer Destress Zone',
    description: 'Take a micro-break between code reviews with Bubble Wrap, Excuse Generator, and Legacy Bug Battler.',
    keywords: 'developer mini games, developer break zone'
  },
  {
    path: '/feature-request',
    tab: 'feature-request',
    title: 'Request a Feature — Align Studio by VAPTechSol',
    h1: 'Request a Feature or Report a Bug',
    description: 'Send feature suggestions and tool requests directly to the engineering team at VAPTechSol.',
    keywords: 'align studio feedback, vaptechsol feature request'
  }
];

export function findSeoRoute(
  tab: AppTab,
  designTool?: DesignToolId,
  toolboxTool?: ToolCategory
): RouteSeoEntry {
  if (tab === 'home') {
    return SEO_ROUTES[0];
  }
  if (tab === 'diff') {
    return SEO_ROUTES[1];
  }
  if (tab === 'design' && designTool) {
    const match = SEO_ROUTES.find((r) => r.tab === 'design' && r.designTool === designTool);
    if (match) return match;
  }
  if (tab === 'toolbox' && toolboxTool) {
    const match = SEO_ROUTES.find((r) => r.tab === 'toolbox' && r.toolboxTool === toolboxTool);
    if (match) return match;
  }
  const tabMatch = SEO_ROUTES.find((r) => r.tab === tab && r.path !== '/');
  return tabMatch || SEO_ROUTES[0];
}

export function resolveRouteFromLocation(): {
  tab: AppTab;
  designTool: DesignToolId;
  toolboxTool: ToolCategory;
} {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const queryTool = params.get('tool');
  const hashVal = window.location.hash.replace(/^#/, '');

  const candidate = queryTool ? `/${queryTool}` : hashVal ? `/${hashVal}` : pathname;
  const matched =
    SEO_ROUTES.find((r) => r.path === pathname) ||
    SEO_ROUTES.find((r) => r.path === candidate) ||
    SEO_ROUTES[0];

  return {
    tab: matched.tab,
    designTool: matched.designTool || 'colors',
    toolboxTool: matched.toolboxTool || 'json'
  };
}
