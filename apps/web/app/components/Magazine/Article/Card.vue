<script setup lang="ts">
import Card from 'primevue/card';
import type { Article } from '~~/server/types/magazine';

const props = withDefaults(defineProps<{ article: Article; size?: 'md' | 'lg' }>(), {
  size: 'md',
});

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
    class="group block h-full rounded-2xl"
  >
    <Card
      class="!flex !h-full !w-full !flex-col !overflow-hidden !rounded-2xl !border !border-nimoura-text-100 !bg-white !p-0 !shadow-[0_8px_30px_rgba(39,33,33,0.05)] transition-all duration-300 group-hover:!border-nimoura-primary/40 group-hover:!shadow-lg"
      :pt="{
        header: { class: '!m-0 !p-0' },
        body: { class: '!flex !flex-1 !flex-col !p-0' },
        title: { class: '!m-0 !p-0' },
        content: { class: '!m-0 !p-0' },
        footer: { class: '!m-0 !p-0' },
      }"
    >
      <!-- تصویر کاور با نسبت تصویر شکیل -->
      <template #header>
        <div
          class="relative overflow-hidden rounded-2xl bg-nimoura-accent/15"
          :class="size === 'lg' ? 'aspect-[16/10]' : 'aspect-[16/10] sm:aspect-[4/3]'"
        >
          <img
            v-if="article.coverImage"
            :src="formatImageUrl(article.coverImage)"
            :alt="article.coverImageAlt || article.title"
            loading="lazy"
            class="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div v-else class="flex h-full w-full items-center justify-center bg-nimoura-base font-bold text-nimoura-primary/40">
            مجله نیمورا
          </div>

          <!-- برچسب دسته‌بندی روی کاور -->
          <Tag
            v-if="article.category?.name"
            :value="article.category.name"
            class="!absolute !right-3 !top-3 !rounded-full !border-0 !bg-white/90 !px-3 !py-1 !text-[11px] !font-bold !text-nimoura-primary !shadow-xs !backdrop-blur"
          />
        </div>
      </template>

      <template #title>
        <h3
          class="font-display font-bold text-nimoura-velvet transition-colors group-hover:text-nimoura-primary"
          :class="size === 'lg' ? 'text-xl sm:text-2xl leading-snug' : 'text-base sm:text-lg leading-snug'"
        >
          {{ article.title }}
        </h3>
      </template>

      <template #content>
        <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-nimoura-text-600 sm:text-sm">
          {{ article.summary }}
        </p>
      </template>

      <!-- اطلاعات نویسنده و زمان -->
      <template #footer>
        <div class="mt-auto flex items-center justify-between border-t border-nimoura-text-100 pt-4 text-[11px] text-nimoura-text-400">
          <div class="flex items-center gap-1.5">
            <span class="font-medium text-nimoura-text-600">{{ article.author?.name || 'تحریریه نیمورا' }}</span>
            <span>·</span>
            <span>{{ article.readingTime || 3 }} دقیقه مطالعه</span>
          </div>

          <div class="flex items-center gap-3">
            <span v-if="article.publishedAt" class="font-modam text-nimoura-text-400">
              {{ formatDate(article.publishedAt) }}
            </span>
            <span v-if="article.likeCount > 0" class="flex items-center gap-1 font-medium text-nimoura-primary">
              <i class="pi pi-heart-fill text-[10px]!" />
              <span class="font-modam">{{ article.likeCount }}</span>
            </span>
          </div>
        </div>
      </template>
    </Card>
  </NuxtLink>
</template>
