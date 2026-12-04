<script setup lang="ts">
import Button from "primevue/button";
import Tag from "primevue/tag";
import type { Article } from "~~/server/types/magazine";
import type { TocItem } from "~/components/Magazine/Article/Toc.vue";

definePageMeta({ layout: "magazine" });

const route = useRoute();
const slug = computed(() => route.params.slug as string);
const toast = useAppToast();

// دریافت اطلاعات مقاله و مطالب مرتبط (واکنش‌گرا به تغییر اسلاگ)
const { data, error } = await useAsyncData(
  () => `magazine-article-${slug.value}`,
  () =>
    $fetch<{ article: Article; related: Article[] }>(
      `/api/magazine/articles/${slug.value}`,
    ),
  { watch: [slug] },
);

const article = computed<Article | null>(() => {
  const d = data.value as any;
  return d?.data?.article ?? d?.article ?? null;
});

const relatedArticles = computed<Article[]>(() => {
  const d = data.value as any;
  const list = d?.data?.related ?? d?.related ?? [];
  return Array.isArray(list) ? list : [];
});

if (error.value || !article.value) {
  throw createError({
    statusCode: 404,
    statusMessage: "مقاله مورد نظر یافت نشد یا هنوز منتشر نشده است.",
    fatal: true,
  });
}

// سئو و متادیتا
const pageTitle = computed(
  () =>
    article.value?.metaTitle || `${article.value?.title} | مجله زیبایی نیمورا`,
);
const pageDescription = computed(
  () => article.value?.metaDescription || article.value?.summary,
);

useHead(() => {
  if (!article.value) return {};
  const canonicalUrl = `https://nimoura.ir/magazine/${article.value.slug}`;

  return {
    title: pageTitle.value,
    link: [{ rel: "canonical", href: canonicalUrl }],
    meta: [
      { name: "description", content: pageDescription.value },
      { name: "keywords", content: article.value.metaKeywords || "" },
      { property: "og:title", content: pageTitle.value },
      { property: "og:description", content: pageDescription.value },
      { property: "og:type", content: "article" },
      {
        property: "og:image",
        content: article.value.coverImage || "https://nimoura.ir/og-image.webp",
      },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle.value },
      { name: "twitter:description", content: pageDescription.value },
      {
        name: "twitter:image",
        content: article.value.coverImage || "https://nimoura.ir/og-image.webp",
      },
    ],
  };
});

useSchemaOrg(
  computed(() => {
    if (!article.value) return [];
    const a = article.value;
    return [
      defineArticle({
        headline: a.title,
        description: a.summary,
        image: a.coverImage ? [a.coverImage] : [],
        datePublished: a.publishedAt,
        dateModified: (a as any).updatedAt || a.publishedAt,
        author: {
          name: a.author?.name || "تحریریه نیمورا",
        },
      }),
      defineBreadcrumb({
        itemListElement: [
          { name: "صفحه اصلی", item: "https://nimoura.ir/" },
          { name: "مجله زیبایی", item: "https://nimoura.ir/magazine" },
          {
            name: a.category?.name || "مقالات",
            item: `https://nimoura.ir/magazine?category=${a.category?.slug}`,
          },
          {
            name: a.title,
            item: `https://nimoura.ir/magazine/${a.slug}`,
          },
        ],
      }),
    ];
  }),
);

// نوار پیشرفت مطالعه مقاله
const readingProgress = ref(0);
function updateReadingProgress() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight =
    document.documentElement.scrollHeight -
    document.documentElement.clientHeight;
  if (docHeight > 0) {
    readingProgress.value = Math.min(
      100,
      Math.max(0, (scrollTop / docHeight) * 100),
    );
  }
}

// مدیریت فهرست مطالب (TOC) و رصد اسکرول
const tocItems = ref<TocItem[]>([]);
const activeHeadingId = ref<string>("");
let headingObserver: IntersectionObserver | null = null;

function initHeadingObserver() {
  headingObserver?.disconnect();
  headingObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          activeHeadingId.value = entry.target.id;
        }
      });
    },
    {
      rootMargin: "-90px 0px -65% 0px",
      threshold: 0,
    },
  );

  document.querySelectorAll("h2[id], h3[id]").forEach((el) => {
    headingObserver?.observe(el);
  });
}

function onHeadingsExtracted(items: TocItem[]) {
  tocItems.value = items;
  if (items.length > 0 && !activeHeadingId.value) {
    activeHeadingId.value = items[0]!.id;
  }
  nextTick(() => {
    initHeadingObserver();
  });
}

onMounted(() => {
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  nextTick(() => {
    initHeadingObserver();
  });
});

onUnmounted(() => {
  window.removeEventListener("scroll", updateReadingProgress);
  headingObserver?.disconnect();
});

// لایک مقاله (همگام‌سازی هنگام تغییر مقاله)
const likeCount = ref(article.value?.likeCount ?? 0);
const hasLiked = ref(false);
const liking = ref(false);

watch(
  article,
  (newArticle) => {
    likeCount.value = newArticle?.likeCount ?? 0;
    hasLiked.value = false;
  },
  { immediate: true },
);

async function toggleLike() {
  if (liking.value || !article.value) return;
  liking.value = true;
  try {
    const res: any = await $fetch("/api/magazine/articles/like", {
      method: "POST",
      body: { id: article.value.id },
    });
    const result = res?.data ?? res;
    hasLiked.value = !!result?.liked;
    if (typeof result?.likeCount === "number") {
      likeCount.value = result.likeCount;
    } else {
      likeCount.value += hasLiked.value ? 1 : -1;
    }
    toast.add({
      severity: "success",
      summary: hasLiked.value ? "مقاله لایک شد" : "لایک برداشته شد",
      life: 2000,
    });
  } catch {
    toast.add({
      severity: "info",
      summary: "شما قبلاً به این مقاله واکنش نشان داده‌اید",
      life: 2500,
    });
  } finally {
    liking.value = false;
  }
}

// اشتراک‌گذاری و اسکرول به نظرات
function copyArticleLink() {
  const url = window.location.href;
  navigator.clipboard.writeText(url).then(() => {
    toast.add({
      severity: "success",
      summary: "لینک مقاله کپی شد",
      detail: "می‌توانید آن را با دوستان خود به اشتراک بگذارید.",
      life: 2500,
    });
  });
}

function shareTelegram() {
  const url = encodeURIComponent(window.location.href);
  const text = encodeURIComponent(article.value?.title || "");
  window.open(`https://t.me/share/url?url=${url}&text=${text}`, "_blank");
}

function shareWhatsApp() {
  const url = encodeURIComponent(window.location.href);
  const text = encodeURIComponent(article.value?.title || "");
  window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, "_blank");
}

function scrollToComments() {
  document
    .getElementById("comments-section")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
</script>

<template>
  <div v-if="article" class="min-h-screen bg-nimoura-base pb-20" dir="rtl">
    <!-- نوار چسبان پیشرفت مطالعه بالای صفحه (راست به چپ) -->
    <div
      class="fixed right-0 top-0 z-50 h-1 bg-nimoura-primary transition-all duration-150"
      :style="{ width: `${readingProgress}%` }"
    />

    <!-- ============ بخش هدر مقاله و بردکرامب ============ -->
    <header
      class="border-b border-nimoura-border/40 bg-white/80 pb-7 pt-6 backdrop-blur-md sm:pb-9 sm:pt-8"
    >
      <div class="mx-auto max-w-6xl px-5 sm:px-8">
        <!-- مسیر راهنما (Breadcrumb) -->
        <nav
          aria-label="مسیر راهنما"
          class="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-nimoura-text-500"
        >
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-1 transition hover:text-nimoura-primary"
          >
            <i class="pi pi-home !text-[11px]" />
            <span>خانه</span>
          </NuxtLink>
          <i class="pi pi-angle-left !text-[10px] text-nimoura-text-300" />
          <NuxtLink
            to="/magazine"
            class="transition hover:text-nimoura-primary"
          >
            مجله زیبایی
          </NuxtLink>
          <template v-if="article.category">
            <i class="pi pi-angle-left !text-[10px] text-nimoura-text-300" />
            <NuxtLink
              :to="`/magazine?category=${article.category.slug}`"
              class="font-medium text-nimoura-primary hover:underline"
            >
              {{ article.category.name }}
            </NuxtLink>
          </template>
          <i
            class="pi pi-angle-left hidden !text-[10px] text-nimoura-text-300 sm:inline-block"
          />
          <span
            class="hidden max-w-xs truncate text-nimoura-text-400 sm:inline-block"
          >
            {{ article.title }}
          </span>
        </nav>

        <!-- برچسب دسته‌بندی و پیشنهاد ویژه -->
        <div class="mb-3.5 flex flex-wrap items-center gap-2">
          <Tag
            v-if="article.category?.name"
            :value="article.category.name"
            severity="secondary"
            class="!rounded-full !border !border-nimoura-primary/15 !bg-nimoura-primary/10 !px-3.5 !py-1 !text-xs !font-bold !text-nimoura-primary"
          />
          <Tag
            v-if="article.isFeatured"
            value="✦ پیشنهاد ویژه سردبیر"
            severity="warn"
            class="!rounded-full !border-0 !bg-nimoura-accent/40 !px-3.5 !py-1 !text-xs !font-semibold !text-nimoura-velvet"
          />
        </div>

        <!-- تیتر اصلی مقاله (H1) -->
        <h1
          class="mb-6 max-w-4xl font-modam text-2xl font-black leading-snug text-nimoura-velvet sm:text-3xl lg:text-4xl lg:leading-tight"
        >
          {{ article.title }}
        </h1>

        <!-- نوار اطلاعات متای مقاله -->
        <div
          class="flex flex-wrap items-center justify-between gap-4 border-t border-nimoura-border/30 pt-4"
        >
          <!-- مشخصات نویسنده و زمان مطالعه -->
          <div class="flex items-center gap-3">
            <div
              class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-nimoura-primary/20 bg-nimoura-accent/25"
            >
              <img
                v-if="article.author?.avatar"
                :src="formatImageUrl(article.author.avatar)"
                :alt="article.author.name"
                class="size-full object-cover"
              />
              <span v-else class="text-xs font-bold text-nimoura-velvet">
                {{ article.author?.name?.charAt(0) || "ن" }}
              </span>
            </div>
            <div>
              <p
                class="font-display text-xs font-bold text-nimoura-velvet sm:text-sm"
              >
                {{ article.author?.name || "تحریریه زیبایی نیمورا" }}
              </p>
              <div
                class="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-nimoura-text-400"
              >
                <span>{{ formatDate(article.publishedAt) }}</span>
                <span>•</span>
                <span>{{ article.readingTime || 4 }} دقیقه مطالعه</span>
                <span>•</span>
                <span class="inline-flex items-center gap-1">
                  <i class="pi pi-eye !text-[10px]" />
                  {{ article.viewCount || 0 }} بازدید
                </span>
              </div>
            </div>
          </div>

          <!-- دکمه‌های تعاملی لایک، دیدگاه و اشتراک‌گذاری -->
          <div class="flex items-center gap-2">
            <Button
              type="button"
              :icon="hasLiked ? 'pi pi-heart-fill' : 'pi pi-heart'"
              :label="String(likeCount)"
              severity="secondary"
              :disabled="liking"
              class="!inline-flex !h-9 !items-center !gap-1.5 !rounded-full !px-3.5 !py-0 !text-xs !font-bold !shadow-2xs transition-all"
              :class="
                hasLiked
                  ? '!border-nimoura-primary !bg-nimoura-primary !text-white'
                  : '!border-nimoura-border/60 !bg-white !text-nimoura-text-600 hover:!border-nimoura-primary hover:!bg-nimoura-primary/5 hover:!text-nimoura-primary'
              "
              @click="toggleLike"
            />

            <Button
              type="button"
              icon="pi pi-comments"
              :label="String(article.commentCount || 0)"
              severity="secondary"
              title="مشاهده دیدگاه‌ها"
              class="!inline-flex !h-9 !items-center !gap-1.5 !rounded-full !border-nimoura-border/60 !bg-white !px-3.5 !py-0 !text-xs !font-bold !text-nimoura-text-600 !shadow-2xs hover:!border-nimoura-primary hover:!text-nimoura-primary"
              @click="scrollToComments"
            />

            <span class="mx-0.5 h-4 w-px bg-nimoura-border/50" />

            <Button
              type="button"
              icon="pi pi-telegram"
              severity="secondary"
              title="اشتراک در تلگرام"
              aria-label="اشتراک در تلگرام"
              class="!inline-flex !size-9 !items-center !justify-center !rounded-full !border-nimoura-border/60 !bg-white !p-0 !text-xs !text-nimoura-text-600 !shadow-2xs hover:!border-blue-500 hover:!bg-blue-500 hover:!text-white"
              @click="shareTelegram"
            />

            <Button
              type="button"
              icon="pi pi-whatsapp"
              severity="secondary"
              title="اشتراک در واتساپ"
              aria-label="اشتراک در واتساپ"
              class="!inline-flex !size-9 !items-center !justify-center !rounded-full !border-nimoura-border/60 !bg-white !p-0 !text-xs !text-nimoura-text-600 !shadow-2xs hover:!border-nimoura-success hover:!bg-nimoura-success hover:!text-white"
              @click="shareWhatsApp"
            />

            <Button
              type="button"
              icon="pi pi-link"
              severity="secondary"
              title="کپی لینک مقاله"
              aria-label="کپی لینک مقاله"
              class="!inline-flex !size-9 !items-center !justify-center !rounded-full !border-nimoura-border/60 !bg-white !p-0 !text-xs !text-nimoura-text-600 !shadow-2xs hover:!border-nimoura-primary hover:!bg-nimoura-primary hover:!text-white"
              @click="copyArticleLink"
            />
          </div>
        </div>
      </div>
    </header>

    <!-- ============ ساختار اصلی دو ستونه (مقاله + سایدبار چسبان سرتاسری) ============ -->
    <main class="mx-auto mt-8 max-w-6xl px-5 sm:mt-10 sm:px-8">
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <!-- ستون کناری (سایدبار ۴ ستونه): در دسکتاپ تا انتهای ستون اصلی پایین می‌آید -->
        <aside class="order-2 lg:order-1 lg:col-span-4">
          <div class="space-y-6 lg:sticky lg:top-5">
            <!-- فهرست مطالب دسکتاپ -->
            <div v-if="tocItems.length > 0" class="hidden lg:block">
              <MagazineArticleToc
                :items="tocItems"
                :active-id="activeHeadingId"
              />
            </div>

            <!-- کارت پروفایل نویسنده -->
            <div
              class="rounded-3xl border border-nimoura-border/40 bg-white p-5 shadow-xs sm:p-6"
            >
              <div class="flex items-center gap-3.5">
                <div
                  class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-nimoura-primary/20 bg-nimoura-accent/30"
                >
                  <img
                    v-if="article.author?.avatar"
                    :src="formatImageUrl(article.author.avatar)"
                    :alt="article.author.name"
                    class="size-full object-cover"
                  />
                  <span v-else class="text-sm font-bold text-nimoura-velvet">
                    {{ article.author?.name?.charAt(0) || "ن" }}
                  </span>
                </div>
                <div class="min-w-0 flex-1">
                  <span class="text-[10px] font-bold text-nimoura-text-400">
                    نویسنده مقاله
                  </span>
                  <h4
                    class="truncate font-display text-sm font-bold text-nimoura-velvet"
                  >
                    {{ article.author?.name || "تحریریه نیمورا" }}
                  </h4>
                  <p
                    class="mt-0.5 truncate text-xs font-medium text-nimoura-primary"
                  >
                    {{
                      article.author?.jobTitle ||
                      "کارشناس ارشد زیبایی و مراقبت پوست"
                    }}
                  </p>
                </div>
              </div>
              <p
                v-if="article.author?.bio"
                class="mt-3.5 border-t border-nimoura-border/30 pt-3.5 text-xs leading-relaxed text-nimoura-text-600"
              >
                {{ article.author.bio }}
              </p>
            </div>

            <!-- بنر دعوت به خرید از فروشگاه نیمورا -->
            <div
              class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-nimoura-velvet via-nimoura-velvet to-nimoura-primary p-6 text-center text-white shadow-md"
            >
              <div
                class="pointer-events-none absolute -left-10 -top-10 size-32 rounded-full bg-white/10 blur-2xl"
              />
              <span
                class="mx-auto mb-3 flex size-11 items-center justify-center rounded-2xl bg-white/10 text-nimoura-accent backdrop-blur-xs"
              >
                <i class="pi pi-shield !text-xl" />
              </span>
              <h4 class="font-display text-base font-bold text-white">
                ضمانت اصالت ۱۰۰٪ نیمورا
              </h4>
              <p class="mt-2 text-xs leading-6 text-white/80">
                تمام محصولات معرفی‌شده در مجله نیمورا با تضمین اصالت کالا و
                ارسال سریع به سراسر ایران عرضه می‌شوند.
              </p>
              <NuxtLink
                to="/"
                class="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-nimoura-accent px-4 py-2.5 text-xs font-bold text-nimoura-velvet shadow-xs transition hover:bg-white"
              >
                <span>مشاهده فروشگاه نیمورا</span>
                <i class="pi pi-arrow-left !text-[10px]" />
              </NuxtLink>
            </div>

            <!-- نوار تعامل سریع شناور در سایدبار دسکتاپ -->
            <div
              class="hidden items-center justify-between rounded-2xl border border-nimoura-border/40 bg-white px-4 py-3 shadow-xs lg:flex"
            >
              <span class="text-xs font-bold text-nimoura-velvet">
                این مطلب مفید بود؟
              </span>
              <div class="flex items-center gap-2">
                <Button
                  type="button"
                  :icon="hasLiked ? 'pi pi-heart-fill' : 'pi pi-heart'"
                  :label="String(likeCount)"
                  severity="secondary"
                  :disabled="liking"
                  class="!inline-flex !h-8 !items-center !gap-1.5 !rounded-xl !px-3 !py-0 !text-xs !font-bold"
                  :class="
                    hasLiked
                      ? '!border-nimoura-primary !bg-nimoura-primary !text-white'
                      : '!border-nimoura-border/50 !bg-nimoura-base/60 !text-nimoura-text-600 hover:!border-nimoura-primary hover:!text-nimoura-primary'
                  "
                  @click="toggleLike"
                />
                <Button
                  type="button"
                  icon="pi pi-share-alt"
                  severity="secondary"
                  title="کپی لینک اشتراک‌گذاری"
                  class="!inline-flex !size-8 !items-center !justify-center !rounded-xl !border-nimoura-border/50 !bg-nimoura-base/60 !p-0 !text-xs !text-nimoura-text-600 hover:!border-nimoura-primary hover:!text-nimoura-primary"
                  @click="copyArticleLink"
                />
              </div>
            </div>
          </div>
        </aside>

        <!-- ستون اصلی محتوا (۸ ستون): کاور + خلاصه + متن مقاله + سوالات متداول + نظرات -->
        <div class="order-1 min-w-0 space-y-8 lg:order-2 lg:col-span-8">
          <!-- ۱. تصویر کاور شاخص مقاله -->
          <figure
            class="overflow-hidden rounded-3xl border border-nimoura-border/40 bg-white p-2 shadow-xs sm:p-3"
          >
            <div
              class="relative aspect-[16/10] overflow-hidden rounded-2xl bg-nimoura-velvet/5 sm:aspect-[16/9]"
            >
              <img
                v-if="article.coverImage"
                :src="formatImageUrl(article.coverImage)"
                :alt="article.coverImageAlt || article.title"
                class="size-full object-cover"
              />
              <div
                v-else
                class="flex size-full items-center justify-center bg-nimoura-accent/20 font-bold text-nimoura-velvet"
              >
                تصویر شاخص مقاله نیمورا
              </div>
            </div>
            <figcaption
              v-if="article.coverImageAlt"
              class="mt-2.5 px-2 text-center text-xs text-nimoura-text-400"
            >
              {{ article.coverImageAlt }}
            </figcaption>
          </figure>

          <!-- ۲. جعبه خلاصه و چکیده مقاله (Lead Summary) -->
          <div
            v-if="article.summary"
            class="relative overflow-hidden rounded-2xl border border-nimoura-primary/20 bg-white p-5 shadow-2xs sm:p-6"
          >
            <span
              class="absolute bottom-0 right-0 top-0 w-1.5 bg-nimoura-primary"
            />
            <div class="flex items-start gap-3">
              <span
                class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-xl bg-nimoura-primary/10 text-nimoura-primary"
              >
                <i class="pi pi-sparkles !text-xs" />
              </span>
              <div>
                <span class="mb-1 block text-xs font-bold text-nimoura-primary">
                  آنچه در این مقاله می‌خوانید:
                </span>
                <p
                  class="font-display text-xs font-medium leading-7 text-nimoura-velvet sm:text-sm sm:leading-8"
                >
                  {{ article.summary }}
                </p>
              </div>
            </div>
          </div>

          <!-- ۳. فهرست مطالب ویژه موبایل و تبلت (در بالای مقاله) -->
          <div v-if="tocItems.length > 0" class="lg:hidden">
            <MagazineArticleToc
              :items="tocItems"
              :active-id="activeHeadingId"
            />
          </div>

          <!-- ۴. بدنه اصلی متن مقاله -->
          <article
            class="rounded-3xl border border-nimoura-border/30 bg-white p-5 shadow-xs "
          >
            <MagazineArticleContentRenderer
              :content="article.content"
              @headings-extracted="onHeadingsExtracted"
            />

            <!-- برچسب‌های مقاله (Tags) -->
            <div
              v-if="article.tags && article.tags.length > 0"
              class="mt-10 border-t border-nimoura-border/30 pt-6"
            >
              <span
                class="mb-3 flex items-center gap-1.5 text-xs font-bold text-nimoura-velvet"
              >
                <i class="pi pi-tags text-xs text-nimoura-primary" />
                <span>برچسب‌های این مقاله:</span>
              </span>
              <div class="flex flex-wrap gap-2">
                <NuxtLink
                  v-for="tag in article.tags"
                  :key="tag.id"
                  :to="`/magazine?tag=${tag.slug}`"
                  class="transition"
                >
                  <Tag
                    :value="`#${tag.name}`"
                    severity="secondary"
                    class="!rounded-full !border !border-nimoura-border/50 !bg-nimoura-base/60 !px-3.5 !py-1 !text-xs !font-medium !text-nimoura-text-600 transition-colors hover:!border-nimoura-primary hover:!bg-nimoura-primary hover:!text-white"
                  />
                </NuxtLink>
              </div>
            </div>

            <!-- باکس بازخورد و لایک انتهای مقاله -->
            <div
              class="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-nimoura-border/30 bg-nimoura-base/60 p-5 sm:flex-row"
            >
              <div class="text-center sm:text-right">
                <p class="font-display text-sm font-bold text-nimoura-velvet">
                  آیا این مقاله برای شما مفید و آموزنده بود؟
                </p>
                <p class="mt-0.5 text-xs text-nimoura-text-500">
                  با ثبت امتیاز یا اشتراک‌گذاری، ما را در تولید محتوای بهتر یاری
                  کنید.
                </p>
              </div>
              <div
                class="flex shrink-0 flex-wrap items-center justify-center gap-2.5"
              >
                <Button
                  type="button"
                  :icon="hasLiked ? 'pi pi-heart-fill' : 'pi pi-heart'"
                  :label="
                    (hasLiked ? 'ممنون از همراهی شما!' : 'بله، مفید بود') +
                    ` (${likeCount})`
                  "
                  severity="secondary"
                  :disabled="liking"
                  class="!inline-flex !items-center !gap-2 !rounded-xl !px-4 !py-2 !text-xs !font-bold !shadow-2xs"
                  :class="
                    hasLiked
                      ? '!border-nimoura-primary !bg-nimoura-primary !text-white'
                      : '!border-nimoura-border/60 !bg-white !text-nimoura-text-700 hover:!border-nimoura-primary hover:!bg-nimoura-primary/5 hover:!text-nimoura-primary'
                  "
                  @click="toggleLike"
                />

                <Button
                  type="button"
                  icon="pi pi-share-alt"
                  label="اشتراک با دوستان"
                  severity="secondary"
                  class="!inline-flex !items-center !gap-1.5 !rounded-xl !border-nimoura-border/60 !bg-white !px-4 !py-2 !text-xs !font-medium !text-nimoura-text-600 !shadow-2xs hover:!border-nimoura-primary hover:!bg-nimoura-base hover:!text-nimoura-primary"
                  @click="copyArticleLink"
                />
              </div>
            </div>
          </article>

          <!-- ۵. سوالات متداول انتهای مقاله (داخل ستون ۸ تایی تا سایدبار کنار آن ادامه یابد) -->
          <MagazineArticleFaqAccordion
            v-if="article.faqs && article.faqs.length > 0"
            :faqs="article.faqs"
          />

          <!-- ۶. بخش دیدگاه‌ها و نظرات (داخل ستون ۸ تایی تا سایدبار تا انتهای نظرات بیاید) -->
          <MagazineArticleComments
            :article-id="article.id"
            :comment-count="article.commentCount || 0"
          />
        </div>
      </div>

      <!-- ============ بخش‌های تمام‌عرض پایین صفحه ============ -->

      <!-- اسلایدر محصولات معرفی‌شده در مقاله -->
      <section
        v-if="article.relatedProductIds && article.relatedProductIds.length > 0"
        class="mt-14 rounded-3xl border border-nimoura-border/40 bg-white py-5 shadow-xs"
      >
        <UtilsProductSlider
          title="محصولات معرفی‌شده در این مقاله"
          sub-title=""
          description="خرید با ضمانت اصالت کالا و ارسال سریع از فروشگاه نیمورا"
          :endpoint="`/api/products?ids=${article.relatedProductIds.join(',')}&limit=12`"
          :dont-show-btn-all="true"
          :hide-when-empty="true"
        />
      </section>

      <!-- مقالات مرتبط (پیشنهادی) -->
      <section v-if="relatedArticles.length > 0" class="mt-14">
        <div class="mb-6 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="h-6 w-1 rounded-full bg-nimoura-primary" />
            <h3
              class=" text-xl font-bold text-nimoura-velvet sm:text-2xl"
            >
              شاید این مقالات را هم دوست داشته باشید
            </h3>
          </div>
          <NuxtLink
            to="/magazine"
            class="inline-flex items-center gap-1 text-xs font-bold text-nimoura-primary transition hover:gap-2"
          >
            <span>مشاهده همه مطالب</span>
            <i class="pi pi-arrow-left !text-[10px]" />
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <MagazineArticleCard
            v-for="rel in relatedArticles"
            :key="rel.id"
            :article="rel"
          />
        </div>
      </section>
    </main>
  </div>
</template>
