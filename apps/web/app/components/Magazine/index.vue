<script setup lang="ts">
import Skeleton from "primevue/skeleton";
import Tag from "primevue/tag";
import Select from "primevue/select";
import Button from "primevue/button";
import type { Article } from "~~/server/types/magazine";

useHead({
  title: "مجله زیبایی و سلامت نیمورا | مقالات تخصصی آرایش و مراقبت پوست",
  meta: [
    {
      name: "description",
      content:
        "مقالات تخصصی، راهنمای خرید و مقایسه محصولات آرایشی، روتین‌های مراقبت از پوست و مو در مجله نیمورا.",
    },
    { property: "og:title", content: "مجله زیبایی و سلامت نیمورا" },
    {
      property: "og:description",
      content:
        "راهنماهای جامع مراقبت از پوست، بررسی و مقایسه محصولات آرایشی در مجله نیمورا.",
    },
  ],
});

const route = useRoute();
const router = useRouter();

// ---------- متغیرهای جستجو و فیلتر ----------
const searchQuery = ref((route.query.search as string) || "");

watch(
  () => route.query.search,
  (value) => {
    searchQuery.value = String(value || "");
  },
);
const activeCategorySlug = computed(() => (route.query.category as string) || "");
const activeTagSlug = computed(() => (route.query.tag as string) || "");
const activeSort = ref<"latest" | "popular" | "most_liked">(
  (route.query.sort as any) || "latest",
);
const sortOptions = [
  { label: "جدیدترین مقالات", value: "latest" },
  { label: "پربازدیدترین‌ها", value: "popular" },
  { label: "محبوب‌ترین‌ها (بیشترین لایک)", value: "most_liked" },
];

function onSortChange(value: string) {
  router.push({ query: { ...route.query, sort: value, page: undefined } });
}

// ---------- مقاله ویژه (کاور اصلی) ----------
const { data: featuredData, pending: heroPending }: any = useFetch<{
  items: Article[];
}>("/api/magazine/articles", {
  query: { featured: true, limit: 1, sort: "latest" },
  key: "magazine-hero",
});
const hero = computed<Article | undefined>(() => {
  const f = featuredData.value as any;
  return f?.data?.items?.[0] ?? f?.items?.[0];
});

// ---------- پیشنهاد سردبیر ----------
const { data: picksData, pending: picksPending }: any = useFetch<{
  items: Article[];
}>("/api/magazine/articles", {
  query: { limit: 4, sort: "latest" },
  key: "magazine-picks",
});
const picks = computed<Article[]>(() => {
  const p = picksData.value as any;
  const list = p?.data?.items ?? p?.items ?? [];
  return list.filter((a: any) => a.id !== hero.value?.id).slice(0, 3);
});

// ---------- تازه‌ترین مطالب (گرید فیلتر و صفحه‌بندی‌شده) ----------
const gridQuery = computed(() => ({
  page: Number(route.query.page) || 1,
  limit: 9,
  sort: activeSort.value,
  search: searchQuery.value.trim() || undefined,
  categorySlug: activeCategorySlug.value || undefined,
  tagSlug: activeTagSlug.value || undefined,
}));

const { articles: gridArticles, pending: gridPending } = useArticleList(gridQuery);

const articleList = computed<Article[]>(() => {
  const a = gridArticles.value as any;
  if (Array.isArray(a?.data?.items)) return a.data.items;
  if (Array.isArray(a?.items)) return a.items;
  return [];
});

const articleMeta = computed(() => {
  const a = gridArticles.value as any;
  return a?.data?.meta ?? a?.meta ?? null;
});

function onGridPageChange(page: number) {
  router.push({
    query: {
      ...route.query,
      page: page > 1 ? page : undefined,
    },
  });
  document
    .getElementById("latest-articles")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

let searchTimer: ReturnType<typeof setTimeout>;
function onSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    router.push({
      query: {
        ...route.query,
        search: searchQuery.value.trim() || undefined,
        page: undefined,
      },
    });
  }, 400);
}

function clearFilters() {
  searchQuery.value = "";
  router.push({
    query: {},
  });
}

function formatDate(date?: string) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("fa-IR", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
</script>

<template>
  <div class="min-h-screen bg-nimoura-base" dir="rtl">
    <!-- ============ بنر جایگاه مجله ============ -->
    <BannersSlot
      position-key="magazine-top"
      layout="single"
      spacing-class="mx-auto mt-5 max-w-6xl px-5 sm:px-8"
      :contained="false"
    />

    <div class="mx-auto max-w-6xl px-5 py-8 sm:px-8">
      <!-- ============ هیرو: مقاله ویژه (کاور) ============ -->
      <section v-if="!searchQuery && !activeCategorySlug && !activeTagSlug" class="mb-14">
        <!-- اسکلتون استاندارد هیرو (هم‌اندازه با نسبت تصویر واقعی) -->
        <div
          v-if="heroPending"
          class="relative overflow-hidden rounded-3xl border border-nimoura-text-100/80 bg-white shadow-xs"
        >
          <div class="aspect-[16/10] w-full sm:aspect-[21/9]">
            <Skeleton width="100%" height="100%" class="!rounded-none" />
          </div>

          <!-- شبیه‌سازی لایه متن روی تصویر کاور -->
          <div class="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-white/90 via-white/60 to-transparent p-6 sm:p-12">
            <div class="mb-3 flex items-center gap-2">
              <Skeleton width="7.5rem" height="1.6rem" borderRadius="9999px" />
              <Skeleton width="5rem" height="1.6rem" borderRadius="9999px" />
            </div>
            <Skeleton width="75%" height="2.25rem" class="mb-2 !rounded-xl" />
            <Skeleton width="55%" height="1.25rem" class="mb-4 !rounded-lg" />
            <div class="flex items-center gap-4">
              <Skeleton width="6rem" height="0.9rem" class="!rounded-md" />
              <Skeleton width="6rem" height="0.9rem" class="!rounded-md" />
              <Skeleton width="5rem" height="0.9rem" class="!rounded-md" />
            </div>
          </div>
        </div>

        <!-- محتوای اصلی هیرو -->
        <NuxtLink
          v-else-if="hero"
          :to="`/magazine/${hero.slug}`"
          class="group relative block overflow-hidden rounded-3xl border border-nimoura-border/40 shadow-sm transition-all hover:shadow-xl"
        >
          <div class="aspect-[16/10] w-full bg-nimoura-velvet sm:aspect-[21/9]">
            <img
              v-if="hero.coverImage"
              :src="formatImageUrl(hero.coverImage)"
              :alt="hero.coverImageAlt || hero.title"
              class="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div v-else class="h-full w-full bg-gradient-to-br from-nimoura-velvet to-nimoura-dark" />
          </div>

          <div class="absolute inset-0 bg-gradient-to-t from-nimoura-velvet/95 via-nimoura-velvet/40 to-transparent" />

          <div class="absolute inset-x-0 bottom-0 p-6 text-white sm:p-12">
            <div class="mb-3 flex items-center gap-2">
              <Tag
                value="مقاله ویژه سردبیر"
                icon="pi pi-sparkles"
                class="!rounded-full !bg-nimoura-primary !px-3 !py-1 !text-xs !font-bold !text-white !shadow-xs"
              />
              <Tag
                v-if="hero.category?.name"
                :value="hero.category.name"
                class="!rounded-full !bg-white/20 !px-3 !py-1 !text-xs !font-medium !text-white !backdrop-blur"
              />
            </div>

            <h2 class="max-w-3xl font-modam text-2xl font-bold leading-tight text-white transition-colors group-hover:text-nimoura-accent sm:text-4xl lg:text-5xl">
              {{ hero.title }}
            </h2>

            <p class="mt-3 line-clamp-2 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-base">
              {{ hero.summary }}
            </p>

            <div class="mt-5 flex flex-wrap items-center gap-4 text-xs text-white/70">
              <span v-if="hero.author?.name" class="flex items-center gap-1.5 font-medium text-white">
                <i class="pi pi-user text-xs text-nimoura-accent" />
                {{ hero.author.name }}
              </span>
              <span class="text-white/40">✦</span>
              <span>{{ hero.readingTime || 4 }} دقیقه زمان مطالعه</span>
              <span class="text-white/40">✦</span>
              <span>{{ formatDate(hero.publishedAt) }}</span>
            </div>
          </div>
        </NuxtLink>
      </section>

      <!-- ============ پیشنهاد سردبیر ============ -->
      <section
        v-if="!searchQuery && !activeCategorySlug && !activeTagSlug && (picksPending || picks.length)"
        class="mb-16"
      >
        <div class="mb-6 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="h-6 w-1 rounded-full bg-nimoura-primary" />
            <h2 class="font-modam text-xl font-bold text-nimoura-velvet sm:text-2xl">
              پیشنهاد سردبیر
            </h2>
          </div>
          <span class="text-xs text-nimoura-text-400">برترین گزیده‌های هفتگی</span>
        </div>

        <!-- اسکلتون پیشنهاد سردبیر -->
        <div v-if="picksPending" class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- اسکلتون کارت بزرگ سمت راست -->
          <div class="flex flex-col overflow-hidden rounded-2xl border border-nimoura-text-100/80 bg-white lg:col-span-2">
            <div class="relative aspect-[16/10] w-full">
              <Skeleton width="100%" height="100%" class="!rounded-none" />
            </div>
            <div class="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
              <div class="space-y-2.5">
                <Skeleton width="80%" height="1.5rem" class="!rounded-lg" />
                <Skeleton width="100%" height="0.9rem" class="!rounded-md" />
                <Skeleton width="65%" height="0.9rem" class="!rounded-md" />
              </div>
              <div class="flex items-center justify-between border-t border-nimoura-text-100/80 pt-3.5">
                <Skeleton width="8rem" height="0.85rem" class="!rounded-md" />
                <Skeleton width="4.5rem" height="0.85rem" class="!rounded-md" />
              </div>
            </div>
          </div>

          <!-- اسکلتون ستون کناری (کارت‌های افقی کوچک) -->
          <div class="flex flex-col gap-4">
            <div
              v-for="i in 2"
              :key="i"
              class="flex gap-3.5 rounded-2xl border border-nimoura-border/40 bg-white p-3.5 shadow-2xs"
            >
              <Skeleton width="6rem" height="5rem" class="shrink-0 !rounded-xl" />
              <div class="flex flex-1 flex-col justify-between py-0.5">
                <div class="space-y-2">
                  <Skeleton width="4rem" height="0.7rem" class="!rounded-sm" />
                  <Skeleton width="95%" height="0.95rem" class="!rounded-md" />
                  <Skeleton width="65%" height="0.95rem" class="!rounded-md" />
                </div>
                <div class="mt-2 flex items-center gap-2">
                  <Skeleton width="3.5rem" height="0.7rem" class="!rounded-sm" />
                  <Skeleton width="4rem" height="0.7rem" class="!rounded-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- محتوای اصلی پیشنهاد سردبیر -->
        <div v-else class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- کارت بزرگتر سمت راست -->
          <div v-if="picks[0]" class="lg:col-span-2">
            <MagazineArticleCard :article="picks[0]" size="lg" />
          </div>

          <!-- ستون کناری دو مقاله -->
          <div class="flex flex-col gap-4">
            <NuxtLink
              v-for="p in picks.slice(1)"
              :key="p.id"
              :to="`/magazine/${p.slug}`"
              class="group flex gap-3.5 rounded-2xl border border-nimoura-border/40 bg-white p-3.5 shadow-xs transition hover:shadow-md"
            >
              <div class="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-nimoura-accent/15">
                <img
                  v-if="p.coverImage"
                  :src="formatImageUrl(p.coverImage)"
                  :alt="p.title"
                  class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div class="flex min-w-0 flex-col justify-between py-0.5">
                <div>
                  <span class="text-[11px] font-bold text-nimoura-primary">{{ p.category?.name }}</span>
                  <h3 class="mt-1 line-clamp-2 text-xs font-bold leading-snug text-nimoura-velvet transition-colors group-hover:text-nimoura-primary sm:text-sm">
                    {{ p.title }}
                  </h3>
                </div>
                <div class="mt-2 flex items-center gap-2 text-[11px] text-nimoura-text-400">
                  <span>{{ p.readingTime || 3 }} دقیقه</span>
                  <span>·</span>
                  <span>{{ formatDate(p.publishedAt) }}</span>
                </div>
              </div>
            </NuxtLink>
          </div>
        </div>
      </section>

      <!-- ============ تازه‌ترین مطالب (گرید اصلی) ============ -->
      <section id="latest-articles" class="scroll-mt-16">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <span class="h-6 w-1 rounded-full bg-nimoura-primary" />
            <h2 class="font-modam text-xl font-bold text-nimoura-velvet sm:text-2xl">
              {{
                searchQuery
                  ? `نتایج جستجو برای: «${searchQuery}»`
                  : activeCategorySlug
                    ? `مطالب دسته‌بندی`
                    : "تازه‌ترین مطالب"
              }}
            </h2>
            <Skeleton
              v-if="gridPending && !articleMeta"
              width="3.5rem"
              height="1rem"
              class="!rounded-md"
            />
            <span v-else-if="articleMeta" class="text-xs text-nimoura-text-400">
              ({{ articleMeta.totalItems }} مقاله)
            </span>
          </div>

          <!-- مرتب‌سازی -->
          <div class="flex items-center gap-2">
            <label class="text-xs text-nimoura-text-500">مرتب‌سازی:</label>
            <Select
              v-model="activeSort"
              :options="sortOptions"
              option-label="label"
              option-value="value"
              aria-label="مرتب‌سازی مقالات"
              class="!w-48 !rounded-xl !text-xs"
              :pt="{
                root: { class: '!rounded-xl !border-nimoura-border/50 !bg-white !shadow-xs' },
                dropdown: { class: '!text-nimoura-primary' },
                label: { class: '!px-3 !py-1.5 !text-xs !font-medium !text-nimoura-text-700' },
                list: { class: '!rounded-xl !border !border-nimoura-text-100 !bg-white !p-1' },
                option: {
                  class:
                    '!rounded-lg !px-3 !py-2 !text-xs !text-nimoura-text-700 data-[p-focused=true]:!bg-nimoura-primary/10 data-[p-selected=true]:!bg-nimoura-primary/10 data-[p-selected=true]:!font-bold data-[p-selected=true]:!text-nimoura-primary',
                },
              }"
              @update:model-value="onSortChange"
            />
          </div>
        </div>

        <!-- فیلتر فعال و دکمه حذف فیلترها -->
        <div v-if="searchQuery || activeCategorySlug || activeTagSlug" class="mb-6 flex items-center gap-2">
          <Button
            type="button"
            icon="pi pi-filter-slash"
            label="پاک کردن همه فیلترها"
            size="small"
            outlined
            class="!rounded-full !border-nimoura-primary/30 !bg-white !px-3 !py-1 !text-xs !font-medium !text-nimoura-primary transition hover:!bg-nimoura-primary hover:!text-white"
            @click="clearFilters"
          />
        </div>

        <MagazineArticleList
          :articles="articleList"
          :pending="gridPending"
          :meta="articleMeta"
          @page-change="onGridPageChange"
        />
      </section>
    </div>
  </div>
</template>