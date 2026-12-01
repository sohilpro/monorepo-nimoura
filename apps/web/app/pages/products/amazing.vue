<template>
  <section>
    <Categories />
  </section>
</template>

<script setup lang="ts">
definePageMeta({
  key: (route) => route.fullPath,
});

const config = useRuntimeConfig();
const siteUrl = config.public?.baseURL || "https://nimoura.ir";
const canonicalUrl = `${siteUrl}/products/amazing`;

const pageTitle = "پیشنهادهای شگفت‌انگیز و تخفیف‌های ویژه | فروشگاه نیمورا";
const pageDescription =
  "مشاهده و خرید محصولات آرایشی و مراقبتی با تخفیف‌های شگفت‌انگیز، ضمانت اصالت کالا و ارسال سریع از فروشگاه اینترنتی نیمورا.";

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogUrl: canonicalUrl,
  ogType: "website",
  twitterCard: "summary_large_image",
});

useHead({
  link: [
    {
      rel: "canonical",
      href: canonicalUrl,
    },
  ],
});

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: [
      { name: "خانه", item: siteUrl },
      { name: "پیشنهادات شگفت‌انگیز", item: canonicalUrl },
    ],
  }),
  defineWebPage({
    "@type": "CollectionPage",
    name: "پیشنهادات شگفت‌انگیز نیمورا",
    description: pageDescription,
    url: canonicalUrl,
  }),
]);
</script>
