<script setup lang="ts">
export interface FaqItem {
  question: string;
  answer: string;
}

const props = defineProps<{
  faqs: FaqItem[];
}>();

const activeIndexes = ref<number[]>([0]); // باز بودن اولین سوال به صورت پیش‌فرض

// ساخت ساختار اسکیما برای گوگل (FAQPage JSON-LD)
const faqSchema = computed(() => {
  if (!props.faqs || props.faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: props.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };
});

useHead(() => ({
  script: faqSchema.value
    ? [
        {
          type: "application/ld+json",
          children: JSON.stringify(faqSchema.value),
        },
      ]
    : [],
}));
</script>

<template>
  <section v-if="faqs && faqs.length > 0" class="my-12">
    <!-- تیتر بخش سوالات متداول -->
    <div class="mb-6 flex items-center gap-3">
      <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-nimoura-primary/10 text-nimoura-primary">
        <i class="pi pi-question-circle text-lg" />
      </span>
      <div>
        <h3 class="font-display text-xl sm:text-2xl font-bold text-nimoura-velvet">
          سوالات متداول شما
        </h3>
        <p class="text-xs text-nimoura-text-500 mt-0.5">
          پاسخ کارشناسان مجله نیمورا به پرتکرارترین پرسش‌ها
        </p>
      </div>
    </div>

    <!-- لیست آکاردئونی سوالات (PrimeVue Accordion) -->
    <Accordion v-model:value="activeIndexes" multiple class="!border-0 !bg-transparent space-y-3">
      <AccordionPanel
        v-for="(faq, idx) in faqs"
        :key="idx"
        :value="idx"
        class="!overflow-hidden !rounded-2xl !border !border-nimoura-text-100 !bg-white !shadow-xs transition-all duration-300 hover:!border-nimoura-primary/30"
        :class="activeIndexes.includes(idx) ? '!border-nimoura-primary/50' : ''"
      >
        <AccordionHeader
          class="!flex !w-full !items-center !justify-between !bg-white !px-4 !py-4 !text-right !font-vazir !text-sm !font-bold transition-colors sm:!px-5 sm:!text-base"
          :class="activeIndexes.includes(idx) ? '!text-nimoura-primary' : '!text-nimoura-velvet'"
        >
          <span class="flex items-center gap-3">
            <span
              class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs"
              :class="activeIndexes.includes(idx) ? 'bg-nimoura-primary !text-white' : 'bg-nimoura-base text-nimoura-text-500'"
            >
              {{ idx + 1 }}
            </span>
            <span class="leading-snug">{{ faq.question }}</span>
          </span>
          <template #toggleicon>
            <i
              class="pi pi-chevron-down mr-2 shrink-0 text-xs text-nimoura-text-400 transition-transform duration-300"
              :class="{ 'rotate-180 !text-nimoura-primary': activeIndexes.includes(idx) }"
            />
          </template>
        </AccordionHeader>
        <AccordionContent :pt="{ content: { class: '!bg-white !p-0' } }">
          <div class="border-t border-nimoura-border/20 px-5 pb-5 pt-1 text-xs leading-relaxed text-nimoura-text-600 sm:text-sm">
            {{ faq.answer }}
          </div>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>
  </section>
</template>
