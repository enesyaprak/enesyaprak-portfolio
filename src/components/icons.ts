/** src/icons içindeki her .svg otomatik kullanılabilir; yeni logo için dosyayı koymak yeter. */
import type { SvgComponent } from 'astro/types';

const files = import.meta.glob<{ default: SvgComponent }>('../icons/*.svg', { eager: true });

export const icons: Record<string, SvgComponent> = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => [path.split('/').pop()!.replace('.svg', ''), mod.default])
);

export type IconName = string;
