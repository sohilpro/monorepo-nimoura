<template>
  <section>
    <BannersSlot
      position-key="category-top"
      layout="single"
      spacing-class="mt-3 sm:mt-5"
    />
    <Categories :category-data="category" />
  </section>
</template>

<script setup lang="ts">
import { buildCategoryBreadcrumb, buildCategoryPath, createSlug, findCategoryPath } from '@nimoura/utils';
import type { Category } from '@nimoura/shared-types';

definePageMeta({
  key: (route) => route.fullPath,
});

const route = useRoute();
const config = useRuntimeConfig();
const siteUrl = config.public?.baseURL || 'https://nimoura.shop';

// مسیر دستهبندی به صورت سلسلهمراتب است: /categories/makeup/eye-makeup/mascara
const segments = computed<string[]>(() => {
  const raw = route.params.slug;
  const parts = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return parts.map(String).filter(Boolean);
});

// آخرینSegment اسلاگ دسته است؛ آدرس قدیمی /categories/:id/:slug هم پشتیبانی میشود
const identifier = computed(() => {
  const first = segments.value[0] ?? '';
  return /^\d+$/.test(first) ? first : (segments.value.at(-1) ?? '');
});

const { data: catResponse, error: catError } = await useFetch<any>(
  () => `/api/categories/${encodeURIComponent(identifier.value)}`,
  { key: `category-meta-${identifier.value}` },
);

if (catError.value) {
  throw createError({
    statusCode: catError.value.statusCode || 404,
    statusMessage: 'دستهبندی مورد نظر یافت نشد',
  });
}

const category = computed<Category | null>(
  () => catResponse.value?.data ?? catResponse.value ?? null,
);

// درخت دستهبندی مسیر رسمی هر دسته را مشخص میکند (همان کلید کشی که در layout استفاده میشود)
const { data: treeResponse } = await useFetch<any>('/api/categories/tree', {
  key: 'categories-tree',
});
const categoryTree = computed<any[]>(() =>
  Array.isArray(treeResponse.value)
    ? treeResponse.value
    : (treeResponse.value?.data ?? []),
);

// پارامترهای مسیر توسط router دکد میشوند، پس مقایسه را روی مسیر دکدشده انجام میدهیم
function decodePath(path: string): string {
  return path
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join('/');
}

const visitedPath = computed(() => decodePath(segments.value.join('/')));

const canonicalPath = computed(() => {
  const cat = category.value;
  if (!cat) return visitedPath.value;
  return (
    findCategoryPath(categoryTree.value, cat.id) ||
    findCategoryPath(categoryTree.value, cat.slug) ||
    buildCategoryPath(cat) ||
    cat.slug ||
    createSlug(cat.name)
  );
});

const canonicalHref = computed(() =>
  canonicalPath.value
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/'),
);

// آدرسهای تخت قدیمی و اسلاگهای تغییرکرده را به مسیر سلسلهمراتب ریدایرکت میکنیم
if (canonicalHref.value && decodePath(canonicalHref.value) !== visitedPath.value) {
  await navigateTo(
    {
      path: `/categories/${canonicalHref.value}`,
      query: route.query,
    },
    { redirectCode: 301 },
  );
}

const canonicalUrl = computed(
  () => `${siteUrl}/categories/${canonicalHref.value}`,
);

const pageTitle = computed(() => {
  if (category.value?.seoTitle?.trim()) return category.value.seoTitle.trim();
  const name =
    category.value?.name ||
    decodeURIComponent(segments.value.at(-1) || '').replace(/-/g, ' ');
  return `خرید انواع ${name} | فروشگاه لوازم آرایشی نیمورا`;
});

const pageDescription = computed(() => {
  if (category.value?.seoDescription?.trim()) {
    return category.value.seoDescription.trim();
  }
  const name =
    category.value?.name ||
    decodeURIComponent(segments.value.at(-1) || '').replace(/-/g, ' ');
  return `مشاهده قیمت و خرید بهترین محصولات ${name} با ضمانت اصالت کالا، نقد و بررسی و ارسال سریع از فروشگاه اینترنتی نیمورا.`;
});

useSeoMeta({
  title: () => pageTitle.value,
  description: () => pageDescription.value,
  ogTitle: () => pageTitle.value,
  ogDescription: () => pageDescription.value,
  ogUrl: () => canonicalUrl.value,
  ogType: 'website',
  twitterCard: 'summary_large_image',
});

useHead({
  link: [
    {
      rel: 'canonical',
      href: () => canonicalUrl.value,
    },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() => {
        if (!category.value) return '{}';
        const breadcrumbs = buildCategoryBreadcrumb(category.value);
        return JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbs.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.label,
            item: item.href ? `${siteUrl}${item.href}` : canonicalUrl.value,
          })),
        });
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: computed(() => {
        if (!category.value) return '{}';
        return JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: category.value.name,
          description: pageDescription.value,
          url: canonicalUrl.value,
          isPartOf: {
            '@type': 'WebSite',
            name: 'Nimoura',
            url: siteUrl,
          },
          ...(category.value.children?.length
            ? {
                hasPart: category.value.children.map((child) => ({
                  '@type': 'CollectionPage',
                  name: child.name,
                  url: `${canonicalUrl.value}/${encodeURIComponent(child.slug || createSlug(child.name))}`,
                })),
              }
            : {}),
        });
      }),
    },
  ],
});
</script>
