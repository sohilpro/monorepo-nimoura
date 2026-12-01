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
const canonicalUrl = `${siteUrl}/products/best-seller`;

const pageTitle = "پرفروش‌ترین محصولات آرایشی و مراقبتی | فروشگاه نیمورا";
const pageDescription =
  "مشاهده و خرید پرفروش‌ترین و محبوب‌ترین محصولات آرایشی، پوستی و زیبایی با ضمانت اصالت کالا و ارسال سریع از فروشگاه اینترنتی نیمورا.";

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
      { name: "پرفروش‌ترین محصولات", item: canonicalUrl },
    ],
  }),
  defineWebPage({
    "@type": "CollectionPage",
    name: "پرفروش‌ترین محصولات نیمورا",
    description: pageDescription,
    url: canonicalUrl,
  }),
]);
</script>
