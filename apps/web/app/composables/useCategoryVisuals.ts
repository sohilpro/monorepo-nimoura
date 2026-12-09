// composables/useCategoryVisuals.ts
import { useCategoryIcon } from './useCategoryIcon';

export interface CategoryVisualMeta {
  image: string;
  badge?: string;
  keywords?: string;
  gradientClass: string;
  glowColor: string;
}

/**
 * اطلاعات بصری دسته‌بندی را صرفاً از داده‌های واقعی API می‌خواند (بدون تصویر یا متن فیک).
 */
export function useCategoryVisuals(
  slug?: string | null,
  _name?: string | null,
  overrides?: {
    image?: string | null;
    badge?: string | null;
    icon?: string | null;
  },
) {
  const normalizedSlug = (slug ?? '').trim().toLowerCase();

  const meta: CategoryVisualMeta = {
    image: overrides?.image?.trim() || '',
    badge: overrides?.badge?.trim() || undefined,
    gradientClass: 'from-nimoura-primary/10 to-nimoura-accent/15',
    glowColor: 'rgba(183, 110, 121, 0.2)',
  };

  const iconComponent = useCategoryIcon(normalizedSlug);

  return {
    meta,
    icon: iconComponent,
  };
}
