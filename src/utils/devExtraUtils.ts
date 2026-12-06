export interface EnvDiffRow {
  key: string;
  leftVal: string | null;
  rightVal: string | null;
  status: 'same' | 'modified' | 'added' | 'removed';
}

const SECRET_KEY_RE = /(secret|token|key|pass|pwd|auth|dsn|credential|private|jwt)/i;

export function maskEnvValue(key: string, val: string | null, maskSensitive: boolean): string {
  if (val === null) return '—';
  if (!maskSensitive) return val;
  if (SECRET_KEY_RE.test(key) && val.length > 0) {
    if (val.length <= 4) return '••••';
    return `${val.slice(0, 2)}••••${val.slice(-2)}`;
  }
  return val;
}

export function parseEnvText(text: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const withoutExport = line.startsWith('export ') ? line.slice(7).trim() : line;
    const eqIdx = withoutExport.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = withoutExport.slice(0, eqIdx).trim();
    let value = withoutExport.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    map[key] = value;
  }
  return map;
}

export function compareEnvTexts(leftText: string, rightText: string): {
  rows: EnvDiffRow[];
  counts: { same: number; modified: number; added: number; removed: number };
} {
  const left = parseEnvText(leftText);
  const right = parseEnvText(rightText);
  const allKeys = Array.from(new Set([...Object.keys(left), ...Object.keys(right)])).sort();

  const counts = { same: 0, modified: 0, added: 0, removed: 0 };
  const rows: EnvDiffRow[] = allKeys.map((key) => {
    const hasL = Object.prototype.hasOwnProperty.call(left, key);
    const hasR = Object.prototype.hasOwnProperty.call(right, key);
    const leftVal = hasL ? left[key] : null;
    const rightVal = hasR ? right[key] : null;

    let status: EnvDiffRow['status'] = 'same';
    if (!hasL && hasR) status = 'added';
    else if (hasL && !hasR) status = 'removed';
    else if (leftVal !== rightVal) status = 'modified';

    counts[status] += 1;
    return { key, leftVal, rightVal, status };
  });

  return { rows, counts };
}

function tokenizeShellArgs(input: string): string[] {
  const normalized = input.replace(/\\\r?\n/g, ' ').trim();
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else if (ch === '\\' && quote === '"' && i + 1 < normalized.length) {
        i += 1;
        current += normalized[i];
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

export function convertCurlToCode(
  curlInput: string,
  target: 'fetch' | 'axios' | 'python'
): { code: string; method: string; url: string } {
  const tokens = tokenizeShellArgs(curlInput);
  if (tokens.length === 0) {
    return { code: '// Paste a curl command to convert', method: 'GET', url: '' };
  }

  let method = '';
  let url = '';
  const headers: Record<string, string> = {};
  let body = '';

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === 'curl') continue;
    if ((t === '-X' || t === '--request') && tokens[i + 1]) {
      method = tokens[++i].toUpperCase();
    } else if ((t === '-H' || t === '--header') && tokens[i + 1]) {
      const h = tokens[++i];
      const colonIdx = h.indexOf(':');
      if (colonIdx > 0) {
        headers[h.slice(0, colonIdx).trim()] = h.slice(colonIdx + 1).trim();
      }
    } else if (
      (t === '-d' || t === '--data' || t === '--data-raw' || t === '--data-binary') &&
      tokens[i + 1]
    ) {
      body = tokens[++i];
      if (!method) method = 'POST';
    } else if (t === '--url' && tokens[i + 1]) {
      url = tokens[++i];
    } else if (!t.startsWith('-') && !url && /^https?:\/\//i.test(t)) {
      url = t;
    } else if (!t.startsWith('-') && !url) {
      url = t;
    }
  }

  if (!method) method = body ? 'POST' : 'GET';
  if (!url) url = 'https://api.example.com/endpoint';

  const hasHeaders = Object.keys(headers).length > 0;
  let parsedJsonBody: unknown = null;
  if (body) {
    try {
      parsedJsonBody = JSON.parse(body);
    } catch {
      parsedJsonBody = null;
    }
  }

  if (target === 'fetch') {
    const opts: string[] = [`  method: '${method}'`];
    if (hasHeaders) {
      opts.push(`  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, '\n  ')}`);
    }
    if (body) {
      opts.push(
        parsedJsonBody !== null
          ? `  body: JSON.stringify(${JSON.stringify(parsedJsonBody, null, 4).replace(/\n/g, '\n  ')})`
          : `  body: ${JSON.stringify(body)}`
      );
    }
    return {
      method,
      url,
      code: `const response = await fetch('${url}', {\n${opts.join(',\n')}\n});\nconst data = await response.json();`
    };
  }

  if (target === 'axios') {
    const cfg: string[] = [`  method: '${method.toLowerCase()}'`, `  url: '${url}'`];
    if (hasHeaders) {
      cfg.push(`  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, '\n  ')}`);
    }
    if (body) {
      cfg.push(
        parsedJsonBody !== null
          ? `  data: ${JSON.stringify(parsedJsonBody, null, 4).replace(/\n/g, '\n  ')}`
          : `  data: ${JSON.stringify(body)}`
      );
    }
    return {
      method,
      url,
      code: `import axios from 'axios';\n\nconst { data } = await axios({\n${cfg.join(',\n')}\n});`
    };
  }

  // python requests
  const pyLines = [`import requests`, ``, `url = "${url}"`];
  if (hasHeaders) {
    pyLines.push(`headers = ${JSON.stringify(headers, null, 2)}`);
  }
  if (body) {
    pyLines.push(
      parsedJsonBody !== null
        ? `payload = ${JSON.stringify(parsedJsonBody, null, 2)}`
        : `payload = ${JSON.stringify(body)}`
    );
  }
  const args = ['url'];
  if (hasHeaders) args.push('headers=headers');
  if (body) args.push(parsedJsonBody !== null ? 'json=payload' : 'data=payload');
  pyLines.push(`response = requests.${method.toLowerCase()}(${args.join(', ')})`);
  pyLines.push(`print(response.json())`);
  return { method, url, code: pyLines.join('\n') };
}

export const HTTP_STATUS_CODES = [
  { code: 200, text: 'OK', desc: 'Standard success response' },
  { code: 201, text: 'Created', desc: 'New resource created' },
  { code: 204, text: 'No Content', desc: 'Success with empty body' },
  { code: 304, text: 'Not Modified', desc: 'Cached ETag / response valid' },
  { code: 400, text: 'Bad Request', desc: 'Validation or syntax error' },
  { code: 401, text: 'Unauthorized', desc: 'Missing or invalid credentials' },
  { code: 403, text: 'Forbidden', desc: 'Authenticated but lacks permission' },
  { code: 404, text: 'Not Found', desc: 'Requested resource missing' },
  { code: 409, text: 'Conflict', desc: 'Duplicate or state conflict' },
  { code: 422, text: 'Unprocessable Entity', desc: 'Semantic payload validation failed' },
  { code: 429, text: 'Too Many Requests', desc: 'Rate limit exceeded' },
  { code: 500, text: 'Internal Server Error', desc: 'Unhandled server exception' },
  { code: 502, text: 'Bad Gateway', desc: 'Invalid upstream response' },
  { code: 503, text: 'Service Unavailable', desc: 'Server overloaded or in maintenance' }
];

function capitalizeType(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9]/g, ' ').trim();
  if (!clean) return 'RootObject';
  return clean
    .split(/\s+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

export function jsonToTypeScriptAndZod(
  jsonText: string,
  rootName = 'Payload'
): { ts: string; zod: string; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    return { ts: '', zod: '', error: err instanceof Error ? err.message : 'Invalid JSON' };
  }

  const tsBlocks: string[] = [];
  const zodBlocks: string[] = [];
  const seenNames = new Set<string>();

  const inferTs = (val: unknown, nameHint: string): string => {
    if (val === null) return 'null';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'unknown[]';
      const inner = inferTs(val[0], `${nameHint}Item`);
      return `${inner}[]`;
    }
    if (typeof val === 'object') {
      const typeName = capitalizeType(nameHint);
      if (!seenNames.has(`ts:${typeName}`)) {
        seenNames.add(`ts:${typeName}`);
        const entries = Object.entries(val as Record<string, unknown>);
        const fields = entries.map(([k, v]) => {
          const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
          return `  ${safeKey}: ${inferTs(v, k)};`;
        });
        tsBlocks.push(`export interface ${typeName} {\n${fields.join('\n')}\n}`);
      }
      return typeName;
    }
    return typeof val;
  };

  const inferZod = (val: unknown, nameHint: string): string => {
    if (val === null) return 'z.null()';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'z.array(z.unknown())';
      return `z.array(${inferZod(val[0], `${nameHint}Item`)})`;
    }
    if (typeof val === 'object') {
      const schemaName = `${capitalizeType(nameHint)}Schema`;
      if (!seenNames.has(`zod:${schemaName}`)) {
        seenNames.add(`zod:${schemaName}`);
        const entries = Object.entries(val as Record<string, unknown>);
        const fields = entries.map(([k, v]) => {
          const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
          return `  ${safeKey}: ${inferZod(v, k)},`;
        });
        zodBlocks.push(`export const ${schemaName} = z.object({\n${fields.join('\n')}\n});`);
      }
      return schemaName;
    }
    if (typeof val === 'string') return 'z.string()';
    if (typeof val === 'number') return 'z.number()';
    if (typeof val === 'boolean') return 'z.boolean()';
    return 'z.unknown()';
  };

  const rootTs = inferTs(parsed, rootName);
  const rootZod = inferZod(parsed, rootName);

  const tsOutput =
    tsBlocks.length > 0
      ? tsBlocks.join('\n\n')
      : `export type ${capitalizeType(rootName)} = ${rootTs};`;

  const zodOutput =
    `import { z } from 'zod';\n\n` +
    (zodBlocks.length > 0
      ? zodBlocks.join('\n\n')
      : `export const ${capitalizeType(rootName)}Schema = ${rootZod};`);

  return { ts: tsOutput, zod: zodOutput };
}

const FIRST_NAMES = ['Aarav', 'Maya', 'Liam', 'Sophia', 'Noah', 'Zoya', 'Ethan', 'Priya', 'Lucas', 'Ananya'];
const LAST_NAMES = ['Patel', 'Sharma', 'Chen', 'Rivera', 'Walker', 'Nair', 'Kim', 'Brooks', 'Mehta', 'Hayes'];
const ROLES = ['Frontend Engineer', 'Product Designer', 'Backend Architect', 'QA Lead', 'DevOps Engineer'];
const PLANS = ['pro', 'team', 'enterprise', 'starter'];

export function generateMockDataset(count: number, format: 'json' | 'csv'): string {
  const safeCount = Math.max(1, Math.min(50, count));
  const records = Array.from({ length: safeCount }, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3 + 1) % LAST_NAMES.length];
    const fullName = `${first} ${last}`;
    const email = `${first.toLowerCase()}.${last.toLowerCase()}@example.dev`;
    return {
      id: crypto.randomUUID(),
      name: fullName,
      email,
      role: ROLES[i % ROLES.length],
      plan: PLANS[i % PLANS.length],
      active: i % 5 !== 0,
      createdAt: new Date(Date.now() - i * 86_400_000).toISOString()
    };
  });

  if (format === 'json') {
    return JSON.stringify(records, null, 2);
  }

  const headers = Object.keys(records[0]);
  const rows = records.map((row) =>
    headers.map((h) => JSON.stringify((row as Record<string, unknown>)[h])).join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
