import type { Icon } from '@phosphor-icons/react';
import {
  Palette,
  SquareHalf,
  Gradient,
  FileSvg,
  GridFour
} from '@phosphor-icons/react';

export type DesignToolId = 'colors' | 'shadows' | 'gradients' | 'svg' | 'layout';

export interface DesignToolMeta {
  id: DesignToolId;
  label: string;
  description: string;
  icon: Icon;
}

export const DESIGN_ITEMS: DesignToolMeta[] = [
  { id: 'colors', label: 'Colors & WCAG', description: '10-step palette scale & AA/AAA contrast checker', icon: Palette },
  { id: 'shadows', label: 'Shadows & Glass', description: 'Box-shadow layers, backdrop blur & radius lab', icon: SquareHalf },
  { id: 'gradients', label: 'Gradients', description: 'Multi-stop linear, radial & conic CSS gradients', icon: Gradient },
  { id: 'svg', label: 'SVG Optimizer', description: 'Preview, minify SVG & convert to React JSX', icon: FileSvg },
  { id: 'layout', label: 'Layout & Type', description: 'Flex/Grid playground & fluid clamp() scale', icon: GridFour }
];
