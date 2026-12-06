import type { Icon } from '@phosphor-icons/react';
import {
  BracketsCurly,
  Asterisk,
  ListNumbers,
  FileArchive,
  Fingerprint,
  Clock,
  CalendarDots,
  Binary,
  Link,
  TextAa,
  ShieldCheck,
  Key,
  NotePencil,
  ListChecks,
  TerminalWindow,
  CodeBlock
} from '@phosphor-icons/react';

export type ToolCategory =
  | 'json'
  | 'regex'
  | 'text-tools'
  | 'gzip'
  | 'uuid'
  | 'timestamp'
  | 'cron'
  | 'base64'
  | 'url'
  | 'case'
  | 'hash'
  | 'jwt'
  | 'env'
  | 'curl'
  | 'schema'
  | 'scratchpad';

export interface ToolboxItemMeta {
  id: ToolCategory;
  label: string;
  description: string;
  icon: Icon;
}

export const TOOLBOX_ITEMS: ToolboxItemMeta[] = [
  { id: 'json', label: 'JSON Studio', description: 'Validate, format & minify JSON', icon: BracketsCurly },
  { id: 'regex', label: 'Regex Lab', description: 'Live regex matcher & capture groups', icon: Asterisk },
  { id: 'text-tools', label: 'Text & Lists', description: 'Sort, dedupe, trim & format lines', icon: ListNumbers },
  { id: 'gzip', label: 'Gzip Encrypt', description: 'Compress & decompress Gzip/Deflate', icon: FileArchive },
  { id: 'uuid', label: 'UUID & IDs', description: 'Generate UUID v4, ULIDs & Hex tokens', icon: Fingerprint },
  { id: 'timestamp', label: 'Timestamp', description: 'Unix epoch ↔ ISO & local date', icon: Clock },
  { id: 'cron', label: 'Cron Parser', description: 'Explain 5-field cron & next runs', icon: CalendarDots },
  { id: 'base64', label: 'Base64', description: 'UTF-8 safe Base64 encode & decode', icon: Binary },
  { id: 'url', label: 'URL Encode', description: 'Encode & decode URI components', icon: Link },
  { id: 'case', label: 'Case Convert', description: 'camel, snake, kebab & PascalCase', icon: TextAa },
  { id: 'hash', label: 'Hash & SHA', description: 'SHA-256, SHA-512 & SHA-1 digests', icon: ShieldCheck },
  { id: 'jwt', label: 'JWT Inspector', description: 'Decode JWT header & payload claims', icon: Key },
  { id: 'env', label: '.env Compare', description: 'Diff environment configs with secret masking', icon: ListChecks },
  { id: 'curl', label: 'cURL Convert', description: 'cURL to Fetch, Axios, Python & HTTP codes', icon: TerminalWindow },
  { id: 'schema', label: 'TS / Zod & Mock', description: 'JSON to TypeScript/Zod & generate mock data', icon: CodeBlock },
  { id: 'scratchpad', label: 'Scratchpad', description: 'Auto-saved offline notes buffer', icon: NotePencil }
];
