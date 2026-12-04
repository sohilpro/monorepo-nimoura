<script setup lang="ts">
import Button from "primevue/button";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

defineProps<{
  items: TocItem[];
  activeId?: string;
}>();

const isMobileOpen = ref(false);

function scrollToHeading(id: string) {
  isMobileOpen.value = false;
  const el = document.getElementById(id);
  if (el) {
    // در نظر گرفتن ارتفاع نوار چسبنده بالای صفحه (Header nav)
    const yOffset = -84;
    const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}
</script>

<template>
  <div v-if="items.length > 0">
    <!-- نسخه موبایل و تبلت: آکاردئون جمع‌شونده در ابتدای مقاله -->
    <div class="rounded-2xl border border-nimoura-border/40 bg-white p-4 shadow-xs lg:hidden">
      <Button
        text
        class="!flex !w-full !items-center !justify-between !gap-2 !p-0 !text-right !shadow-none"
        aria-controls="article-toc-mobile"
        :aria-expanded="isMobileOpen"
        @click="isMobileOpen = !isMobileOpen"
      >
        <span class="flex items-center gap-2.5 font-display text-xs font-bold text-nimoura-velvet sm:text-sm">
          <span class="flex size-7 items-center justify-center rounded-lg bg-nimoura-primary/10 text-nimoura-primary">
            <i class="pi pi-list !text-xs" />
          </span>
          <span>فهرست مطالب این مقاله ({{ items.length }} بخش)</span>
        </span>
        <i
          class="pi pi-chevron-down text-xs text-nimoura-text-400 transition-transform duration-300"
          :class="{ 'rotate-180 !text-nimoura-primary': isMobileOpen }"
        />
      </Button>

      <nav
        id="article-toc-mobile"
        v-show="isMobileOpen"
        class="mt-3.5 space-y-1.5 border-t border-nimoura-border/30 pt-3"
      >
        <Button
          v-for="(item, idx) in items"
          :key="item.id"
          text
          class="!flex !w-full !items-start !justify-start !gap-2 !rounded-xl !px-2.5 !py-1.5 !text-right !text-xs !font-normal !shadow-none transition-colors"
          :class="[
            item.level === 3
              ? '!pr-6 !text-nimoura-text-500'
              : '!font-medium !text-nimoura-text-700',
            activeId === item.id
              ? '!bg-nimoura-primary/10 !font-bold !text-nimoura-primary'
              : 'hover:!bg-nimoura-base hover:!text-nimoura-primary',
          ]"
          @click="scrollToHeading(item.id)"
        >
          <span class="shrink-0 font-modam text-[11px] opacity-60">
            {{ idx + 1 }}.
          </span>
          <span class="leading-relaxed">{{ item.text }}</span>
        </Button>
      </nav>
    </div>

    <!-- نسخه دسکتاپ: قرارگرفته در سایدبار چسبان -->
    <div class="hidden rounded-3xl border border-nimoura-border/40 bg-white p-5 shadow-xs lg:block sm:p-6">
      <div class="mb-4 flex items-center gap-2.5 border-b border-nimoura-border/30 pb-3.5">
        <span class="flex size-8 items-center justify-center rounded-xl bg-nimoura-primary/10 text-nimoura-primary">
          <i class="pi pi-align-right !text-sm" />
        </span>
        <div>
          <h3 class="font-display text-sm font-bold text-nimoura-velvet">
            فهرست مطالب
          </h3>
          <span class="text-[11px] text-nimoura-text-400">
            دسترسی سریع به {{ items.length }} سرفصل مقاله
          </span>
        </div>
      </div>

      <nav class="scrollbar-hide max-h-[38vh] space-y-1 overflow-y-auto pl-1">
        <Button
          v-for="(item, idx) in items"
          :key="item.id"
          text
          class="group !relative !flex !w-full !items-start !justify-start !rounded-xl !px-3 !py-2 !text-right !text-xs !font-normal !leading-relaxed !shadow-none transition-all"
          :class="[
            item.level === 3
              ? '!mr-3 !w-[calc(100%-0.75rem)] !text-nimoura-text-500'
              : '!font-medium !text-nimoura-text-700',
            activeId === item.id
              ? '!bg-nimoura-primary/10 !font-bold !text-nimoura-primary'
              : 'hover:!bg-nimoura-base hover:!text-nimoura-velvet',
          ]"
          @click="scrollToHeading(item.id)"
        >
          <!-- خط نشانگر سرفصل فعال -->
          <span
            v-if="activeId === item.id"
            class="absolute right-0 top-1.5 bottom-1.5 w-1 rounded-l-full bg-nimoura-primary"
          />
          <span class="ml-2 shrink-0 font-modam text-[11px] text-nimoura-text-400 group-hover:text-nimoura-primary">
            {{ idx + 1 }}.
          </span>
          <span class="line-clamp-2">{{ item.text }}</span>
        </Button>
      </nav>
    </div>
  </div>
</template>