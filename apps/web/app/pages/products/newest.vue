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
const canonicalUrl = `${siteUrl}/products/newest`;

const pageTitle = "جدیدترین محصولات آرایشی و مراقبتی | فروشگاه نیمورا";
const pageDescription =
  "مشاهده و خرید جدیدترین محصولات آرایشی، پوستی و مراقبتی اضافه‌شده به فروشگاه اینترنتی نیمورا با ضمانت اصالت کالا و ارسال سریع.";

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
      { name: "جدیدترین محصولات", item: canonicalUrl },
    ],
  }),
  defineWebPage({
    "@type": "CollectionPage",
    name: "جدیدترین محصولات نیمورا",
    description: pageDescription,
    url: canonicalUrl,
  }),
]);
</script>
