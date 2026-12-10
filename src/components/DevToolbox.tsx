import React, { useState, useEffect, useMemo } from 'react';
import { 
  Copy, 
  UploadSimple,
  SortAscending,
  SortDescending,
  Question,
  Archive,
  ArrowsInSimple,
  Clock,
  MagicWand
} from '@phosphor-icons/react';
import { TOOLBOX_ITEMS, type ToolCategory } from '../constants/toolboxItems';
import { DevExtraPanels, DEFAULT_ENV_LEFT, DEFAULT_CURL } from './DevExtraPanels';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedIcon,
  AnimatedSparkle,
  AnimatedSwap,
  AnimatedTrash
} from './AnimatedIcons';

export type { ToolCategory };

interface DevToolboxProps {
  initialTool?: ToolCategory;
  onToolChange?: (tool: ToolCategory) => void;
}

const REGEX_PRESETS = [
  { name: 'Email Address', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', flags: 'gi' },
  { name: 'URL / Web Link', pattern: 'https?:\\/\\/(?:www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b(?:[-a-zA-Z0-9()@:%_\\+.~#?&\\/=]*)', flags: 'gi' },
  { name: 'IPv4 Address', pattern: '\\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\b', flags: 'g' },
  { name: 'UUID v4', pattern: '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}', flags: 'gi' },
  { name: 'ISO 8601 Date', pattern: '\\d{4}-\\d{2}-\\d{2}(?:T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?(?:Z|[+-]\\d{2}:\\d{2})?)?', flags: 'g' },
  { name: 'Hex Color Code', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', flags: 'gi' },
  { name: 'Phone Number (Intl / US)', pattern: '(?:\\+?\\d{1,3}[-.\\s]?)?(?:\\(?\\d{3}\\)?[-.\\s]?)?\\d{3}[-.\\s]?\\d{4}', flags: 'g' },
  { name: 'HTML / XML Tag', pattern: '<(\\/?[a-zA-Z][a-zA-Z0-9]*)(?:\\s+[^>]*)?>', flags: 'g' },
  { name: 'Alphanumeric Slug', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', flags: 'i' }
];

export default function DevToolbox({ initialTool = 'json', onToolChange }: DevToolboxProps) {
  const [activeTool, setActiveTool] = useState<ToolCategory>(initialTool);
  const [inputVal, setInputVal] = useState('');
  const [outputVal, setOutputVal] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const selectTool = (nextTool: ToolCategory) => {
    setActiveTool(nextTool);
    onToolChange?.(nextTool);
  };

  // Update activeTool if initialTool changes externally (e.g. from command palette)
  useEffect(() => {
    if (initialTool) {
      setActiveTool(initialTool);
    }
  }, [initialTool]);

  // Scratchpad state
  const [scratchpad, setScratchpad] = useState(() => {
    return localStorage.getItem('align-dev-scratchpad') || '# Align Scratchpad\n- Auto-saved locally\n- Safe & offline\n';
  });

  useEffect(() => {
    localStorage.setItem('align-dev-scratchpad', scratchpad);
  }, [scratchpad]);

  // Regex Lab States
  const [regexPattern, setRegexPattern] = useState('[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}');
  const [regexFlags, setRegexFlags] = useState({ g: true, i: true, m: false, s: false });
  const [regexTestStr, setRegexTestStr] = useState(
    'Contact support at help@alignstudio.dev or hello@vaptechsol.com for questions.\nBackup email: dev-ops_team@domain.co.uk'
  );
  const [showRegexCheatsheet, setShowRegexCheatsheet] = useState(false);

  // Text & List Tools States
  const [textToolInput, setTextToolInput] = useState(
    'banana\napple\norange\napple\nbanana\ngrapes\nmango'
  );
  const [textPrefix, setTextPrefix] = useState('');
  const [textSuffix, setTextSuffix] = useState('');

  // Gzip / Compression States
  const [gzipAlgorithm, setGzipAlgorithm] = useState<'gzip' | 'deflate'>('gzip');
  const [gzipFormat, setGzipFormat] = useState<'base64' | 'hex'>('base64');
  const [gzipRawBytes, setGzipRawBytes] = useState<Uint8Array | null>(null);
  const [gzipStats, setGzipStats] = useState<{ originalSize: number; compressedSize: number; ratio: number } | null>(null);

  // UUID / Token Generator States
  const [uuidCount, setUuidCount] = useState<number>(5);
  const [uuidType, setUuidType] = useState<'uuid' | 'ulid' | 'hex32'>('uuid');
  const [uuidUppercase, setUuidUppercase] = useState(false);
  const [uuidHyphens, setUuidHyphens] = useState(true);
  const [generatedIds, setGeneratedIds] = useState<string[]>(() =>
    Array.from({ length: 5 }, () => crypto.randomUUID())
  );

  // Unix Timestamp Converter States
  const [tsInput, setTsInput] = useState<string>(() => String(Math.floor(Date.now() / 1000)));
  const [tsRefNow, setTsRefNow] = useState<number>(() => Date.now());

  // Cron Expression Parser States
  const [cronExpr, setCronExpr] = useState<string>('*/15 * * * *');
  const [envLeftText, setEnvLeftText] = useState<string>(DEFAULT_ENV_LEFT);
  const [curlCmdText, setCurlCmdText] = useState<string>(DEFAULT_CURL);

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper: Uint8Array to Base64
  const bytesToBase64 = (bytes: Uint8Array): string => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Helper: Base64 to Uint8Array
  const base64ToBytes = (base64: string): Uint8Array => {
    const cleaned = base64.trim().replace(/\s+/g, '');
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  };

  // Helper: Uint8Array to Hex
  const bytesToHex = (bytes: Uint8Array): string => {
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ');
  };

  // Helper: Hex to Uint8Array
  const hexToBytes = (hex: string): Uint8Array => {
    const clean = hex.replace(/[^0-9a-fA-F]/g, '');
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) {
      bytes[i / 2] = parseInt(clean.substring(i, i + 2), 16);
    }
    return bytes;
  };

  // 1. JSON Operations
  const formatJson = () => {
    try {
      const parsed = JSON.parse(inputVal);
      setOutputVal(JSON.stringify(parsed, null, 2));
      setStatusMsg('JSON Formatted successfully ✨');
    } catch (e: any) {
      setOutputVal(`Error: ${e.message}`);
      setStatusMsg('Invalid JSON ❌');
    }
  };

  const minifyJson = () => {
    try {
      const parsed = JSON.parse(inputVal);
      setOutputVal(JSON.stringify(parsed));
      setStatusMsg('JSON Minified ✨');
    } catch (e: any) {
      setOutputVal(`Error: ${e.message}`);
      setStatusMsg('Invalid JSON ❌');
    }
  };

  // 2. Base64 Operations
  const handleBase64Encode = () => {
    try {
      setOutputVal(btoa(unescape(encodeURIComponent(inputVal))));
      setStatusMsg('Encoded to Base64 ✨');
    } catch (e: any) {
      setOutputVal(`Error: ${e.message}`);
    }
  };

  const handleBase64Decode = () => {
    try {
      setOutputVal(decodeURIComponent(escape(atob(inputVal))));
      setStatusMsg('Decoded from Base64 ✨');
    } catch (e: any) {
      setOutputVal(`Decode Error: ${e.message}`);
    }
  };

  // 3. URL Operations
  const handleUrlEncode = () => {
    try {
      setOutputVal(encodeURIComponent(inputVal));
      setStatusMsg('URL Encoded ✨');
    } catch (e: any) {
      setOutputVal(`Error: ${e.message}`);
    }
  };

  const handleUrlDecode = () => {
    try {
      setOutputVal(decodeURIComponent(inputVal));
      setStatusMsg('URL Decoded ✨');
    } catch (e: any) {
      setOutputVal(`Error: ${e.message}`);
    }
  };

  // 4. Case Converter
  const convertCase = (type: string) => {
    if (!inputVal) return;
    let res = '';
    const words = inputVal.trim().split(/[\s_\-]+/);

    switch (type) {
      case 'camel':
        res = words.map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
        break;
      case 'snake':
        res = words.map(w => w.toLowerCase()).join('_');
        break;
      case 'kebab':
        res = words.map(w => w.toLowerCase()).join('-');
        break;
      case 'pascal':
        res = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
        break;
      case 'constant':
        res = words.map(w => w.toUpperCase()).join('_');
        break;
      case 'title':
        res = words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
        break;
      case 'upper':
        res = inputVal.toUpperCase();
        break;
      case 'lower':
        res = inputVal.toLowerCase();
        break;
    }
    setOutputVal(res);
    setStatusMsg(`Converted to ${type} ✨`);
  };

  // 5. Hash Generation
  const generateHash = async (algorithm: 'SHA-1' | 'SHA-256' | 'SHA-512') => {
    try {
      const msgBuffer = new TextEncoder().encode(inputVal);
      const hashBuffer = await crypto.subtle.digest(algorithm, msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      setOutputVal(hashHex);
      setStatusMsg(`${algorithm} Generated ✨`);
    } catch (e: any) {
      setOutputVal(`Hash Error: ${e.message}`);
    }
  };

  // 6. JWT Decoder
  const decodeJwt = () => {
    try {
      const parts = inputVal.trim().split('.');
      if (parts.length < 2) {
        throw new Error('Invalid JWT: must contain at least Header and Payload parts separated by dots.');
      }
      const header = JSON.parse(atob(parts[0]));
      const payload = JSON.parse(atob(parts[1]));
      setOutputVal(JSON.stringify({ header, payload }, null, 2));
      setStatusMsg('JWT Decoded successfully ✨');
    } catch (e: any) {
      setOutputVal(`JWT Parse Error: ${e.message}`);
    }
  };

  // 7. Gzip Compression (Encrypt) & Decompression (Decrypt)
  const handleGzipCompress = async () => {
    if (!inputVal) {
      setStatusMsg('Please enter input text to compress ❌');
      return;
    }
    try {
      const rawData = new TextEncoder().encode(inputVal);
      const stream = new Blob([rawData as unknown as BlobPart]).stream().pipeThrough(new CompressionStream(gzipAlgorithm));
      const compressedBuffer = await new Response(stream).arrayBuffer();
      const compressedBytes = new Uint8Array(compressedBuffer);
      setGzipRawBytes(compressedBytes);

      const formatted = gzipFormat === 'base64' ? bytesToBase64(compressedBytes) : bytesToHex(compressedBytes);
      setOutputVal(formatted);

      const originalSize = rawData.length;
      const compressedSize = compressedBytes.length;
      const ratio = originalSize > 0 ? ((1 - (compressedSize / originalSize)) * 100) : 0;
      setGzipStats({ originalSize, compressedSize, ratio });
      setStatusMsg(`${gzipAlgorithm.toUpperCase()} Encrypted/Compressed (${ratio >= 0 ? `${ratio.toFixed(1)}% smaller` : 'expanded'}) ✨`);
    } catch (e: any) {
      setOutputVal(`Compression Error: ${e.message}`);
      setStatusMsg('Compression failed ❌');
    }
  };

  const handleGzipDecompress = async () => {
    if (!inputVal.trim()) {
      setStatusMsg('Please provide Base64 or Hex to decompress ❌');
      return;
    }
    try {
      let bytes: Uint8Array;
      if (gzipFormat === 'hex' || (/^[0-9a-fA-F\s]+$/.test(inputVal.trim()) && !inputVal.includes('='))) {
        bytes = hexToBytes(inputVal);
      } else {
        bytes = base64ToBytes(inputVal);
      }
      setGzipRawBytes(bytes);
      const stream = new Blob([bytes as unknown as BlobPart]).stream().pipeThrough(new DecompressionStream(gzipAlgorithm));
      const decompressedBuffer = await new Response(stream).arrayBuffer();
      const decoded = new TextDecoder().decode(decompressedBuffer);
      setOutputVal(decoded);

      const compressedSize = bytes.length;
      const originalSize = new TextEncoder().encode(decoded).length;
      const ratio = originalSize > 0 ? ((1 - (compressedSize / originalSize)) * 100) : 0;
      setGzipStats({ originalSize, compressedSize, ratio });
      setStatusMsg(`${gzipAlgorithm.toUpperCase()} Decrypted/Decompressed successfully ✨`);
    } catch (e: any) {
      setOutputVal(`Decompression Error: ${e.message}. Verify that input is valid ${gzipAlgorithm.toUpperCase()} (${gzipFormat.toUpperCase()}).`);
      setStatusMsg('Decompression failed ❌');
    }
  };

  const handleGzipFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      setGzipRawBytes(bytes);

      const stream = new Blob([bytes as unknown as BlobPart]).stream().pipeThrough(new DecompressionStream(gzipAlgorithm));
      const decompressedBuffer = await new Response(stream).arrayBuffer();
      const text = new TextDecoder().decode(decompressedBuffer);

      setInputVal(bytesToBase64(bytes));
      setOutputVal(text);
      const compressedSize = bytes.length;
      const originalSize = new TextEncoder().encode(text).length;
      setGzipStats({ originalSize, compressedSize, ratio: ((1 - (compressedSize / originalSize)) * 100) });
      setStatusMsg(`Extracted ${file.name} (${bytes.length} B compressed -> ${originalSize} B raw) ✨`);
    } catch (err: any) {
      setOutputVal(`File Decompression Error: ${err.message}`);
      setStatusMsg('File decompression failed ❌');
    }
  };

  const handleDownloadGz = () => {
    if (!gzipRawBytes) return;
    const blob = new Blob([gzipRawBytes as unknown as BlobPart], { type: 'application/gzip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payload_${Date.now()}.${gzipAlgorithm === 'gzip' ? 'gz' : 'deflate'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 8. Regex Lab Calculations
  const regexResults = useMemo(() => {
    if (!regexPattern) return { valid: false, error: 'Pattern is empty', matches: [] };

    try {
      const flagStr = Object.entries(regexFlags)
        .filter(([_, enabled]) => enabled)
        .map(([flag]) => flag)
        .join('');

      const rx = new RegExp(regexPattern, flagStr);
      const matches: Array<{ index: number; text: string; groups?: string[] }> = [];

      if (flagStr.includes('g')) {
        let match;
        let lastIdx = -1;
        while ((match = rx.exec(regexTestStr)) !== null) {
          if (match.index === lastIdx) {
            rx.lastIndex++; // prevent infinite loop on zero-width match
          }
          lastIdx = match.index;
          matches.push({
            index: match.index,
            text: match[0],
            groups: match.slice(1)
          });
          if (matches.length > 500) break; // safety guard
        }
      } else {
        const match = rx.exec(regexTestStr);
        if (match) {
          matches.push({
            index: match.index,
            text: match[0],
            groups: match.slice(1)
          });
        }
      }

      return { valid: true, error: null, matches };
    } catch (e: any) {
      return { valid: false, error: e.message, matches: [] };
    }
  }, [regexPattern, regexFlags, regexTestStr]);

  // 9. Text & List Tools Operations
  const textStats = useMemo(() => {
    const text = textToolInput;
    const lines = text ? text.split('\n') : [];
    const nonEmptyLines = lines.filter(l => l.trim().length > 0);
    const words = text ? text.trim().split(/\s+/).filter(Boolean) : [];
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const bytes = new Blob([text]).size;
    return {
      lines: lines.length,
      nonEmptyLines: nonEmptyLines.length,
      words: words.length,
      chars,
      charsNoSpace,
      bytes
    };
  }, [textToolInput]);

  const sortLines = (mode: 'asc' | 'desc' | 'length-asc' | 'length-desc' | 'natural') => {
    const lines = textToolInput.split('\n');
    let sorted = [...lines];

    switch (mode) {
      case 'asc':
        sorted.sort((a, b) => a.localeCompare(b));
        break;
      case 'desc':
        sorted.sort((a, b) => b.localeCompare(a));
        break;
      case 'length-asc':
        sorted.sort((a, b) => a.length - b.length || a.localeCompare(b));
        break;
      case 'length-desc':
        sorted.sort((a, b) => b.length - a.length || a.localeCompare(b));
        break;
      case 'natural':
        sorted.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
        break;
    }
    setTextToolInput(sorted.join('\n'));
    setStatusMsg(`Lines sorted (${mode}) ✨`);
  };

  const deduplicateLines = () => {
    const lines = textToolInput.split('\n');
    const unique = Array.from(new Set(lines));
    const removed = lines.length - unique.length;
    setTextToolInput(unique.join('\n'));
    setStatusMsg(`Removed ${removed} duplicate line(s) ✨`);
  };

  const removeEmptyLines = () => {
    const lines = textToolInput.split('\n').filter(l => l.trim().length > 0);
    setTextToolInput(lines.join('\n'));
    setStatusMsg('Removed blank lines ✨');
  };

  const trimAllLines = () => {
    const lines = textToolInput.split('\n').map(l => l.trim());
    setTextToolInput(lines.join('\n'));
    setStatusMsg('Trimmed whitespace on all lines ✨');
  };

  const addLineNumbers = (format: '1.' | '01.' | '#') => {
    const lines = textToolInput.split('\n');
    const padLen = String(lines.length).length;
    const numbered = lines.map((line, idx) => {
      const num = idx + 1;
      if (format === '01.') {
        return `${String(num).padStart(padLen, '0')}. ${line}`;
      } else if (format === '#') {
        return `#${num} ${line}`;
      }
      return `${num}. ${line}`;
    });
    setTextToolInput(numbered.join('\n'));
    setStatusMsg('Added line numbers ✨');
  };

  const applyPrefixSuffix = () => {
    const lines = textToolInput.split('\n');
    const modified = lines.map(line => `${textPrefix}${line}${textSuffix}`);
    setTextToolInput(modified.join('\n'));
    setStatusMsg('Applied prefix and suffix ✨');
  };

  const wrapInQuotes = (quoteChar: '"' | "'") => {
    const lines = textToolInput.split('\n');
    const wrapped = lines.map(line => `${quoteChar}${line}${quoteChar}`);
    setTextToolInput(wrapped.join('\n'));
    setStatusMsg(`Wrapped in ${quoteChar} ✨`);
  };

  // 10. UUID / ULID / Token Generator
  const generateIdsBatch = (
    count = uuidCount,
    kind = uuidType,
    upper = uuidUppercase,
    hyphens = uuidHyphens
  ) => {
    const crockford = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    const next: string[] = [];
    for (let i = 0; i < count; i++) {
      let id: string;
      if (kind === 'uuid') {
        id = crypto.randomUUID();
        if (!hyphens) id = id.replace(/-/g, '');
      } else if (kind === 'ulid') {
        let time = new Date().getTime();
        let timePart = '';
        for (let t = 0; t < 10; t++) {
          timePart = crockford[time % 32] + timePart;
          time = Math.floor(time / 32);
        }
        const randBytes = new Uint8Array(16);
        crypto.getRandomValues(randBytes);
        let randPart = '';
        for (let r = 0; r < 16; r++) {
          randPart += crockford[randBytes[r] % 32];
        }
        id = timePart + randPart;
      } else {
        const bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        id = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
      }
      next.push(upper ? id.toUpperCase() : id.toLowerCase());
    }
    setGeneratedIds(next);
    setStatusMsg(`Generated ${count} ${kind.toUpperCase()} ID(s)`);
  };

  // 11. Unix Timestamp Parsed View
  const parsedTimestamp = useMemo(() => {
    const raw = tsInput.trim();
    if (!raw) return { valid: false as const, error: 'Enter a Unix timestamp or ISO date string' };

    let date: Date;
    if (/^-?\d+(\.\d+)?$/.test(raw)) {
      const num = Number(raw);
      const ms = Math.abs(num) < 1e11 ? num * 1000 : num;
      date = new Date(ms);
    } else {
      date = new Date(raw);
    }

    if (Number.isNaN(date.getTime())) {
      return { valid: false as const, error: 'Unrecognized timestamp or date format' };
    }

    const diffSec = Math.round((tsRefNow - date.getTime()) / 1000);
    const abs = Math.abs(diffSec);
    let relative = 'just now';
    if (abs >= 5 && abs < 60) relative = diffSec > 0 ? `${abs}s ago` : `in ${abs}s`;
    else if (abs >= 60 && abs < 3600) {
      const m = Math.round(abs / 60);
      relative = diffSec > 0 ? `${m}m ago` : `in ${m}m`;
    } else if (abs >= 3600 && abs < 86400) {
      const h = Math.round(abs / 3600);
      relative = diffSec > 0 ? `${h}h ago` : `in ${h}h`;
    } else if (abs >= 86400) {
      const d = Math.round(abs / 86400);
      relative = diffSec > 0 ? `${d}d ago` : `in ${d}d`;
    }

    return {
      valid: true as const,
      seconds: Math.floor(date.getTime() / 1000),
      milliseconds: date.getTime(),
      iso: date.toISOString(),
      utc: date.toUTCString(),
      local: date.toLocaleString(),
      relative
    };
  }, [tsInput, tsRefNow]);

  // 12. Cron Expression Parser (5-field standard cron)
  const parsedCron = useMemo(() => {
    const parts = cronExpr.trim().split(/\s+/);
    if (parts.length !== 5) {
      return { valid: false as const, error: 'Expected 5 space-separated fields: minute hour day month weekday' };
    }

    const parseField = (field: string, min: number, max: number): number[] | null => {
      const values = new Set<number>();
      for (const segment of field.split(',')) {
        const [rangePart, stepPart] = segment.split('/');
        const step = stepPart ? parseInt(stepPart, 10) : 1;
        if (!Number.isInteger(step) || step <= 0) return null;

        let start = min;
        let end = max;
        if (rangePart !== '*') {
          if (rangePart.includes('-')) {
            const [s, e] = rangePart.split('-').map(v => parseInt(v, 10));
            if (!Number.isInteger(s) || !Number.isInteger(e) || s < min || e > max || s > e) return null;
            start = s;
            end = e;
          } else {
            const single = parseInt(rangePart, 10);
            if (!Number.isInteger(single) || single < min || single > max) return null;
            start = single;
            end = stepPart ? max : single;
          }
        }
        for (let v = start; v <= end; v += step) {
          values.add(v);
        }
      }
      return Array.from(values).sort((a, b) => a - b);
    };

    const mins = parseField(parts[0], 0, 59);
    const hours = parseField(parts[1], 0, 23);
    const doms = parseField(parts[2], 1, 31);
    const months = parseField(parts[3], 1, 12);
    const dows = parseField(parts[4], 0, 6);

    if (!mins || !hours || !doms || !months || !dows) {
      return { valid: false as const, error: 'Invalid cron field range or step syntax' };
    }

    const minSet = new Set(mins);
    const hourSet = new Set(hours);
    const domSet = new Set(doms);
    const monthSet = new Set(months);
    const dowSet = new Set(dows);

    const nextRuns: string[] = [];
    const cursor = new Date();
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);

    // Search up to ~1 year of minutes (525600 iterations max) safely
    let checks = 0;
    while (nextRuns.length < 5 && checks < 525600) {
      checks++;
      if (
        monthSet.has(cursor.getMonth() + 1) &&
        domSet.has(cursor.getDate()) &&
        dowSet.has(cursor.getDay()) &&
        hourSet.has(cursor.getHours()) &&
        minSet.has(cursor.getMinutes())
      ) {
        nextRuns.push(cursor.toLocaleString());
      }
      cursor.setMinutes(cursor.getMinutes() + 1);
    }

    const describePart = (raw: string, unit: string) => {
      if (raw === '*') return `every ${unit}`;
      if (raw.startsWith('*/')) return `every ${raw.slice(2)} ${unit}(s)`;
      return `${unit} ${raw}`;
    };

    const summary = `Runs ${describePart(parts[0], 'minute')}, ${describePart(parts[1], 'hour')}, ${describePart(parts[2], 'day')}, ${describePart(parts[3], 'month')}, ${describePart(parts[4], 'weekday')}`;

    return {
      valid: true as const,
      fields: [
        { label: 'Minute', value: parts[0], count: mins.length },
        { label: 'Hour', value: parts[1], count: hours.length },
        { label: 'Day (Month)', value: parts[2], count: doms.length },
        { label: 'Month', value: parts[3], count: months.length },
        { label: 'Weekday', value: parts[4], count: dows.length }
      ],
      summary,
      nextRuns
    };
  }, [cronExpr]);

  // 13. Smart Detect Clipboard (DevToys-inspired)
  const handleSmartDetectClipboard = async () => {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (!clip) {
        setStatusMsg('Clipboard is empty');
        return;
      }

      if (/^curl\s+/i.test(clip)) {
        selectTool('curl');
        setCurlCmdText(clip);
        setStatusMsg('Detected cURL command from clipboard');
        return;
      }

      if (/^(?:export\s+)?[A-Z0-9_]{2,}=.+(\r?\n|$)/.test(clip) && clip.includes('=')) {
        selectTool('env');
        setEnvLeftText(clip);
        setStatusMsg('Detected .env variables from clipboard');
        return;
      }

      if (/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/.test(clip)) {
        selectTool('jwt');
        setInputVal(clip);
        try {
          const parts = clip.split('.');
          const header = JSON.parse(atob(parts[0]));
          const payload = JSON.parse(atob(parts[1]));
          setOutputVal(JSON.stringify({ header, payload }, null, 2));
        } catch {
          setOutputVal('');
        }
        setStatusMsg('Detected JWT token from clipboard');
        return;
      }

      if ((clip.startsWith('{') && clip.endsWith('}')) || (clip.startsWith('[') && clip.endsWith(']'))) {
        try {
          const parsed = JSON.parse(clip);
          selectTool('json');
          setInputVal(clip);
          setOutputVal(JSON.stringify(parsed, null, 2));
          setStatusMsg('Detected & formatted JSON from clipboard');
          return;
        } catch {
          // Continue checking other types
        }
      }

      if (/^([\d*/,-]+\s+){4}[\d*/,-]+$/.test(clip)) {
        selectTool('cron');
        setCronExpr(clip);
        setStatusMsg('Detected Cron expression from clipboard');
        return;
      }

      if (/^\d{10}(\d{3})?$/.test(clip)) {
        selectTool('timestamp');
        setTsRefNow(Date.now());
        setTsInput(clip);
        setStatusMsg('Detected Unix timestamp from clipboard');
        return;
      }

      if (/%[0-9A-Fa-f]{2}/.test(clip) || /^https?:\/\//i.test(clip)) {
        selectTool('url');
        setInputVal(clip);
        setStatusMsg('Detected URL string from clipboard');
        return;
      }

      if (/^[A-Za-z0-9+/]{12,}={0,2}$/.test(clip)) {
        try {
          const decoded = decodeURIComponent(escape(atob(clip)));
          selectTool('base64');
          setInputVal(clip);
          setOutputVal(decoded);
          setStatusMsg('Detected & decoded Base64 from clipboard');
          return;
        } catch {
          // Fallback below
        }
      }

      setInputVal(clip);
      setStatusMsg('Loaded clipboard text');
    } catch {
      setStatusMsg('Clipboard permission denied — paste manually with Ctrl+V');
    }
  };

  const activeToolMeta = TOOLBOX_ITEMS.find(t => t.id === activeTool) || TOOLBOX_ITEMS[0];
  const ActiveToolIcon = activeToolMeta.icon;

  return (
    <div className="animate-fade-in flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden select-none">
      {/* Tool Navigation Header */}
      <div className="flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#ff6b00]/10 border border-[#ff6b00]/20 rounded-lg text-[#ff6b00] flex items-center justify-center shrink-0">
              <AnimatedIcon icon={ActiveToolIcon} size={15} weight="duotone" effect="tilt" />
            </div>
            <div className="flex items-baseline gap-2">
              <h2 className="font-semibold text-sm tracking-tight text-zinc-900 dark:text-white">
                {activeToolMeta.label}
              </h2>
              <span className="text-[11px] text-zinc-400 hidden sm:inline">{activeToolMeta.description}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {statusMsg && (
              <span className="text-[11px] font-medium text-[#ff6b00] bg-[#ff6b00]/10 px-2.5 py-0.5 rounded-full">
                {statusMsg}
              </span>
            )}
            <button
              onClick={handleSmartDetectClipboard}
              className="btn-secondary h-7 px-2.5 text-xs"
              title="Auto-detect JSON, JWT, Cron, Timestamp, URL, or Base64 from clipboard"
            >
              <AnimatedIcon icon={MagicWand} size={13} weight="duotone" effect="tilt" className="text-[#ff6b00]" />
              <span>Smart Detect</span>
            </button>
          </div>
        </div>

        {/* Tool Switcher Pills (Desktop & Mobile) */}
        <div className="flex items-center gap-1.5 bg-zinc-100/80 dark:bg-white/[0.03] p-1.5 rounded-xl border border-zinc-200/70 dark:border-white/[0.07] overflow-x-auto md:overflow-visible md:flex-wrap scrollbar-none flex-nowrap w-full touch-scroll">
          {TOOLBOX_ITEMS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTool === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  selectTool(tab.id);
                  setStatusMsg('');
                }}
                className={`flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-[11.5px] font-medium transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-2xs ring-1 ring-zinc-900/10 dark:ring-white/15'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-white/80 dark:hover:bg-white/[0.06]'
                }`}
                title={tab.description}
              >
                <Icon size={13} weight={isActive ? 'duotone' : 'regular'} className={isActive ? 'text-[#ff6b00]' : ''} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workbench Area */}
      {activeTool === 'regex' ? (
        /* REGEX LAB VIEW */
        <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
          <div className="card px-3.5 py-2.5 flex flex-col gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Pattern Input */}
              <div className="flex-1 min-w-[260px] h-8 flex items-center bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.1] rounded-lg px-2.5 focus-within:border-[#ff6b00]">
                <span className="font-mono text-sm text-[#ff6b00] font-semibold select-none mr-1">/</span>
                <input
                  type="text"
                  value={regexPattern}
                  onChange={(e) => setRegexPattern(e.target.value)}
                  placeholder="Regular expression pattern..."
                  className="flex-1 bg-transparent border-none outline-none font-mono text-xs text-zinc-900 dark:text-zinc-100"
                />
                <span className="font-mono text-sm text-[#ff6b00] font-semibold select-none ml-1">/</span>
              </div>

              {/* Flags Toggles */}
              <div className="flex items-center gap-0.5 bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] h-8 text-xs font-mono">
                {(['g', 'i', 'm', 's'] as const).map(flag => (
                  <button
                    key={flag}
                    onClick={() => setRegexFlags(prev => ({ ...prev, [flag]: !prev[flag] }))}
                    className={`h-full px-2 rounded-md font-semibold transition-all cursor-pointer ${
                      regexFlags[flag]
                        ? 'bg-[#ff6b00] text-white'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                    title={`Flag: ${flag}`}
                  >
                    {flag}
                  </button>
                ))}
              </div>

              <select
                onChange={(e) => {
                  const preset = REGEX_PRESETS.find(p => p.name === e.target.value);
                  if (preset) {
                    setRegexPattern(preset.pattern);
                    setRegexFlags({
                      g: preset.flags.includes('g'),
                      i: preset.flags.includes('i'),
                      m: preset.flags.includes('m'),
                      s: preset.flags.includes('s'),
                    });
                  }
                }}
                defaultValue=""
                className="h-8 text-xs py-1 px-2.5 pr-7"
              >
                <option value="" disabled>Presets...</option>
                {REGEX_PRESETS.map(p => (
                  <option key={p.name} value={p.name}>{p.name}</option>
                ))}
              </select>

              <button
                onClick={() => setShowRegexCheatsheet(!showRegexCheatsheet)}
                className={`btn-secondary h-8 px-2.5 text-xs ${
                  showRegexCheatsheet ? 'border-[#ff6b00]/40 text-[#ff6b00]' : ''
                }`}
                title="Toggle Cheatsheet"
              >
                <Question size={13} weight={showRegexCheatsheet ? 'duotone' : 'regular'} />
                <span>Cheatsheet</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              {!regexResults.valid ? (
                <span className="text-red-500 font-medium font-mono">Regex Error: {regexResults.error}</span>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#ff6b00]/10 text-[#ff6b00] font-medium text-[11px]">
                    <AnimatedSparkle size={12} />
                    {regexResults.matches.length} Match{regexResults.matches.length === 1 ? '' : 'es'}
                  </span>
                  <span className="text-zinc-400 text-[11px] font-mono">{regexTestStr.length} chars</span>
                </div>
              )}
            </div>
          </div>

          {showRegexCheatsheet && (
            <div className="card p-3 bg-zinc-50 dark:bg-[#111216] text-[11px] font-mono grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
              <div><strong className="text-[#ff6b00]">\d</strong>: Any digit (0-9)</div>
              <div><strong className="text-[#ff6b00]">\w</strong>: Word char (a-z, 0-9, _)</div>
              <div><strong className="text-[#ff6b00]">\s</strong>: Whitespace</div>
              <div><strong className="text-[#ff6b00]">^ / $</strong>: Start / End of line</div>
              <div><strong className="text-[#ff6b00]">.</strong>: Any char (except nl)</div>
              <div><strong className="text-[#ff6b00]">* / + / ?</strong>: 0+, 1+, 0 or 1</div>
              <div><strong className="text-[#ff6b00]">&#123;n,m&#125;</strong>: Between n &amp; m</div>
              <div><strong className="text-[#ff6b00]">(...)</strong>: Capture group</div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
            <div className="card flex flex-col overflow-hidden p-0">
              <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
                <span>Test String</span>
                <button onClick={() => setRegexTestStr('')} className="btn-terminal text-red-500">
                  <AnimatedTrash size={12} />
                </button>
              </div>
              <textarea
                value={regexTestStr}
                onChange={(e) => setRegexTestStr(e.target.value)}
                placeholder="Paste sample text to test matches against..."
                className="flex-1 w-full p-3.5 font-mono text-xs outline-none resize-none bg-transparent text-zinc-900 dark:text-zinc-100 select-text leading-relaxed"
              />
            </div>

            <div className="card flex flex-col overflow-hidden p-0">
              <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
                <span>Matches &amp; Capture Groups</span>
                <button 
                  onClick={() => copyToClipboard(regexResults.matches.map(m => m.text).join('\n'))} 
                  className="btn-terminal"
                  disabled={regexResults.matches.length === 0}
                >
                  <AnimatedCopyCheck copied={copied} size={12} />
                  <span>Copy</span>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-2 select-text">
                {regexResults.matches.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-zinc-400 font-sans text-xs">
                    No matches found in test string.
                  </div>
                ) : (
                  regexResults.matches.map((m, idx) => (
                    <div 
                      key={idx} 
                      className="p-2.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/60 dark:bg-white/[0.02] flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-semibold text-[#ff6b00]">
                          Match #{idx + 1} • Index {m.index}
                        </span>
                        <span className="text-zinc-400">{m.text.length} chars</span>
                      </div>
                      <div className="p-1.5 px-2 rounded-md bg-[#ff6b00]/10 border border-[#ff6b00]/20 text-zinc-900 dark:text-zinc-100 font-semibold break-all">
                        {m.text}
                      </div>
                      {m.groups && m.groups.length > 0 && (
                        <div className="mt-0.5 flex flex-col gap-0.5 pl-2 border-l-2 border-zinc-300 dark:border-zinc-700 text-[10px] text-zinc-500">
                          {m.groups.map((grp, gIdx) => (
                            <span key={gIdx}>
                              Group ${gIdx + 1}: <strong className="text-zinc-700 dark:text-zinc-300">{grp ?? 'undefined'}</strong>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : activeTool === 'text-tools' ? (
        /* TEXT & LIST TOOLS VIEW */
        <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
          <div className="card px-3.5 py-2.5 flex flex-col gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-medium text-zinc-400 mr-1">Sort:</span>
                <button onClick={() => sortLines('asc')} className="btn-secondary h-7 px-2 text-xs" title="A to Z">
                  <SortAscending size={13} /> A-Z
                </button>
                <button onClick={() => sortLines('desc')} className="btn-secondary h-7 px-2 text-xs" title="Z to A">
                  <SortDescending size={13} /> Z-A
                </button>
                <button onClick={() => sortLines('length-asc')} className="btn-secondary h-7 px-2 text-xs" title="Shortest First">
                  Shortest
                </button>
                <button onClick={() => sortLines('length-desc')} className="btn-secondary h-7 px-2 text-xs" title="Longest First">
                  Longest
                </button>
                <button onClick={() => sortLines('natural')} className="btn-secondary h-7 px-2 text-xs" title="Natural / Numeric Sort">
                  Natural
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-medium text-zinc-400 mr-1">Clean:</span>
                <button onClick={deduplicateLines} className="btn-secondary h-7 px-2 text-xs">
                  Deduplicate
                </button>
                <button onClick={removeEmptyLines} className="btn-secondary h-7 px-2 text-xs">
                  Remove Blank
                </button>
                <button onClick={trimAllLines} className="btn-secondary h-7 px-2 text-xs">
                  Trim Whitespace
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/80 dark:border-white/[0.07]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-medium text-zinc-400 mr-1">Format:</span>
                <button onClick={() => addLineNumbers('1.')} className="btn-secondary h-7 px-2 text-xs font-mono">1. List</button>
                <button onClick={() => addLineNumbers('01.')} className="btn-secondary h-7 px-2 text-xs font-mono">01. List</button>
                <button onClick={() => wrapInQuotes('"')} className="btn-secondary h-7 px-2 text-xs font-mono">&ldquo;Quote&rdquo;</button>
                <button onClick={() => wrapInQuotes("'")} className="btn-secondary h-7 px-2 text-xs font-mono">&apos;Single&apos;</button>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={textPrefix}
                  onChange={e => setTextPrefix(e.target.value)}
                  placeholder="Prefix..."
                  className="w-24 h-7 px-2 text-xs font-mono border rounded-lg border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.03] outline-none focus:border-[#ff6b00]"
                />
                <input
                  type="text"
                  value={textSuffix}
                  onChange={e => setTextSuffix(e.target.value)}
                  placeholder="Suffix..."
                  className="w-24 h-7 px-2 text-xs font-mono border rounded-lg border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.03] outline-none focus:border-[#ff6b00]"
                />
                <button onClick={applyPrefixSuffix} className="btn-primary h-7 px-2.5 text-xs">Apply</button>
              </div>
            </div>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#111216]/80 border border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
            <div className="flex items-center gap-4 flex-wrap text-zinc-500 dark:text-zinc-400">
              <span>Lines <strong className="font-mono text-[#ff6b00] ml-0.5">{textStats.lines}</strong></span>
              <span>Non-empty <strong className="font-mono text-zinc-900 dark:text-zinc-100 ml-0.5">{textStats.nonEmptyLines}</strong></span>
              <span>Words <strong className="font-mono text-zinc-900 dark:text-zinc-100 ml-0.5">{textStats.words}</strong></span>
              <span>Chars <strong className="font-mono text-zinc-900 dark:text-zinc-100 ml-0.5">{textStats.chars}</strong></span>
              <span>Bytes <strong className="font-mono text-zinc-900 dark:text-zinc-100 ml-0.5">{textStats.bytes} B</strong></span>
            </div>
          </div>

          <div className="card flex-1 min-h-0 flex flex-col overflow-hidden p-0">
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
              <span>List &amp; Text Buffer</span>
              <div className="flex items-center gap-1.5">
                <button onClick={() => copyToClipboard(textToolInput)} className="btn-terminal">
                  <AnimatedCopyCheck copied={copied} size={12} />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button onClick={() => setTextToolInput('')} className="btn-terminal text-red-500">
                  <AnimatedTrash size={12} />
                </button>
              </div>
            </div>
            <textarea
              value={textToolInput}
              onChange={e => setTextToolInput(e.target.value)}
              placeholder="Paste lines of text, lists, or logs here..."
              className="flex-1 w-full p-4 font-mono text-xs outline-none resize-none bg-transparent text-zinc-900 dark:text-zinc-100 select-text leading-relaxed"
            />
          </div>
        </div>
      ) : activeTool === 'uuid' ? (
        /* UUID & ID GENERATOR VIEW */
        <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
          <div className="card px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] h-8 text-xs">
                {(['uuid', 'ulid', 'hex32'] as const).map(kind => (
                  <button
                    key={kind}
                    onClick={() => {
                      setUuidType(kind);
                      generateIdsBatch(uuidCount, kind, uuidUppercase, uuidHyphens);
                    }}
                    className={`h-full px-2.5 rounded-md uppercase font-medium transition-all cursor-pointer ${
                      uuidType === kind
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {kind === 'hex32' ? 'Hex 128-bit' : kind}
                  </button>
                ))}
              </div>

              <select
                value={uuidCount}
                onChange={(e) => {
                  const nextCount = parseInt(e.target.value, 10);
                  setUuidCount(nextCount);
                  generateIdsBatch(nextCount, uuidType, uuidUppercase, uuidHyphens);
                }}
                className="h-8 py-1 px-2.5 pr-7 text-xs"
              >
                <option value={1}>1 ID</option>
                <option value={5}>5 IDs</option>
                <option value={10}>10 IDs</option>
                <option value={25}>25 IDs</option>
              </select>

              <button
                onClick={() => {
                  const next = !uuidUppercase;
                  setUuidUppercase(next);
                  generateIdsBatch(uuidCount, uuidType, next, uuidHyphens);
                }}
                className={`btn-secondary h-8 px-2.5 text-xs ${uuidUppercase ? 'border-[#ff6b00]/40 text-[#ff6b00]' : ''}`}
              >
                UPPERCASE
              </button>

              {uuidType === 'uuid' && (
                <button
                  onClick={() => {
                    const next = !uuidHyphens;
                    setUuidHyphens(next);
                    generateIdsBatch(uuidCount, uuidType, uuidUppercase, next);
                  }}
                  className={`btn-secondary h-8 px-2.5 text-xs ${uuidHyphens ? 'border-[#ff6b00]/40 text-[#ff6b00]' : ''}`}
                >
                  Hyphens
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => copyToClipboard(generatedIds.join('\n'))}
                className="btn-secondary h-8 px-2.5 text-xs"
              >
                <AnimatedCopyCheck copied={copied} size={12} />
                <span>{copied ? 'Copied' : 'Copy All'}</span>
              </button>
              <button
                onClick={() => generateIdsBatch()}
                className="btn-primary h-8 px-3 text-xs"
              >
                <AnimatedSparkle size={13} />
                <span>Generate</span>
              </button>
            </div>
          </div>

          <div className="card flex-1 min-h-0 overflow-y-auto p-3.5 space-y-1.5">
            {generatedIds.map((id, idx) => (
              <div
                key={`${id}-${idx}`}
                className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/60 dark:bg-white/[0.02] hover:border-[#ff6b00]/40 transition-colors"
              >
                <code className="font-mono text-xs text-zinc-900 dark:text-zinc-100 select-all truncate">
                  {id}
                </code>
                <button
                  onClick={() => copyToClipboard(id)}
                  className="btn-terminal shrink-0"
                  title="Copy ID"
                >
                  <Copy size={11} />
                  <span>Copy</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : activeTool === 'timestamp' ? (
        /* UNIX TIMESTAMP CONVERTER VIEW */
        <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto">
          <div className="card px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex-1 min-w-[240px] flex items-center gap-2">
              <input
                type="text"
                value={tsInput}
                onChange={(e) => {
                  setTsInput(e.target.value);
                  setTsRefNow(Date.now());
                }}
                placeholder="Unix seconds, milliseconds, or ISO date (e.g. 2026-12-06T00:00:00Z)"
                className="flex-1 h-8 px-3 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.04] font-mono text-xs outline-none focus:border-[#ff6b00]"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  const now = Date.now();
                  setTsRefNow(now);
                  setTsInput(String(Math.floor(now / 1000)));
                }}
                className="btn-primary h-8 px-3 text-xs"
              >
                <Clock size={12} />
                <span>Use Now</span>
              </button>
              <button
                onClick={() => setTsInput('0')}
                className="btn-secondary h-8 px-2.5 text-xs font-mono"
              >
                Epoch 0
              </button>
            </div>
          </div>

          {!parsedTimestamp.valid ? (
            <div className="card p-6 text-center text-xs text-rose-500">
              {parsedTimestamp.error}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { label: 'Unix Seconds', value: String(parsedTimestamp.seconds) },
                { label: 'Unix Milliseconds', value: String(parsedTimestamp.milliseconds) },
                { label: 'ISO 8601 (UTC)', value: parsedTimestamp.iso },
                { label: 'Local Time', value: parsedTimestamp.local },
                { label: 'UTC String', value: parsedTimestamp.utc },
                { label: 'Relative', value: parsedTimestamp.relative }
              ].map(row => (
                <div key={row.label} className="card p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-zinc-400 block">{row.label}</span>
                    <code className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 select-all block truncate mt-0.5">
                      {row.value}
                    </code>
                  </div>
                  <button
                    onClick={() => copyToClipboard(row.value)}
                    className="btn-terminal shrink-0"
                  >
                    <Copy size={11} />
                    <span>Copy</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTool === 'cron' ? (
        /* CRON EXPRESSION PARSER VIEW */
        <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto">
          <div className="card px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <input
              type="text"
              value={cronExpr}
              onChange={(e) => setCronExpr(e.target.value)}
              placeholder="* * * * *"
              className="flex-1 min-w-[220px] h-8 px-3 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.04] font-mono text-xs font-semibold outline-none focus:border-[#ff6b00]"
            />
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { label: '15m', val: '*/15 * * * *' },
                { label: 'Hourly', val: '0 * * * *' },
                { label: 'Daily 9AM', val: '0 9 * * *' },
                { label: 'Weekdays 9AM', val: '0 9 * * 1-5' },
                { label: 'Monthly 1st', val: '0 0 1 * *' }
              ].map(preset => (
                <button
                  key={preset.label}
                  onClick={() => setCronExpr(preset.val)}
                  className={`btn-secondary h-8 px-2.5 text-xs ${cronExpr === preset.val ? 'border-[#ff6b00]/40 text-[#ff6b00]' : ''}`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {!parsedCron.valid ? (
            <div className="card p-6 text-center text-xs text-rose-500">
              {parsedCron.error}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="card p-4">
                <span className="text-[11px] font-medium text-zinc-400 block">Schedule Summary</span>
                <p className="text-sm font-semibold text-zinc-900 dark:text-white mt-1">
                  {parsedCron.summary}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-3.5">
                  {parsedCron.fields.map(f => (
                    <div key={f.label} className="p-2.5 rounded-lg bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.08]">
                      <span className="text-[10px] text-zinc-400 block">{f.label}</span>
                      <code className="font-mono text-xs font-semibold text-[#ff6b00] block mt-0.5">{f.value}</code>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-4">
                <span className="text-[11px] font-medium text-zinc-400 block mb-2.5">
                  Next 5 Upcoming Runs (Local Time)
                </span>
                {parsedCron.nextRuns.length === 0 ? (
                  <p className="text-xs text-zinc-500">No matching runs found within the next 365 days.</p>
                ) : (
                  <div className="space-y-1.5">
                    {parsedCron.nextRuns.map((run, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-50/70 dark:bg-white/[0.02] border border-zinc-200/70 dark:border-white/[0.07] text-xs font-mono">
                        <span className="text-zinc-400">#{idx + 1}</span>
                        <span className="text-zinc-900 dark:text-zinc-100">{run}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : activeTool === 'env' || activeTool === 'curl' || activeTool === 'schema' ? (
        <DevExtraPanels
          tool={activeTool}
          envLeft={envLeftText}
          onEnvLeftChange={setEnvLeftText}
          curlInput={curlCmdText}
          onCurlInputChange={setCurlCmdText}
        />
      ) : activeTool === 'scratchpad' ? (
        /* Scratchpad Full View */
        <div className="card flex-1 min-h-0 flex flex-col overflow-hidden p-0">
          <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
            <span>Developer Scratchpad (Auto-saved locally)</span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-zinc-400 hidden sm:inline">
                {scratchpad.length} chars • {scratchpad.split(/\s+/).filter(Boolean).length} words
              </span>
              <button onClick={() => copyToClipboard(scratchpad)} className="btn-terminal">
                <AnimatedCopyCheck copied={copied} size={12} />
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button 
                onClick={() => {
                  const blob = new Blob([scratchpad], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `notes_${Date.now()}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                }} 
                className="btn-terminal"
                title="Download as Markdown"
              >
                <AnimatedDownload size={12} />
              </button>
              <button onClick={() => setScratchpad('')} className="btn-terminal text-red-500" title="Clear Scratchpad">
                <AnimatedTrash size={12} />
              </button>
            </div>
          </div>
          <textarea
            value={scratchpad}
            onChange={(e) => setScratchpad(e.target.value)}
            className="flex-1 w-full p-4 font-mono text-xs outline-none resize-none bg-transparent text-zinc-900 dark:text-zinc-100 select-text leading-relaxed"
            placeholder="Type or paste scratch notes, API keys, JSON payloads, or todos..."
          />
        </div>
      ) : (
        /* Standard 2-Pane Transform View (JSON, Gzip, Base64, URL, Case, Hash, JWT) */
        <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
          <div className="card px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {activeTool === 'json' && (
                <>
                  <button onClick={formatJson} className="btn-primary h-8 px-3 text-xs">Format JSON</button>
                  <button onClick={minifyJson} className="btn-secondary h-8 px-3 text-xs">Minify JSON</button>
                </>
              )}
              {activeTool === 'gzip' && (
                <>
                  <button onClick={handleGzipCompress} className="btn-primary h-8 px-3 text-xs" title="Compress/Encrypt text to Gzip">
                    <Archive size={13} weight="duotone" />
                    <span>Compress</span>
                  </button>
                  <button onClick={handleGzipDecompress} className="btn-secondary h-8 px-3 text-xs" title="Decompress/Decrypt Base64 or Hex Gzip">
                    <ArrowsInSimple size={13} />
                    <span>Decompress</span>
                  </button>
                  <div className="flex items-center gap-0.5 bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] h-8 text-[11px] font-mono">
                    {(['gzip', 'deflate'] as const).map(algo => (
                      <button
                        key={algo}
                        onClick={() => setGzipAlgorithm(algo)}
                        className={`h-full px-2 rounded-md uppercase font-medium transition-all cursor-pointer ${
                          gzipAlgorithm === algo
                            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                        }`}
                        title={`Algorithm: ${algo}`}
                      >
                        {algo}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-0.5 bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] h-8 text-[11px] font-mono">
                    {(['base64', 'hex'] as const).map(fmt => (
                      <button
                        key={fmt}
                        onClick={() => setGzipFormat(fmt)}
                        className={`h-full px-2 rounded-md uppercase font-medium transition-all cursor-pointer ${
                          gzipFormat === fmt
                            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                        }`}
                        title={`Format: ${fmt}`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                  <label className="btn-secondary h-8 px-2.5 text-xs cursor-pointer" title="Upload .gz file directly to decompress">
                    <UploadSimple size={13} />
                    <span>Upload .gz</span>
                    <input type="file" onChange={handleGzipFileUpload} accept=".gz,.gzip,.deflate,.bin" className="hidden" />
                  </label>
                  {gzipRawBytes && (
                    <button onClick={handleDownloadGz} className="btn-secondary h-8 px-2.5 text-xs" title="Download compressed .gz file">
                      <AnimatedDownload size={13} />
                      <span>Save .gz</span>
                    </button>
                  )}
                </>
              )}
              {activeTool === 'base64' && (
                <>
                  <button onClick={handleBase64Encode} className="btn-primary h-8 px-3 text-xs">Encode Base64</button>
                  <button onClick={handleBase64Decode} className="btn-secondary h-8 px-3 text-xs">Decode Base64</button>
                </>
              )}
              {activeTool === 'url' && (
                <>
                  <button onClick={handleUrlEncode} className="btn-primary h-8 px-3 text-xs">URL Encode</button>
                  <button onClick={handleUrlDecode} className="btn-secondary h-8 px-3 text-xs">URL Decode</button>
                </>
              )}
              {activeTool === 'case' && (
                <>
                  <button onClick={() => convertCase('camel')} className="btn-secondary h-7 px-2.5 text-xs font-mono">camelCase</button>
                  <button onClick={() => convertCase('kebab')} className="btn-secondary h-7 px-2.5 text-xs font-mono">kebab-case</button>
                  <button onClick={() => convertCase('snake')} className="btn-secondary h-7 px-2.5 text-xs font-mono">snake_case</button>
                  <button onClick={() => convertCase('pascal')} className="btn-secondary h-7 px-2.5 text-xs font-mono">PascalCase</button>
                  <button onClick={() => convertCase('constant')} className="btn-secondary h-7 px-2.5 text-xs font-mono">CONSTANT_CASE</button>
                  <button onClick={() => convertCase('title')} className="btn-secondary h-7 px-2.5 text-xs font-mono">Title Case</button>
                  <button onClick={() => convertCase('upper')} className="btn-secondary h-7 px-2 text-xs font-mono">UPPER</button>
                  <button onClick={() => convertCase('lower')} className="btn-secondary h-7 px-2 text-xs font-mono">lower</button>
                </>
              )}
              {activeTool === 'hash' && (
                <>
                  <button onClick={() => generateHash('SHA-256')} className="btn-primary h-8 px-3 text-xs">SHA-256</button>
                  <button onClick={() => generateHash('SHA-512')} className="btn-secondary h-8 px-3 text-xs">SHA-512</button>
                  <button onClick={() => generateHash('SHA-1')} className="btn-secondary h-8 px-3 text-xs">SHA-1</button>
                </>
              )}
              {activeTool === 'jwt' && (
                <button onClick={decodeJwt} className="btn-primary h-8 px-3 text-xs">Decode Token</button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => {
                  const tmp = inputVal;
                  setInputVal(outputVal);
                  setOutputVal(tmp);
                }} 
                className="btn-secondary h-8 px-2.5 text-xs"
                title="Swap Input & Output"
              >
                <AnimatedSwap size={13} />
                <span>Swap</span>
              </button>
              <button 
                onClick={() => {
                  setInputVal('');
                  setOutputVal('');
                  setStatusMsg('');
                  setGzipStats(null);
                  setGzipRawBytes(null);
                }} 
                className="btn-secondary h-8 w-8 p-0 flex items-center justify-center text-red-500 hover:text-red-600"
                title="Clear"
              >
                <AnimatedTrash size={13} />
              </button>
            </div>
          </div>

          {activeTool === 'gzip' && gzipStats && (
            <div className="px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#111216]/80 border border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
              <div className="flex items-center gap-4 flex-wrap text-zinc-500 dark:text-zinc-400">
                <span>Raw <strong className="font-mono text-zinc-900 dark:text-zinc-100 ml-0.5">{gzipStats.originalSize} B</strong></span>
                <span>Compressed <strong className="font-mono text-[#ff6b00] ml-0.5">{gzipStats.compressedSize} B</strong></span>
                <span>Ratio <strong className={`font-mono ml-0.5 ${gzipStats.ratio >= 0 ? "text-emerald-500" : "text-amber-500"}`}>
                  {gzipStats.ratio >= 0 ? `${gzipStats.ratio.toFixed(1)}% smaller` : 'expanded'}
                </strong></span>
              </div>
              <span className="text-[11px] font-mono text-zinc-400">
                {gzipAlgorithm.toUpperCase()} • {gzipFormat.toUpperCase()}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
            <div className="card flex flex-col overflow-hidden p-0">
              <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
                <span>
                  {activeTool === 'gzip' ? 'Input Payload (Plaintext or Base64 / Hex)' : 'Input Payload'}
                </span>
                <span className="text-[11px] font-mono text-zinc-400">{inputVal.length} chars</span>
              </div>
              <textarea
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={activeTool === 'gzip' ? "Paste plaintext to compress, or Base64/Hex to decompress..." : "Paste or type content here..."}
                className="flex-1 w-full p-3.5 font-mono text-xs outline-none resize-none bg-transparent text-zinc-900 dark:text-zinc-100 select-text leading-relaxed"
              />
            </div>

            <div className="card flex flex-col overflow-hidden p-0">
              <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
                <span>
                  {activeTool === 'gzip' ? `Result (${gzipFormat.toUpperCase()} or Decoded Plaintext)` : 'Output Result'}
                </span>
                <button onClick={() => copyToClipboard(outputVal)} className="btn-terminal">
                  <AnimatedCopyCheck copied={copied} size={12} />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={outputVal}
                placeholder="Transformed output appears here..."
                className="flex-1 w-full p-3.5 font-mono text-xs outline-none resize-none bg-zinc-50/40 dark:bg-white/[0.015] dark:text-zinc-100 text-zinc-900 select-text leading-relaxed"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
