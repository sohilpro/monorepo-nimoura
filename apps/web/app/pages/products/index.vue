<template>
  <section>
    <BannersSlot
      position-key="products-top"
      layout="single"
      spacing-class="mt-3 sm:mt-5"
    />
    <Categories />
  </section>
</template>

<script setup lang="ts">
definePageMeta({
  key: (route) => route.fullPath,
});

const config = useRuntimeConfig();
const siteUrl = config.public?.baseURL || "https://nimoura.ir";
const canonicalUrl = `${siteUrl}/products`;

const pageTitle = "همه محصولات آرایشی و مراقبتی | فروشگاه نیمورا";
const pageDescription =
  "مشاهده و خرید تمام محصولات آرایشی، پوستی و مراقبتی فروشگاه نیمورا با فیلتر دستهبندی، برند، قیمت و ضمانت اصالت کالا.";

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
  link: [{ rel: "canonical", href: canonicalUrl }],
});

useSchemaOrg([
  defineBreadcrumb({
    itemListElement: [
      { name: "خانه", item: siteUrl },
      { name: "همه محصولات", item: canonicalUrl },
    ],
  }),
  defineWebPage({
    "@type": "CollectionPage",
    name: "همه محصولات نیمورا",
    description: pageDescription,
    url: canonicalUrl,
  }),
]);
</script>
