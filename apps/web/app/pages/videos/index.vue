<template>
    <Video />
</template>

<script setup lang="ts">
const config = useRuntimeConfig();
const siteUrl = config.public?.baseURL || "https://nimoura.ir";
const canonicalUrl = `${siteUrl}/videos`;

const pageTitle = "ویدیوهای آموزشی و نقد و بررسی محصولات | فروشگاه نیمورا";
const pageDescription =
  "تماشای ویدیوهای بررسی تخصصی، آموزش میکاپ، روتین مراقبت از پوست و معرفی محصولات آرایشی در فروشگاه اینترنتی نیمورا.";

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
      { name: "ویدیوها", item: canonicalUrl },
    ],
  }),
]);
</script>