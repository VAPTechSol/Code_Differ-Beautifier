export interface ToolUsageRecord {
  count: number;
  lastUsedAt: number;
}

export type ToolUsageMap = Record<string, ToolUsageRecord>;

export type AnalyticsSink = (event: {
  type: 'tool_opened';
  key: string;
  timestamp: number;
}) => void;

const USAGE_STORAGE_KEY = 'align-studio-tool-usage';
let externalSink: AnalyticsSink | null = null;

/**
 * Register a remote analytics sink (e.g. PostHog, Supabase, Vercel Analytics)
 * to receive tool_opened events without changing UI components.
 */
export function setAnalyticsSink(sink: AnalyticsSink | null) {
  externalSink = sink;
}

export function getUsageMap(): ToolUsageMap {
  try {
    const raw = localStorage.getItem(USAGE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ToolUsageMap) : {};
  } catch {
    return {};
  }
}

export function trackToolUsage(key: string): ToolUsageMap {
  const now = Date.now();
  const current = getUsageMap();
  const prev = current[key];
  const next: ToolUsageMap = {
    ...current,
    [key]: {
      count: (prev?.count ?? 0) + 1,
      lastUsedAt: now
    }
  };

  try {
    localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }

  if (externalSink) {
    try {
      externalSink({ type: 'tool_opened', key, timestamp: now });
    } catch {
      // Never break UI on analytics error
    }
  }

  return next;
}

export function getTopUsedKeys(usageMap?: ToolUsageMap | null, limit = 4): string[] {
  if (!usageMap || typeof usageMap !== 'object') return [];
  return Object.entries(usageMap)
    .sort((a, b) => {
      if (b[1].count !== a[1].count) return b[1].count - a[1].count;
      return b[1].lastUsedAt - a[1].lastUsedAt;
    })
    .slice(0, limit)
    .map(([key]) => key);
}

export interface DetectedFormat {
  formatLabel: string;
  targetKey: string;
  actionLabel: string;
}

/**
 * Inspects pasted/typed text in the Home search bar and suggests the best matching tool.
 */
export function detectInputTool(raw: string): DetectedFormat | null {
  const text = raw.trim();
  if (text.length < 3) return null;

  // JWT: header.payload.signature
  if (/^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/.test(text)) {
    return { formatLabel: 'JWT Token', targetKey: 'toolbox:jwt', actionLabel: 'Decode in JWT Decode' };
  }

  // cURL command
  if (/^curl\s+/i.test(text)) {
    return { formatLabel: 'cURL Command', targetKey: 'toolbox:curl', actionLabel: 'Convert in cURL Tool' };
  }

  // JSON object or array
  if ((text.startsWith('{') && text.endsWith('}')) || (text.startsWith('[') && text.endsWith(']'))) {
    try {
      JSON.parse(text);
      return { formatLabel: 'Valid JSON', targetKey: 'toolbox:json', actionLabel: 'Format in JSON Studio' };
    } catch {
      // Fall through if not valid JSON
    }
  }

  // SVG
  if (/^<svg[\s>]/i.test(text)) {
    return { formatLabel: 'SVG Markup', targetKey: 'design:svg', actionLabel: 'Optimize in SVG Studio' };
  }

  // HTML
  if (/^<!doctype\s+html|^<html[\s>]|^<(div|section|main|header|body)[\s>]/i.test(text)) {
    return { formatLabel: 'HTML Snippet', targetKey: 'tab:html-css', actionLabel: 'Preview in HTML / CSS' };
  }

  // Mermaid Diagram
  if (/^(graph\s+(TD|LR|RL|BT)|flowchart\s+|sequenceDiagram|erDiagram|classDiagram|stateDiagram)/m.test(text)) {
    return { formatLabel: 'Mermaid Syntax', targetKey: 'tab:diagrams', actionLabel: 'Render in Mermaid Diagrams' };
  }

  // SQL Query
  if (/^(SELECT|WITH|INSERT\s+INTO|UPDATE\s+\w+|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE)\b/i.test(text)) {
    return { formatLabel: 'SQL Query', targetKey: 'tab:sql-compare', actionLabel: 'Open in SQL Compare' };
  }

  // Hex Color
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(text)) {
    return { formatLabel: 'Hex Color', targetKey: 'design:colors', actionLabel: 'Check in Colors & WCAG' };
  }

  // UUID
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text)) {
    return { formatLabel: 'UUID', targetKey: 'toolbox:uuid', actionLabel: 'Open in UUID & IDs' };
  }

  // 5-field Cron
  if (/^(\*|[0-9*/,-]+)\s+(\*|[0-9*/,-]+)\s+(\*|[0-9*/,-]+)\s+(\*|[0-9*/,-]+)\s+(\*|[0-9*/,-]+)$/.test(text)) {
    return { formatLabel: 'Cron Expression', targetKey: 'toolbox:cron', actionLabel: 'Explain in Cron Parser' };
  }

  // Unix Timestamp (10 or 13 digits)
  if (/^\d{10}(\d{3})?$/.test(text)) {
    return { formatLabel: 'Unix Timestamp', targetKey: 'toolbox:timestamp', actionLabel: 'Convert in Timestamp' };
  }

  // URL
  if (/^https?:\/\/\S+$/i.test(text)) {
    return { formatLabel: 'URL', targetKey: 'toolbox:url', actionLabel: 'Inspect in URL Encode' };
  }

  return null;
}
