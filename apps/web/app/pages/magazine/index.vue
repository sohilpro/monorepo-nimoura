<template>
  <Magazine />
</template>

<script setup lang="ts">
// لایه اختصاصی مجله با هدر و فوتر جداگانه
definePageMeta({ layout: 'magazine' });

const config = useRuntimeConfig();
const siteUrl = config.public?.baseURL || "https://nimoura.ir";
const canonicalUrl = `${siteUrl}/magazine`;

const pageTitle = "مجله زیبایی نیمورا | راهنمای مراقبت پوست، مو و آرایش";
const pageDescription =
  "جدیدترین مقالات تخصصی مراقبت از پوست و مو، معرفی ترندهای آرایشی، راهنمای انتخاب محصولات و بررسی تخصصی برندها در مجله زیبایی نیمورا.";

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogUrl: canonicalUrl,
  ogImage: `${siteUrl}/og-image.webp`,
  ogType: "website",
  twitterCard: "summary_large_image",
});

useHead({
  link: [{ rel: "canonical", href: canonicalUrl }],
});

useSchemaOrg([
  defineWebPage({
    "@type": "CollectionPage",
    name: pageTitle,
    description: pageDescription,
    url: canonicalUrl,
    inLanguage: "fa-IR",
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: "صفحه اصلی", item: siteUrl },
      { name: "مجله زیبایی نیمورا", item: canonicalUrl },
    ],
  }),
]);
</script>
