<template>
  <img
    v-if="isImage"
    :src="formatImageUrl(icon) || undefined"
    :class="size"
    class="shrink-0 object-contain"
    alt=""
  />
  <i v-else-if="icon" :class="[icon, size]" />
  <component :is="fallbackIcon" v-else :class="size" />
</template>

<script setup lang="ts">
import { useCategoryIcon } from '~/composables/useCategoryIcon';

const props = withDefaults(
  defineProps<{
    icon?: string | null;
    slug?: string | null;
    size?: string;
  }>(),
  {
    icon: null,
    slug: null,
    size: 'size-10',
  },
);

// مقدار آیکون یا آدرس تصویر آپلودشده است یا (برای دادههای قدیمی) کلاس PrimeIcons
const isImage = computed(() => {
  const value = props.icon?.trim();
  if (!value) return false;
  return (
    /^(https?:\/\/|\/|\.\/|data:image\/)/i.test(value) ||
    /\.(svg|png|jpe?g|webp)(\?|$)/i.test(value)
  );
});

const fallbackIcon = computed(() => useCategoryIcon(props.slug));
</script>
