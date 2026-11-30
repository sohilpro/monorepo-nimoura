<script setup lang="ts">
import type { Article, PaginationMeta } from '~~/server/types/magazine';

const props = defineProps<{
  articles: Article[] | null | undefined;
  pending: boolean;
  meta?: PaginationMeta;
}>();

const emit = defineEmits<{ (e: 'page-change', page: number): void }>();

function onPageChange(event: { page: number }) {
  emit('page-change', event.page + 1);
}
</script>

<template>
  <div>
    <div v-if="pending" class="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="i in 6" :key="i">
        <Skeleton height="220px" class="!mb-4 !rounded-2xl !bg-nimoura-text-100/60" />
        <Skeleton width="40%" height="12px" class="!mb-2 !rounded-full !bg-nimoura-text-100/60" />
        <Skeleton width="85%" class="!mb-2 !rounded-full !bg-nimoura-text-100/60" />
        <Skeleton width="60%" class="!rounded-full !bg-nimoura-text-100/60" />
      </div>
    </div>

    <div
      v-else-if="articles && articles.length"
      class="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
    >
      <MagazineArticleCard v-for="article in articles" :key="article.id" :article="article" />
    </div>

    <div v-else class="rounded-2xl border border-dashed border-nimoura-text-200 bg-white/60 py-16 text-center text-sm text-nimoura-text-400">
      مقاله‌ای با این مشخصات پیدا نشد.
    </div>

    <div v-if="meta && meta.totalPages > 1" class="mt-12 flex justify-center">
      <Paginator
        :rows="meta.itemsPerPage"
        :total-records="meta.totalItems"
        :first="(meta.currentPage - 1) * meta.itemsPerPage"
        :pt="{
          root: { class: '!flex !flex-wrap !items-center !justify-center !gap-1.5 !bg-transparent !p-0 !font-modam' },
          content: { class: '!flex !items-center !gap-1.5 !p-0' },
          pages: { class: '!flex !items-center !gap-1.5' },
          first: { class: '!flex !size-8 !items-center !justify-center !rounded-lg !border !border-nimoura-text-100 !bg-white !text-nimoura-text-600 transition-colors hover:!border-nimoura-primary/40 hover:!text-nimoura-primary' },
          prev: { class: '!flex !size-8 !items-center !justify-center !rounded-lg !border !border-nimoura-text-100 !bg-white !text-nimoura-text-600 transition-colors hover:!border-nimoura-primary/40 hover:!text-nimoura-primary' },
          page: ({ context }) => ({
            class: context.active
              ? '!flex !min-w-8 !items-center !justify-center !rounded-lg !border !border-nimoura-primary !bg-nimoura-primary !px-2 !text-sm !font-semibold !text-white hover:!text-white'
              : '!flex !min-w-8 !items-center !justify-center !rounded-lg !border !border-nimoura-text-100 !bg-white !px-2 !text-sm !text-nimoura-text-600 transition-colors hover:!border-nimoura-primary/40 hover:!text-nimoura-primary',
          }),
          next: { class: '!flex !size-8 !items-center !justify-center !rounded-lg !border !border-nimoura-text-100 !bg-white !text-nimoura-text-600 transition-colors hover:!border-nimoura-primary/40 hover:!text-nimoura-primary' },
          last: { class: '!flex !size-8 !items-center !justify-center !rounded-lg !border !border-nimoura-text-100 !bg-white !text-nimoura-text-600 transition-colors hover:!border-nimoura-primary/40 hover:!text-nimoura-primary' },
        }"
        @page="onPageChange"
      />
    </div>
  </div>
</template>
