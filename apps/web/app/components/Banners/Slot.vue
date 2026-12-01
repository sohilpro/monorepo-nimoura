<script setup lang="ts">
import type { BannerLayout } from "#shared/types/banners";

const props = withDefaults(
  defineProps<{
    positionKey: string;
    layout?: BannerLayout;
    title?: string;
    viewAllLink?: string;
    autoplay?: number | false;
    heightClass?: string;
    aspectClass?: string;
    mobileScroll?: boolean;
    showTitle?: boolean;
    contained?: boolean;
    spacingClass?: string;
    lazy?: boolean;
  }>(),
  {
    layout: "carousel",
    autoplay: 4500,
    contained: true,
    spacingClass: "mt-3 sm:mt-6",
  },
);

// 🟢 نسبت استاندارد کاروسل: موبایل بلندتر، تبلت متعادل، دسکتاپ عریض
// فقط برای carousel اعمال می‌شود؛ در چیدمان‌های Grid نسبت هر layout از CONFIG خودش
// می‌آید و این پیش‌فرض نباید آن را بازنویسی کند (وگرنه grid-4 روی دسکتاپ 3:1 می‌شد).
const CAROUSEL_HEIGHT_CLASS = "aspect-[4/3] sm:aspect-[2/1] lg:aspect-[3/1]";
const carouselHeightClass = computed(
  () => props.heightClass ?? CAROUSEL_HEIGHT_CLASS,
);

const { banners, loading, start } = useBanners(() => props.positionKey, {
  lazy: props.lazy,
});

const listKey = computed(() => banners.value.map((b) => b.id).join("-"));

const root = useTemplateRef<HTMLElement>("root");

if (props.lazy) {
  onMounted(() => {
    const { stop } = useIntersectionObserver(
      root,
      ([entry]) => {
        if (entry?.isIntersecting) {
          start();
          stop();
        }
      },
      { rootMargin: "300px 0px" },
    );
  });
}
</script>

<template>
  <section
    v-if="loading || banners.length"
    ref="root"
    class="w-full"
    :class="[
      contained && 'mx-auto max-w-7xl px-3 sm:px-6 lg:px-8',
      spacingClass,
    ]"
  >
    <!-- Header -->
    <header v-if="title" class="mb-3 flex items-center justify-between sm:mb-4">
      <h2
        class="flex items-center gap-2 text-base font-bold text-nimoura-text-800 sm:text-lg"
      >
        <span
          class="h-5 w-1 rounded-full bg-nimoura-primary"
          aria-hidden="true"
        />
        {{ title }}
      </h2>
      <NuxtLink
        v-if="viewAllLink"
        :to="viewAllLink"
        class="text-xs font-medium text-nimoura-text-500 transition-colors hover:text-nimoura-primary sm:text-sm"
      >
        مشاهده همه
      </NuxtLink>
    </header>

    <template v-if="layout === 'carousel'">
      <!-- 🟢 استفاده از همان heightClass برای لودینگ جهت جلوگیری از Layout Shift -->
      <div
        v-if="loading"
        class="w-full animate-pulse rounded-2xl bg-nimoura-primary/10"
        :class="carouselHeightClass"
      />
      <BannersCarousel
        v-else
        :key="listKey"
        :banners="banners"
        :autoplay="autoplay"
        :height-class="carouselHeightClass"
      />
    </template>

    <BannersGrid
      v-else
      :key="listKey"
      :banners="banners"
      :layout="layout"
      :loading="loading"
      :height-class="heightClass"
      :aspect-class="aspectClass"
      :mobile-scroll="mobileScroll"
      :show-title="showTitle"
    />
  </section>
</template>
