<script setup lang="ts">
import type { Article, Category } from "~~/server/types/magazine";

// ── دادههای زنده برای فوتر ─────────────────────────────────────────
const { data: categoriesData } = useMagazineCategoriesTree();
const categories = computed<Category[]>(() => {
  const raw: any = categoriesData.value;
  const list = raw?.data ?? raw;
  return (Array.isArray(list) ? list : []).slice(0, 6);
});

const { data: popularData }: any = useFetch("/api/magazine/articles", {
  query: { sort: "popular", limit: 4 },
  key: "magazine-footer-popular",
});
const popular = computed<Article[]>(() => {
  const raw: any = popularData.value;
  const list = raw?.data?.items ?? raw?.items ?? [];
  return Array.isArray(list) ? list : [];
});

const year = computed(() =>
  new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
  }).format(new Date()),
);

const socials = [
  {
    icon: "pi pi-instagram",
    href: "https://www.instagram.com/nimoura.ir",
    label: "اینستاگرام",
  },
  { icon: "pi pi-telegram", href: "https://t.me/nimoura_ir", label: "تلگرام" },
  {
    icon: "pi pi-whatsapp",
    href: "https://wa.me/989036039314",
    label: "واتساپ",
  },
];
</script>

<template>
  <footer class="relative mt-auto overflow-hidden bg-nimoura-velvet text-white">
    <div
      class="pointer-events-none absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-nimoura-primary/15 blur-3xl"
    />
    <div
      class="pointer-events-none absolute bottom-0 -left-20 h-80 w-80 rounded-full bg-nimoura-accent/10 blur-3xl"
    />

    <!-- ── باند خبرنامه (کارت تیره روی باند روشن، هماهنگ با پالت مجله) ── -->
    <div
      class="relative isolate overflow-hidden border-t border-nimoura-text-100/80 bg-nimoura-base py-12 sm:py-16 lg:py-20"
      dir="rtl"
    >
      <!-- افکت‌های نوری ملایم در پس‌زمینه باند روشن -->
      <div
        class="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-nimoura-primary/10 blur-3xl"
      />
      <div
        class="pointer-events-none absolute -bottom-24 left-1/3 -z-10 h-72 w-72 rounded-full bg-nimoura-accent/20 blur-3xl"
      />

      <div class="mx-auto max-w-6xl px-5 sm:px-8">
        <div class="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <!-- ستون متن و توضیحات (۷ ستون در دسکتاپ) -->
          <div
            class="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-right"
          >
            <!-- تگ بالای عنوان -->
            <div
              class="inline-flex items-center gap-2 rounded-full border border-nimoura-primary/15 bg-white/80 p-1 pr-1.5 pl-3.5 shadow-2xs backdrop-blur-sm"
            >
              <span
                class="flex size-6 items-center justify-center rounded-full bg-nimoura-primary/10 text-nimoura-primary"
              >
                <i class="pi pi-envelope !text-xs" />
              </span>
              <span class="text-xs font-bold text-nimoura-velvet">
                خبرنامه مجله نیمورا
              </span>
            </div>

            <!-- عنوان اصلی با تاکید بصری -->
            <h2
              class="mt-4 font-modam text-2xl font-black leading-snug text-nimoura-velvet sm:text-3xl lg:text-4xl lg:leading-tight"
            >
              هر هفته، یک دوز
              <span class="relative inline-block text-nimoura-primary">
                الهام زیبایی
                <span
                  class="absolute -bottom-1 right-0 h-2 w-full -z-10 rounded-full bg-nimoura-primary/15"
                />
              </span>
            </h2>

            <!-- متن توضیحی با اصلاح نیم‌فاصله‌ها -->
            <p
              class="mt-4 max-w-xl text-xs leading-7 text-nimoura-text-600 sm:text-sm sm:leading-8"
            >
              تازه‌ترین مقالات تخصصی، راهنمای گام‌به‌گام روتین پوستی و معرفی
              محصولات منتخب را مستقیم در ایمیل یا پیامک خود دریافت کنید.
            </p>

            <!-- ویژگی‌ها و نقاط قوت (افزایش نرخ عضویت) -->
            <div
              class="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-nimoura-text-600 lg:justify-start"
            >
              <div class="flex items-center gap-2">
                <i class="pi pi-check-circle text-sm text-nimoura-primary" />
                <span>کدهای تخفیف اختصاصی</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="pi pi-check-circle text-sm text-nimoura-primary" />
                <span>روتین‌های مراقبتی استاندارد</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="pi pi-shield text-sm text-nimoura-primary" />
                <span>بدون ارسال پیامک تبلیغاتی مزاحم</span>
              </div>
            </div>
          </div>

          <!-- ستون باکس خبرنامه (۵ ستون در دسکتاپ) -->
          <div
            class="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none"
          >
            <!-- سایه نوری پشت باکس خبرنامه برای برجسته‌سازی کارت تیره -->
            <div
              class="pointer-events-none absolute -inset-2 -z-10 rounded-[28px] bg-gradient-to-tr from-nimoura-primary/15 via-transparent to-nimoura-accent/20 blur-xl"
            />
            <MagazineNewsletterBox />
          </div>
        </div>
      </div>
    </div>

    <!-- ── ستون‌های فوتر ── -->
    <div
      class="relative mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-16"
      dir="rtl"
    >
      <div
        class="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8"
      >
        <!-- ۱. ستون برند (۴ ستون در دسکتاپ) -->
        <div class="sm:col-span-2 lg:col-span-4 lg:pl-6">
          <NuxtLink
            to="/magazine"
            class="inline-flex items-center gap-1.5 focus:outline-none"
          >
            <span
              class="font-modam text-2xl font-black tracking-tight text-white sm:text-3xl"
            >
              نیمورا <span class="text-nimoura-primary">مگ</span>
            </span>
          </NuxtLink>

          <p
            class="mt-4 max-w-sm text-xs leading-7 text-white/65 sm:text-[13px]"
          >
            مرجعی تخصصی برای زیبایی آگاهانه؛ پر از راهنما، بررسی‌های علمی و
            تجربه‌های واقعی از دنیای مراقبت از پوست، مو و آرایش.
          </p>

          <!-- شبکه‌های اجتماعی -->
          <div class="mt-6 flex items-center gap-2.5">
            <Button
              v-for="social in socials"
              :key="social.label"
              as="a"
              :href="social.href"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="social.label"
              :icon="social.icon"
              text
              severity="secondary"
              class="!inline-flex !size-10 !items-center !justify-center !rounded-xl !border !border-white/10 !bg-white/5 !p-0 !text-base !text-white/75 transition-all duration-300 hover:!-translate-y-0.5 hover:!border-nimoura-primary hover:!bg-nimoura-primary hover:!text-white hover:!shadow-lg hover:!shadow-nimoura-primary/25"
            />
          </div>
        </div>

        <!-- ۲. دسته‌بندی‌ها (۲ ستون در دسکتاپ) -->
        <div class="lg:col-span-2">
          <h3 class="mb-5 flex items-center gap-2 text-sm font-bold text-white">
            <span class="h-1.5 w-1.5 rounded-full bg-nimoura-primary" />
            <span>دسته‌بندی‌ها</span>
          </h3>

          <ul class="space-y-3 text-xs text-white/65">
            <li v-for="cat in categories" :key="cat.id">
              <NuxtLink
                :to="`/magazine?category=${cat.slug}`"
                class="group inline-flex items-center gap-1.5 transition-all duration-200 hover:-translate-x-1 hover:text-nimoura-accent"
              >
                <i
                  class="pi pi-angle-left !text-[10px] text-white/30 transition-colors group-hover:text-nimoura-accent"
                />
                <span>{{ cat.name }}</span>
              </NuxtLink>
            </li>
            <li v-if="!categories.length" class="text-xs text-white/40">
              در حال بارگذاری…
            </li>
          </ul>
        </div>

        <!-- ۳. کاوش نیمورا (۲ ستون در دسکتاپ) -->
        <div class="lg:col-span-2">
          <h3 class="mb-5 flex items-center gap-2 text-sm font-bold text-white">
            <span class="h-1.5 w-1.5 rounded-full bg-nimoura-accent" />
            <span>کاوش نیمورا</span>
          </h3>

          <ul class="space-y-3 text-xs text-white/65">
            <li>
              <NuxtLink
                to="/"
                class="group inline-flex items-center gap-1.5 transition-all duration-200 hover:-translate-x-1 hover:text-nimoura-accent"
              >
                <i
                  class="pi pi-angle-left !text-[10px] text-white/30 transition-colors group-hover:text-nimoura-accent"
                />
                <span>فروشگاه نیمورا</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                to="/magazine"
                class="group inline-flex items-center gap-1.5 transition-all duration-200 hover:-translate-x-1 hover:text-nimoura-accent"
              >
                <i
                  class="pi pi-angle-left !text-[10px] text-white/30 transition-colors group-hover:text-nimoura-accent"
                />
                <span>همه مقالات مجله</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink
                to="/cart"
                class="group inline-flex items-center gap-1.5 transition-all duration-200 hover:-translate-x-1 hover:text-nimoura-accent"
              >
                <i
                  class="pi pi-angle-left !text-[10px] text-white/30 transition-colors group-hover:text-nimoura-accent"
                />
                <span>سبد خرید من</span>
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- ۴. پربازدیدترین‌ها (۴ ستون در دسکتاپ) -->
        <div class="sm:col-span-2 lg:col-span-4">
          <h3 class="mb-5 flex items-center gap-2 text-sm font-bold text-white">
            <span class="h-1.5 w-1.5 rounded-full bg-nimoura-primary" />
            <span>پربازدیدترین‌ها</span>
          </h3>

          <ul class="space-y-3.5">
            <li v-for="article in popular" :key="article.id">
              <NuxtLink
                :to="`/magazine/${article.slug}`"
                class="group flex items-center gap-3 rounded-xl p-1.5 -mx-1.5 transition-colors duration-200 hover:bg-white/5"
              >
                <span
                  class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5"
                >
                  <img
                    v-if="article.coverImage"
                    :src="formatImageUrl(article.coverImage)"
                    :alt="article.title"
                    loading="lazy"
                    class="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <i v-else class="pi pi-image text-xs text-white/30" />
                </span>

                <span
                  class="line-clamp-2 text-xs font-medium leading-5 text-white/75 transition-colors duration-200 group-hover:text-nimoura-accent"
                >
                  {{ article.title }}
                </span>
              </NuxtLink>
            </li>
            <li v-if="!popular.length" class="text-xs text-white/40">
              در حال بارگذاری…
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- ── نوار پایین (کپی‌رایت) ── -->
    <div class="relative border-t border-white/10 bg-black/15" dir="rtl">
      <div
        class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-5 text-center text-[11px] text-white/50 sm:flex-row sm:px-8 sm:text-right"
      >
        <span
          >© {{ year }} مجله نیمورا — تمامی حقوق مادی و معنوی محفوظ است.</span
        >

        <span class="inline-flex items-center gap-1.5">
          <span>ساخته شده با</span>
          <i class="pi pi-heart-fill !text-[11px] text-nimoura-primary" />
          <span>برای علاقه‌مندان به زیبایی</span>
        </span>
      </div>
    </div>
  </footer>
</template>
