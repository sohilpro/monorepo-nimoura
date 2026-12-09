<template>
  <section
    v-if="loading || resolvedList.length"
    class="mx-auto w-full px-4 lg:container my-8 sm:my-10 lg:my-14"
    :aria-label="effectiveTitle || 'ویترین دسته‌بندی‌ها'"
  >
    <!-- ══ SECTION HEADER ══ -->
    <div
      v-if="effectiveShowHeader && (effectiveTitle || effectiveHighlight || effectiveSubtitle || effectiveBadgeText)"
      class="mb-6 flex flex-col items-start justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end"
    >
      <div class="space-y-1 flex flex-col sm:space-y-1.5">
        <div v-if="effectiveBadgeText" class="flex items-center gap-2">
          <span
            class="inline-flex size-2 rounded-full bg-nimoura-primary animate-pulse"
            aria-hidden="true"
          />
          <span class="text-xs font-medium text-nimoura-primary tracking-wide">
            {{ effectiveBadgeText }}
          </span>
        </div>

        <h2
          v-if="effectiveTitle || effectiveHighlight"
          class="font-modam text-xl font-bold leading-tight text-nimoura-text-800 sm:text-2xl lg:text-3xl"
        >
          {{ effectiveTitle }}
          <span v-if="effectiveHighlight" class="text-nimoura-primary">
            {{ effectiveHighlight }}
          </span>
        </h2>

        <p v-if="effectiveSubtitle" class="text-xs text-nimoura-text-500 sm:text-sm">
          {{ effectiveSubtitle }}
        </p>
      </div>

      <NuxtLink
        v-if="effectiveAllLink"
        :to="effectiveAllLink"
        class="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-nimoura-text-600 transition-colors hover:text-nimoura-primary sm:text-sm"
      >
        <span>مشاهده همه دسته‌ها</span>
        <i
          class="pi pi-arrow-left text-xs transition-transform duration-200 group-hover:-translate-x-1"
          aria-hidden="true"
        />
      </NuxtLink>
    </div>

    <!-- ══ SKELETON LOADING STATE (Zero-CLS) ══ -->
    <template v-if="loading">
      <!-- Grid Skeleton -->
      <div
        v-if="effectiveVariant === 'grid'"
        class="grid grid-cols-3 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6"
      >
        <div
          v-for="n in effectiveLimit"
          :key="`sk-grid-${n}`"
          class="flex flex-col items-center gap-2.5 rounded-2xl border border-nimoura-text-100 bg-white p-2.5 sm:p-3.5 shadow-xs"
        >
          <div class="aspect-square w-full rounded-xl overflow-hidden">
            <Skeleton width="100%" height="100%" border-radius="0.75rem" />
          </div>
          <Skeleton width="70%" height="0.85rem" border-radius="0.375rem" />
          <Skeleton width="50%" height="0.65rem" border-radius="0.25rem" class="hidden sm:block" />
        </div>
      </div>

      <!-- Scroll / Strip Skeleton -->
      <div
        v-else-if="effectiveVariant === 'scroll'"
        class="scrollbar-hide flex gap-3 overflow-hidden"
      >
        <div
          v-for="n in effectiveLimit"
          :key="`sk-scroll-${n}`"
          class="w-36 shrink-0 flex-col items-center gap-2 rounded-2xl border border-nimoura-text-100 bg-white p-3"
        >
          <div class="aspect-square w-full rounded-xl overflow-hidden mb-2">
            <Skeleton width="100%" height="100%" border-radius="0.75rem" />
          </div>
          <Skeleton width="75%" height="0.85rem" border-radius="0.375rem" />
        </div>
      </div>

      <!-- Circles Skeleton -->
      <div
        v-else-if="effectiveVariant === 'circle'"
        class="flex flex-wrap items-center justify-center gap-4 sm:gap-6"
      >
        <div
          v-for="n in effectiveLimit"
          :key="`sk-circ-${n}`"
          class="flex flex-col items-center gap-2"
        >
          <Skeleton width="5rem" height="5rem" shape="circle" />
          <Skeleton width="4rem" height="0.75rem" border-radius="0.25rem" />
        </div>
      </div>

      <!-- Circle Skeleton — single flex row -->
      <div
        v-else-if="effectiveVariant === 'radial'"
        class="scrollbar-hide mx-auto my-4 flex w-full max-w-[980px] snap-x gap-5 overflow-x-auto px-1 sm:justify-center sm:gap-7"
      >
        <div
          v-for="n in Math.max(effectiveLimit, 1)"
          :key="`sk-radial-${n}`"
          class="flex w-24 shrink-0 snap-start flex-col items-center gap-2 sm:w-28"
        >
          <Skeleton width="5rem" height="5rem" shape="circle" />
          <Skeleton width="70%" height="0.75rem" class="!rounded-full" />
        </div>
      </div>

      <!-- Hero Cards Skeleton -->
      <div
        v-else
        class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div
          v-for="n in Math.min(effectiveLimit, 3)"
          :key="`sk-hero-${n}`"
          class="h-44 rounded-3xl overflow-hidden"
        >
          <Skeleton width="100%" height="100%" border-radius="1.5rem" />
        </div>
      </div>
    </template>

    <!-- ══ CONTENT VARIANTS ══ -->
    <template v-else-if="resolvedList.length">
      <!-- ── Variant 1: Luxury Responsive Grid (Default) ── -->
      <div
        v-if="effectiveVariant === 'grid'"
        class="grid grid-cols-3 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6"
      >
        <NuxtLink
          v-for="item in resolvedList"
          :key="item.id"
          :to="item.to"
          class="group relative flex flex-col items-center rounded-2xl border border-nimoura-text-100/80 bg-white p-2.5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-nimoura-primary/40 hover:shadow-md sm:p-3.5"
        >
          <!-- Image Box -->
          <div
            class="relative mb-2.5 aspect-square w-full overflow-hidden rounded-xl bg-nimoura-base/60 transition-all duration-300 group-hover:shadow-sm"
          >
            <img
              v-if="item.image"
              :src="formatImageUrl(item.image)"
              :alt="item.name"
              loading="lazy"
              decoding="async"
              class="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
            />
            <div
              v-else
              class="flex h-full w-full items-center justify-center text-nimoura-text-300"
            >
              <i class="pi pi-image text-2xl" />
            </div>

            <!-- Subtle Gradient Shine Overlay -->
            <div
              class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-white/10 opacity-60 transition-opacity group-hover:opacity-40"
            />

            <!-- Category Badge (Desktop) -->
            <span
              v-if="item.badge"
              class="absolute top-1.5 start-1.5 hidden rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-nimoura-text-700 shadow-xs backdrop-blur-xs transition-colors group-hover:bg-nimoura-primary group-hover:text-white sm:inline-block"
            >
              {{ item.badge }}
            </span>
          </div>

          <!-- Category Name -->
          <h3
            class="line-clamp-1 font-vazir text-xs font-bold text-nimoura-text-800 transition-colors group-hover:text-nimoura-primary sm:text-sm"
          >
            {{ item.name }}
          </h3>

          <!-- Subtitle / Keywords (Hidden on small phones to keep density clean) -->
          <p
            v-if="item.keywords"
            class="mt-1 hidden line-clamp-1 text-[11px] text-nimoura-text-400 transition-colors group-hover:text-nimoura-text-600 sm:block"
          >
            {{ item.keywords }}
          </p>
        </NuxtLink>
      </div>

      <!-- ── Variant 2: Horizontal Smooth Scroll Strip ── -->
      <div
        v-else-if="effectiveVariant === 'scroll'"
        class="scrollbar-hide flex gap-3 overflow-x-auto touch-pan-x snap-x scroll-smooth pb-2"
      >
        <NuxtLink
          v-for="item in resolvedList"
          :key="item.id"
          :to="item.to"
          class="group flex w-36 shrink-0 snap-start flex-col items-center rounded-2xl border border-nimoura-text-100/90 bg-white p-3 text-center transition-all duration-300 hover:border-nimoura-primary/40 hover:shadow-md sm:w-40 sm:p-3.5"
        >
          <div
            class="relative mb-2 aspect-square w-full overflow-hidden rounded-xl bg-nimoura-base/60"
          >
            <img
              v-if="item.image"
              :src="formatImageUrl(item.image)"
              :alt="item.name"
              loading="lazy"
              decoding="async"
              class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
            />
            <div
              v-else
              class="flex h-full w-full items-center justify-center text-nimoura-text-300"
            >
              <i class="pi pi-image text-2xl" />
            </div>
          </div>

          <h3
            class="line-clamp-1 font-vazir text-xs font-bold text-nimoura-text-800 transition-colors group-hover:text-nimoura-primary sm:text-sm"
          >
            {{ item.name }}
          </h3>
          <span
            v-if="item.badge"
            class="mt-1 text-[10px] text-nimoura-text-400"
          >
            {{ item.badge }}
          </span>
        </NuxtLink>
      </div>

      <!-- ── Variant 3: Circular Story Avatars ── -->
      <div
        v-else-if="effectiveVariant === 'circle'"
        class="flex flex-wrap items-center justify-center gap-3 sm:gap-6"
      >
        <NuxtLink
          v-for="item in resolvedList"
          :key="item.id"
          :to="item.to"
          class="group flex flex-col items-center gap-2 transition-transform duration-200 hover:-translate-y-1"
        >
          <div
            class="relative size-18 rounded-full p-0.5 ring-2 ring-nimoura-text-200 transition-all duration-300 group-hover:ring-nimoura-primary sm:size-22"
          >
            <div class="h-full w-full overflow-hidden rounded-full bg-nimoura-base/60">
              <img
                v-if="item.image"
                :src="formatImageUrl(item.image)"
                :alt="item.name"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div
                v-else
                class="flex h-full w-full items-center justify-center text-nimoura-text-300"
              >
                <i class="pi pi-image text-xl" />
              </div>
            </div>
          </div>

          <span
            class="line-clamp-1 max-w-[85px] text-center font-vazir text-xs font-semibold text-nimoura-text-700 transition-colors group-hover:text-nimoura-primary"
          >
            {{ item.name }}
          </span>
        </NuxtLink>
      </div>

      <!-- ── Variant 5: Circular categories — one flex row with a clear gap ── -->
    <div
  v-else-if="effectiveVariant === 'radial'"
  class="scrollbar-hide mx-auto my-2 flex w-full max-w-245 snap-x gap-5 overflow-x-auto py-2 pt-4 sm:justify-center sm:gap-7"
>
  <NuxtLink
    v-for="item in radialItems"
    :key="item.id"
    :to="item.to"
    class="group flex w-24 shrink-0 snap-start flex-col items-center gap-1.5 text-center sm:w-28"
  >
    <span
      class="block size-16 shrink-0 rounded-full bg-white p-1 shadow-md ring-2 ring-nimoura-text-200 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-nimoura-primary sm:size-20"
    >
      <span class="block size-full overflow-hidden rounded-full bg-nimoura-base/60">
        <img
          v-if="item.image"
          :src="formatImageUrl(item.image)"
          :alt="item.name"
          class="size-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <span
          v-else
          class="flex size-full items-center justify-center text-nimoura-text-300"
        >
          <i class="pi pi-image text-xl" />
        </span>
      </span>
    </span>

    <span
      class="line-clamp-2 w-full font-vazir text-[11px] font-semibold text-nimoura-text-700 transition-colors group-hover:text-nimoura-primary sm:text-xs"
    >
      {{ item.name }}
    </span>

    <span
      v-if="item.badge"
      class="rounded-full bg-nimoura-primary/10 px-2 py-0.5 text-[10px] font-medium text-nimoura-primary"
    >
      {{ item.badge }}
    </span>
  </NuxtLink>
</div>

      <!-- ── Variant 4: Hero Feature Cards (3 large showcase banners) ── -->
      <div
        v-else-if="effectiveVariant === 'hero-cards'"
        class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <NuxtLink
          v-for="item in resolvedList.slice(0, 3)"
          :key="item.id"
          :to="item.to"
          class="group relative h-48 sm:h-56 overflow-hidden rounded-3xl border border-nimoura-text-100 shadow-sm transition-all duration-300 hover:shadow-lg"
        >
          <img
            v-if="item.image"
            :src="formatImageUrl(item.image)"
            :alt="item.name"
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
          />
          <div
            v-else
            class="flex h-full w-full items-center justify-center bg-nimoura-base/60 text-nimoura-text-300"
          >
            <i class="pi pi-image text-3xl" />
          </div>

          <!-- Gradient Wash -->
          <div
            class="absolute inset-0 bg-gradient-to-t from-nimoura-dark/85 via-nimoura-dark/35 to-transparent"
          />

          <!-- Card Content -->
          <div class="absolute inset-x-0 bottom-0 p-5 text-white">
            <span
              v-if="item.badge"
              class="inline-block rounded-full bg-nimoura-primary/90 px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs backdrop-blur-xs"
            >
              {{ item.badge }}
            </span>
            <h3 class="mt-1.5 font-modam text-lg font-bold sm:text-xl">
              {{ item.name }}
            </h3>
            <p
              v-if="item.keywords"
              class="mt-1 text-xs text-white/80 line-clamp-1"
            >
              {{ item.keywords }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { categoryHref } from '@nimoura/utils';
import { useCategories } from '~/composables/useCategories';

export interface CustomCategoryShowcaseItem {
  id?: number | string;
  name: string;
  slug?: string;
  image?: string;
  badge?: string;
  keywords?: string;
  to?: string;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    highlight?: string;
    subtitle?: string;
    badgeText?: string;
    allLink?: string;
    showHeader?: boolean;
    variant?: 'grid' | 'scroll' | 'circle' | 'radial' | 'hero-cards';
    limit?: number;
    items?: CustomCategoryShowcaseItem[];
    /** کلید ویترینی که از پنل ادمین تعریف شده است */
    configKey?: string;
  }>(),
  {
    title: '',
    highlight: '',
    subtitle: '',
    badgeText: '',
    allLink: '',
    showHeader: true,
    variant: 'grid',
    limit: 6,
    items: () => [],
    configKey: '',
  },
);

const { categories, pending } = useCategories();

// ── تنظیمات داینامیک از API ────────────────────────────────────────────────
const { data: configData, pending: configPending } = props.configKey
  ? useFetch<any>(`/api/showcase-configs/${encodeURIComponent(props.configKey)}`, {
      key: `showcase-config-${props.configKey}`,
      default: () => null,
    })
  : { data: ref<any>(null), pending: ref(false) };

const config = computed<any>(() => configData.value);

const effectiveTitle = computed(() => config.value?.title ?? props.title);
const effectiveHighlight = computed(() => config.value?.highlight ?? props.highlight);
const effectiveSubtitle = computed(() => config.value?.subtitle ?? props.subtitle);
const effectiveBadgeText = computed(() => config.value?.badgeText ?? props.badgeText);
const effectiveAllLink = computed(() => config.value?.allLink ?? props.allLink);
const effectiveShowHeader = computed(() => config.value?.showHeader ?? props.showHeader);
const effectiveVariant = computed(
  () => (config.value?.variant ?? props.variant) as
    | 'grid'
    | 'scroll'
    | 'circle'
    | 'radial'
    | 'hero-cards',
);
const effectiveLimit = computed(() => Number(config.value?.limit ?? props.limit) || 6);

function findCategoryById(id: number | string, list: any[] = categories.value ?? []): any | null {
  for (const cat of list) {
    if (String(cat.id) === String(id)) return cat;
    if (cat.children?.length) {
      const found = findCategoryById(id, cat.children);
      if (found) return found;
    }
  }
  return null;
}

/** آیتمهای تعریفشده در API ویترین، همراه با دادههای دستهبندی واقعی */
const configuredItems = computed(() => {
  const raw = config.value?.items;
  if (!Array.isArray(raw) || raw.length === 0) return null;

  return raw
    .filter((item: any) => item?.isActive !== false)
    .slice()
    .sort((a: any, b: any) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0))
    .slice(0, effectiveLimit.value)
    .map((item: any, idx: number) => {
      const cat = item.categoryId ? findCategoryById(item.categoryId) : null;
      const name = item.name || cat?.name || '';
      const slug = item.slug || cat?.slug || '';
      return {
        id: item.id ?? cat?.id ?? idx,
        name,
        slug,
        image: item.image || cat?.image || '',
        badge: item.badge || cat?.badge || '',
        keywords: item.keywords || '',
        to: item.link || categoryHref({ slug, name }, categories.value),
        role: item.role === 'center' ? 'center' : 'ring',
      };
    });
});

const configuredCenter = computed(() => {
  const raw = config.value?.centerItem;
  if (!raw || raw.isActive === false) return null;
  const cat = raw.categoryId ? findCategoryById(raw.categoryId) : null;
  const name = raw.name || cat?.name || '';
  const slug = raw.slug || cat?.slug || '';
  return {
    id: raw.id ?? cat?.id ?? 'center',
    name,
    slug,
    image: raw.image || cat?.image || '',
    badge: raw.badge || cat?.badge || '',
    keywords: raw.keywords || '',
    to: raw.link || categoryHref({ slug, name }, categories.value),
  };
});

const ringItems = computed(() =>
  (configuredItems.value ?? []).filter((item: any) => item.role !== 'center'),
);

// در واریانت دایرهای همه آیتمها (شامل آیتم مرکز تنظیمشده) در یک ردیف flex قرار میگیرند
const radialItems = computed(() => {
  if (!configuredItems.value) return resolvedList.value;
  return configuredCenter.value
    ? [configuredCenter.value, ...ringItems.value]
    : ringItems.value;
});

const loading = computed(() => {
  if (props.items && props.items.length > 0) return false;
  if (props.configKey && configPending.value) return true;
  return pending.value && (!categories.value || categories.value.length === 0);
});

const resolvedList = computed(() => {
  // ۰. اگر کلید ویترین مشخص شده و در API وجود ندارد (یا غیرفعال است)، چیزی نمایش نده
  if (props.configKey && !config.value) {
    return [];
  }

  // ۱. آیتمهای تنظیمشده در ویترین از API
  if (configuredItems.value) {
    return effectiveVariant.value === 'radial'
      ? ringItems.value
      : configuredItems.value;
  }

  // ۲. اگر آیتم‌های دستی پاس داده شده باشند
  if (props.items && props.items.length > 0) {
    return props.items.slice(0, effectiveLimit.value).map((item, idx) => ({
      id: item.id ?? idx,
      name: item.name,
      slug: item.slug,
      image: item.image || '',
      badge: item.badge || '',
      keywords: item.keywords || '',
      to:
        item.to ||
        categoryHref(
          { slug: item.slug, name: item.name },
          categories.value,
        ),
    }));
  }

  // ۳. اگر ویترین فعال است ولی هنوز آیتم اختصاصی ندارد، از دسته‌بندی‌های واقعی API بخوان
  const treeList = (categories.value ?? []) as any[];
  if (treeList.length === 0) return [];

  const showcaseCategories = treeList
    .filter((cat) => cat.showInShowcase !== false)
    .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));

  const targetList = showcaseCategories.length > 0 ? showcaseCategories : treeList;

  return targetList.slice(0, effectiveLimit.value).map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    image: cat.image || '',
    badge: cat.badge || '',
    keywords: '',
    to: categoryHref(cat, categories.value),
  }));
});
</script>

