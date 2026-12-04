<script setup lang="ts">
import Card from 'primevue/card';
import Tag from 'primevue/tag';
import type { Article } from '~~/server/types/magazine';

const props = withDefaults(
  defineProps<{
    article: Article;
    size?: 'md' | 'lg';
  }>(),
  {
    size: 'md',
  }
);

function formatDate(date?: string) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('fa-IR', {
    month: 'short',
    day: 'numeric',
  });
}
</script>

<template>
  <NuxtLink
    :to="`/magazine/${article.slug}`"
    class="group block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-nimoura-primary/50"
  >
    <Card
      class="!flex !h-full !w-full !flex-col !overflow-hidden !rounded-2xl !border !border-nimoura-text-100/80 !bg-white !p-0 !shadow-[0_4px_20px_rgba(39,33,33,0.04)] transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:!border-nimoura-primary/30 group-hover:!shadow-[0_14px_34px_rgba(39,33,33,0.09)]"
      :pt="{
        header: { class: '!m-0 !p-0' },
        body: {
          class: [
            '!flex !flex-1 !flex-col !justify-between !gap-3',
            size === 'lg' ? '!p-5 sm:!p-6' : '!p-4 sm:!p-5',
          ],
        },
        caption: { class: '!m-0 !p-0 !flex !flex-col !gap-0' },
        title: { class: '!m-0 !p-0' },
        content: { class: '!m-0 !p-0 !flex-1' },
        footer: { class: '!m-0 !p-0 !mt-auto' },
      }"
    >
      <!-- تصویر کاور -->
      <template #header>
        <div
          class="relative overflow-hidden border-b border-nimoura-text-100/50 bg-nimoura-accent/15"
          :class="size === 'lg' ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-[4/3]'"
        >
          <img
            v-if="article.coverImage"
            :src="formatImageUrl(article.coverImage)"
            :alt="article.coverImageAlt || article.title"
            loading="lazy"
            class="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            v-else
            class="flex h-full w-full items-center justify-center bg-nimoura-base text-sm font-bold text-nimoura-primary/40"
          >
            مجله نیمورا
          </div>

          <!-- برچسب دسته‌بندی روی کاور -->
          <Tag
            v-if="article.category?.name"
            :value="article.category.name"
            class="!absolute !right-3.5 !top-3.5 !rounded-full !border !border-white/40 !bg-white/90 !px-3 !py-1 !text-[11px] !font-bold !text-nimoura-primary !shadow-sm !backdrop-blur-md"
          />
        </div>
      </template>

      <!-- عنوان مقاله -->
      <template #title>
        <h3
          class="line-clamp-2 font-display font-bold text-nimoura-velvet transition-colors duration-200 group-hover:text-nimoura-primary"
          :class="
            size === 'lg'
              ? 'text-lg leading-snug sm:text-xl'
              : 'text-base leading-snug sm:text-[17px]'
          "
        >
          {{ article.title }}
        </h3>
      </template>

      <!-- خلاصه مقاله -->
      <template #content>
        <p
          v-if="article.summary"
          class="line-clamp-2 text-xs leading-relaxed text-nimoura-text-600 sm:text-sm"
        >
          {{ article.summary }}
        </p>
      </template>

      <!-- اطلاعات نویسنده و زمان -->
      <template #footer>
        <div class="mt-1 flex items-center justify-between border-t border-nimoura-text-100/80 pt-3.5 text-[11px] text-nimoura-text-400 sm:text-xs">
          <div class="flex min-w-0 items-center gap-1.5">
            <span class="truncate font-medium text-nimoura-text-600">
              {{ article.author?.name || 'تحریریه نیمورا' }}
            </span>
            <span class="shrink-0 opacity-60">•</span>
            <span class="shrink-0">{{ article.readingTime || 3 }} دقیقه مطالعه</span>
          </div>

          <div class="flex shrink-0 items-center gap-3 pr-2">
            <span v-if="article.publishedAt" class="font-modam text-nimoura-text-400">
              {{ formatDate(article.publishedAt) }}
            </span>
            <span
              v-if="article.likeCount > 0"
              class="flex items-center gap-1 font-medium text-nimoura-primary"
            >
              <i class="pi pi-heart-fill !text-[10px]" />
              <span class="font-modam">{{ article.likeCount }}</span>
            </span>
          </div>
        </div>
      </template>
    </Card>
  </NuxtLink>
</template>