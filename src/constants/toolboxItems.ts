import type { ComponentType } from 'react';
import {
  FileJson,
  Regex,
  ListOrdered,
  FileArchive,
  Fingerprint,
  Clock,
  CalendarClock,
  Binary,
  Link2,
  Type,
  ShieldCheck,
  KeyRound,
  FileEdit
} from 'lucide-react';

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
  | 'scratchpad';

export interface ToolboxItemMeta {
  id: ToolCategory;
  label: string;
  description: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

export const TOOLBOX_ITEMS: ToolboxItemMeta[] = [
  { id: 'json', label: 'JSON Studio', description: 'Validate, format & minify JSON', icon: FileJson },
  { id: 'regex', label: 'Regex Lab', description: 'Live regex matcher & capture groups', icon: Regex },
  { id: 'text-tools', label: 'Text & Lists', description: 'Sort, dedupe, trim & format lines', icon: ListOrdered },
  { id: 'gzip', label: 'Gzip Encrypt', description: 'Compress & decompress Gzip/Deflate', icon: FileArchive },
  { id: 'uuid', label: 'UUID & IDs', description: 'Generate UUID v4, ULIDs & Hex tokens', icon: Fingerprint },
  { id: 'timestamp', label: 'Timestamp', description: 'Unix epoch ↔ ISO & local date', icon: Clock },
  { id: 'cron', label: 'Cron Parser', description: 'Explain 5-field cron & next runs', icon: CalendarClock },
  { id: 'base64', label: 'Base64', description: 'UTF-8 safe Base64 encode & decode', icon: Binary },
  { id: 'url', label: 'URL Encode', description: 'Encode & decode URI components', icon: Link2 },
  { id: 'case', label: 'Case Convert', description: 'camel, snake, kebab & PascalCase', icon: Type },
  { id: 'hash', label: 'Hash & SHA', description: 'SHA-256, SHA-512 & SHA-1 digests', icon: ShieldCheck },
  { id: 'jwt', label: 'JWT Inspector', description: 'Decode JWT header & payload claims', icon: KeyRound },
  { id: 'scratchpad', label: 'Scratchpad', description: 'Auto-saved offline notes buffer', icon: FileEdit }
];
