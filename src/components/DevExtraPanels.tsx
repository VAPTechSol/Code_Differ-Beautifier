import React, { useState, useMemo } from 'react';
import {
  ListChecks,
  TerminalWindow,
  CodeBlock,
  Eye,
  EyeSlash
} from '@phosphor-icons/react';
import {
  AnimatedCopyCheck,
  AnimatedDownload,
  AnimatedShield,
  AnimatedSparkle
} from './AnimatedIcons';
import {
  compareEnvTexts,
  maskEnvValue,
  convertCurlToCode,
  HTTP_STATUS_CODES,
  jsonToTypeScriptAndZod,
  generateMockDataset
} from '../utils/devExtraUtils';

interface DevExtraPanelsProps {
  tool: 'env' | 'curl' | 'schema';
  envLeft: string;
  onEnvLeftChange: (val: string) => void;
  curlInput: string;
  onCurlInputChange: (val: string) => void;
}

export const DEFAULT_ENV_LEFT = `APP_ENV=local
PORT=5173
API_BASE_URL=http://localhost:8080/api
JWT_SECRET=dev_local_secret_928374
STRIPE_API_KEY=sk_test_51N9xLocalDummyKey
ENABLE_CACHE=false
LOG_LEVEL=debug`;

const DEFAULT_ENV_RIGHT = `APP_ENV=production
PORT=443
API_BASE_URL=https://api.alignstudio.dev/v1
JWT_SECRET=prod_rotated_secret_88392011
SENTRY_DSN=https://public@sentry.io/12345
ENABLE_CACHE=true
LOG_LEVEL=warn`;

export const DEFAULT_CURL = `curl -X POST https://api.alignstudio.dev/v1/diff/analyze \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer demo_token_123" \\
  -d '{"language":"typescript","ignoreWhitespace":true}'`;

const DEFAULT_SCHEMA_JSON = `{
  "id": "usr_01JABC98",
  "name": "Aarav Patel",
  "verified": true,
  "score": 98.5,
  "tags": ["frontend", "typescript"],
  "settings": {
    "theme": "light",
    "secretShield": true
  }
}`;

export const DevExtraPanels: React.FC<DevExtraPanelsProps> = ({
  tool,
  envLeft,
  onEnvLeftChange: setEnvLeft,
  curlInput,
  onCurlInputChange: setCurlInput
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Env Compare states
  const [envRight, setEnvRight] = useState(DEFAULT_ENV_RIGHT);
  const [maskSecrets, setMaskSecrets] = useState(true);
  const [envFilter, setEnvFilter] = useState<'all' | 'changed'>('all');

  // cURL Converter states
  const [curlTarget, setCurlTarget] = useState<'fetch' | 'axios' | 'python'>('fetch');
  const [showHttpCodes, setShowHttpCodes] = useState(false);

  // TS/Zod & Mock states
  const [schemaMode, setSchemaMode] = useState<'infer' | 'mock'>('infer');
  const [schemaJson, setSchemaJson] = useState(DEFAULT_SCHEMA_JSON);
  const [rootTypeName, setRootTypeName] = useState('UserProfile');
  const [schemaTarget, setSchemaTarget] = useState<'ts' | 'zod'>('ts');
  const [mockCount, setMockCount] = useState(6);
  const [mockFormat, setMockFormat] = useState<'json' | 'csv'>('json');

  const copyText = (text: string, key: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const envDiff = useMemo(() => compareEnvTexts(envLeft, envRight), [envLeft, envRight]);
  const visibleEnvRows = useMemo(
    () => (envFilter === 'changed' ? envDiff.rows.filter((r) => r.status !== 'same') : envDiff.rows),
    [envDiff.rows, envFilter]
  );

  const curlResult = useMemo(() => convertCurlToCode(curlInput, curlTarget), [curlInput, curlTarget]);
  const inferredSchema = useMemo(() => jsonToTypeScriptAndZod(schemaJson, rootTypeName), [schemaJson, rootTypeName]);
  const mockOutput = useMemo(() => generateMockDataset(mockCount, mockFormat), [mockCount, mockFormat]);

  if (tool === 'env') {
    return (
      <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
        <div className="card px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs">
            <ListChecks size={14} weight="duotone" className="text-[#ff6b00]" />
            <span className="font-mono text-amber-600 dark:text-amber-400">~{envDiff.counts.modified} changed</span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span className="font-mono text-emerald-600 dark:text-emerald-400">+{envDiff.counts.added} added</span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span className="font-mono text-rose-600 dark:text-rose-400">-{envDiff.counts.removed} missing</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setMaskSecrets(!maskSecrets)}
              className={`btn-secondary h-7 px-2.5 text-xs ${maskSecrets ? 'border-[#ff6b00]/40 text-[#ff6b00]' : ''}`}
            >
              <AnimatedShield protectedCount={maskSecrets ? 1 : 0} size={12} />
              <span>{maskSecrets ? 'Secrets Masked' : 'Raw Values'}</span>
              {maskSecrets ? <EyeSlash size={12} /> : <Eye size={12} />}
            </button>
            <button
              onClick={() => setEnvFilter(envFilter === 'all' ? 'changed' : 'all')}
              className="btn-secondary h-7 px-2.5 text-xs"
            >
              {envFilter === 'all' ? 'Show Diffs Only' : 'Show All Keys'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 shrink-0">
          <div className="card p-0 overflow-hidden flex flex-col">
            <div className="h-8 px-3 dark-terminal-header flex items-center justify-between text-[11px] font-medium text-zinc-500">
              <span>.env.local (Left)</span>
              <span className="font-mono">{envLeft.split('\n').length} lines</span>
            </div>
            <textarea
              value={envLeft}
              onChange={(e) => setEnvLeft(e.target.value)}
              rows={5}
              className="p-3 font-mono text-[11px] bg-transparent outline-none resize-none text-zinc-800 dark:text-zinc-200 select-text"
            />
          </div>
          <div className="card p-0 overflow-hidden flex flex-col">
            <div className="h-8 px-3 dark-terminal-header flex items-center justify-between text-[11px] font-medium text-zinc-500">
              <span className="text-[#ff6b00]">.env.production (Right)</span>
              <span className="font-mono">{envRight.split('\n').length} lines</span>
            </div>
            <textarea
              value={envRight}
              onChange={(e) => setEnvRight(e.target.value)}
              rows={5}
              className="p-3 font-mono text-[11px] bg-transparent outline-none resize-none text-zinc-800 dark:text-zinc-200 select-text"
            />
          </div>
        </div>

        <div className="card p-0 overflow-hidden flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead className="sticky top-0 bg-zinc-50 dark:bg-[#111216] border-b border-zinc-200 dark:border-white/[0.08] text-[11px] font-sans text-zinc-500">
                <tr>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Key</th>
                  <th className="py-2 px-3">Left Value</th>
                  <th className="py-2 px-3">Right Value</th>
                </tr>
              </thead>
              <tbody>
                {visibleEnvRows.map((row) => (
                  <tr key={row.key} className="border-b border-zinc-100 dark:border-white/[0.05] hover:bg-zinc-50/60 dark:hover:bg-white/[0.02]">
                    <td className="py-2 px-3">
                      <span
                        className={`text-[10px] font-sans font-semibold px-2 py-0.5 rounded-full uppercase ${
                          row.status === 'modified'
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            : row.status === 'added'
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : row.status === 'removed'
                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            : 'bg-zinc-100 dark:bg-white/[0.06] text-zinc-500'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-semibold text-zinc-900 dark:text-zinc-100">{row.key}</td>
                    <td className="py-2 px-3 text-zinc-600 dark:text-zinc-300 break-all">
                      {maskEnvValue(row.key, row.leftVal, maskSecrets)}
                    </td>
                    <td className="py-2 px-3 text-zinc-600 dark:text-zinc-300 break-all">
                      {maskEnvValue(row.key, row.rightVal, maskSecrets)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (tool === 'curl') {
    return (
      <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
        <div className="card px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <TerminalWindow size={14} weight="duotone" className="text-[#ff6b00]" />
            <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
              {([
                { id: 'fetch', label: 'JS Fetch' },
                { id: 'axios', label: 'Axios' },
                { id: 'python', label: 'Python' }
              ] as const).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setCurlTarget(t.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                    curlTarget === t.id ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#ff6b00]/10 text-[#ff6b00] font-semibold">
              {curlResult.method}
            </span>
          </div>

          <button
            onClick={() => setShowHttpCodes(!showHttpCodes)}
            className="btn-secondary h-7 px-2.5 text-xs"
          >
            {showHttpCodes ? 'Hide HTTP Codes' : 'HTTP Status Reference'}
          </button>
        </div>

        {showHttpCodes && (
          <div className="card p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2 shrink-0 text-[11px] max-h-40 overflow-y-auto">
            {HTTP_STATUS_CODES.map((h) => (
              <div key={h.code} className="p-2 rounded-lg bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.07]">
                <span className={`font-mono font-bold block ${h.code < 300 ? 'text-emerald-500' : h.code < 400 ? 'text-sky-500' : h.code < 500 ? 'text-amber-500' : 'text-rose-500'}`}>
                  {h.code} {h.text}
                </span>
                <span className="text-[10px] text-zinc-500 block leading-snug mt-0.5">{h.desc}</span>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
          <div className="card p-0 overflow-hidden flex flex-col">
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
              <span>cURL Command</span>
              <button onClick={() => setCurlInput(DEFAULT_CURL)} className="btn-terminal">Sample</button>
            </div>
            <textarea
              value={curlInput}
              onChange={(e) => setCurlInput(e.target.value)}
              placeholder="Paste curl -X POST https://... command here..."
              className="flex-1 p-3.5 font-mono text-xs bg-transparent outline-none resize-none text-zinc-800 dark:text-zinc-200 select-text leading-relaxed"
            />
          </div>

          <div className="card p-0 overflow-hidden flex flex-col">
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
              <span>Generated {curlTarget.toUpperCase()} Client Code</span>
              <button onClick={() => copyText(curlResult.code, 'curl-out')} className="btn-terminal">
                <AnimatedCopyCheck copied={copiedKey === 'curl-out'} size={12} />
                <span>{copiedKey === 'curl-out' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              readOnly
              value={curlResult.code}
              className="flex-1 p-3.5 font-mono text-xs bg-zinc-50/40 dark:bg-white/[0.015] outline-none resize-none text-zinc-800 dark:text-zinc-200 select-text leading-relaxed"
            />
          </div>
        </div>
      </div>
    );
  }

  // tool === 'schema'
  const schemaOutText = schemaMode === 'mock' ? mockOutput : (schemaTarget === 'zod' ? inferredSchema.zod : inferredSchema.ts);

  const downloadMockFile = () => {
    const blob = new Blob([schemaOutText], { type: mockFormat === 'csv' && schemaMode === 'mock' ? 'text/csv' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = schemaMode === 'mock' ? `mock-data.${mockFormat}` : `schema.${schemaTarget === 'zod' ? 'zod.ts' : 'd.ts'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
      <div className="card px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          <CodeBlock size={14} weight="duotone" className="text-[#ff6b00]" />
          <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
            <button
              onClick={() => setSchemaMode('infer')}
              className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                schemaMode === 'infer' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
              }`}
            >
              JSON → TS / Zod
            </button>
            <button
              onClick={() => setSchemaMode('mock')}
              className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                schemaMode === 'mock' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
              }`}
            >
              Mock Data Generator
            </button>
          </div>

          {schemaMode === 'infer' ? (
            <>
              <input
                type="text"
                value={rootTypeName}
                onChange={(e) => setRootTypeName(e.target.value)}
                placeholder="RootTypeName"
                className="h-7 px-2.5 text-xs font-mono rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-white/[0.04] outline-none w-32"
              />
              <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
                {(['ts', 'zod'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setSchemaTarget(t)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase cursor-pointer ${
                      schemaTarget === t ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <select value={mockCount} onChange={(e) => setMockCount(Number(e.target.value))} className="h-7 px-2 text-xs">
                {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n} rows</option>)}
              </select>
              <div className="flex items-center bg-zinc-100 dark:bg-white/[0.05] p-0.5 rounded-lg">
                {(['json', 'csv'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setMockFormat(f)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono uppercase cursor-pointer ${
                      mockFormat === f ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs' : 'text-zinc-500'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={() => copyText(schemaOutText, 'schema-out')} className="btn-secondary h-7 px-2.5 text-xs">
            <AnimatedCopyCheck copied={copiedKey === 'schema-out'} size={12} />
            <span>{copiedKey === 'schema-out' ? 'Copied' : 'Copy'}</span>
          </button>
          <button onClick={downloadMockFile} className="group btn-primary h-7 px-2.5 text-xs">
            <AnimatedDownload size={12} />
            <span>Download</span>
          </button>
        </div>
      </div>

      {schemaMode === 'infer' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1 min-h-0">
          <div className="card p-0 overflow-hidden flex flex-col">
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
              <span>Sample JSON Payload</span>
              <button onClick={() => setSchemaJson(DEFAULT_SCHEMA_JSON)} className="btn-terminal">
                <AnimatedSparkle size={11} className="text-[#ff6b00]" />
                <span>Sample</span>
              </button>
            </div>
            <textarea
              value={schemaJson}
              onChange={(e) => setSchemaJson(e.target.value)}
              className="flex-1 p-3.5 font-mono text-xs bg-transparent outline-none resize-none text-zinc-800 dark:text-zinc-200 select-text leading-relaxed"
            />
          </div>

          <div className="card p-0 overflow-hidden flex flex-col">
            <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
              <span>{schemaTarget === 'zod' ? 'Zod Schema Output' : 'TypeScript Interfaces'}</span>
              {inferredSchema.error && <span className="text-rose-500 text-[11px]">Invalid JSON</span>}
            </div>
            <textarea
              readOnly
              value={inferredSchema.error ? `// ${inferredSchema.error}` : schemaOutText}
              className="flex-1 p-3.5 font-mono text-xs bg-zinc-50/40 dark:bg-white/[0.015] outline-none resize-none text-zinc-800 dark:text-zinc-200 select-text leading-relaxed"
            />
          </div>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden flex-1 min-h-0 flex flex-col">
          <div className="h-9 px-3.5 dark-terminal-header flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-300">
            <span>Generated Mock Dataset ({mockCount} {mockFormat.toUpperCase()} records)</span>
          </div>
          <textarea
            readOnly
            value={mockOutput}
            className="flex-1 p-3.5 font-mono text-xs bg-zinc-50/40 dark:bg-white/[0.015] outline-none resize-none text-zinc-800 dark:text-zinc-200 select-text leading-relaxed"
          />
        </div>
      )}
    </div>
  );
};
