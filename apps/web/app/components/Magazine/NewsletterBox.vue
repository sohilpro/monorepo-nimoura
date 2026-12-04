<script setup lang="ts">
import { ref } from "vue";
import Button from "primevue/button";
import InputText from "primevue/inputtext";
import Tag from "primevue/tag";

const contact = ref("");
const submitted = ref(false);
const loading = ref(false);
const toast = useAppToast();

// تبدیل اعداد فارسی و عربی به انگلیسی برای جلوگیری از خطای اعتبارسنجی
function toEnglishDigits(str: string) {
  return str
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

async function subscribe() {
  const val = toEnglishDigits(contact.value.trim());

  if (!val) {
    toast.add({
      severity: "warn",
      summary: "ورودی الزامی است",
      detail: "لطفاً شماره موبایل یا ایمیل خود را وارد نمایید.",
      life: 3000,
    });
    return;
  }

  const isPhone = /^(?:0|\+?98)?(9\d{9})$/.test(val);
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  if (!isPhone && !isEmail) {
    toast.add({
      severity: "error",
      summary: "فرمت نامعتبر",
      detail: "لطفاً یک شماره موبایل معتبر یا یک ایمیل صحیح وارد کنید.",
      life: 4000,
    });
    return;
  }

  loading.value = true;
  try {
    const res: any = await $fetch("/api/newsletter/subscribe", {
      method: "POST",
      body: { contact: val, source: "magazine" },
    });
    submitted.value = true;
    toast.add({
      severity: "success",
      summary: "عضویت در خبرنامه",
      detail:
        res?.data?.message || res?.message || "عضویت شما با موفقیت ثبت شد!",
      life: 4000,
    });
  } catch (err: any) {
    toast.add({
      severity: "error",
      summary: "خطا",
      detail:
        err?.data?.message || err?.message || "خطایی در ثبت عضویت رخ داد.",
      life: 4000,
    });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section
    dir="rtl"
    class="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-nimoura-velvet px-5 py-10 text-center shadow-xl sm:px-14 sm:py-16"
  >
    <!-- افکت‌های نوری پس‌زمینه -->
    <div
      class="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-nimoura-primary/25 blur-3xl"
    />
    <div
      class="pointer-events-none absolute -bottom-24 -right-24 -z-10 h-72 w-72 rounded-full bg-nimoura-accent/25 blur-3xl"
    />

    <div class="relative mx-auto max-w-xl">
      <!-- تگ بالای عنوان -->
      <Tag
        icon="pi pi-sparkles"
        value="مجله تخصصی و خبرنامه نیمورا"
        severity="secondary"
        class="!mb-4 ! inline-flex !items-center !gap-1.5 !rounded-full !border !border-white/10 !bg-white/10 !px-3.5 !py-1.5 !text-xs !font-semibold !text-nimoura-accent !backdrop-blur-md"
      />

      <!-- عنوان و توضیحات -->
      <h2
        class="font-display text-2xl font-bold leading-tight text-white sm:text-4xl"
      >
        تخفیف‌های اختصاصی و تازه‌های زیبایی
      </h2>
      <p
        class="mx-auto mt-3.5 max-w-md text-xs leading-7 text-white/75 sm:text-sm sm:leading-7"
      >
        جشنواره‌های ویژه، کدهای تخفیف هدیه و جدیدترین مقالات مراقبت پوست؛ مستقیم
        در پیامک یا ایمیل‌تان.
      </p>

      <!-- فرم عضویت -->
      <form
        v-if="!submitted"
        novalidate
        dir="rtl"
        class="mx-auto mt-8 flex w-full max-w-lg flex-col items-stretch gap-3 sm:flex-row sm:items-center"
        @submit.prevent="subscribe"
      >
        <!-- کادر ورودی به همراه آیکون -->
        <div class="relative flex-1">
          <i
            class="pi pi-envelope pointer-events-none absolute right-3.5 top-1/2 z-10 -translate-y-1/2 text-base text-white/50"
          />
          <InputText
            v-model="contact"
            type="text"
            :disabled="loading"
            placeholder="شماره موبایل یا ایمیل شما..."
            class="!h-12 !w-full !rounded-xl !border !border-white/15 !bg-white/10 !py-0 !pl-4 !pr-11 !text-right !text-sm !text-white !shadow-none !backdrop-blur-sm transition-all placeholder:!text-right placeholder:!text-white/45 hover:!border-white/30 focus:!border-nimoura-accent focus:!bg-white/15 focus:!ring-2 focus:!ring-nimoura-accent/20"
          />
        </div>

        <!-- دکمه ثبت -->
        <Button
          type="submit"
          :loading="loading"
          :label="loading ? 'در حال ثبت...' : 'عضویت '"
          class="!h-12 !shrink-0 !justify-center !gap-2 !rounded-xl !border !border-nimoura-accent !bg-nimoura-accent !px-6 !py-0 !text-sm !font-bold !text-nimoura-velvet !shadow-sm transition-all duration-200 hover:!border-white hover:!bg-white hover:!text-nimoura-velvet disabled:!opacity-60 sm:!w-16"
        />
      </form>

      <!-- پیام موفقیت‌آمیز بودن عضویت -->
      <div
        v-else
        class="mx-auto mt-8 flex max-w-lg items-center justify-center gap-2.5 rounded-2xl border border-nimoura-accent/30 bg-white/10 px-4 py-3.5 text-xs font-semibold text-nimoura-accent backdrop-blur-md sm:text-sm"
      >
        <i class="pi pi-check-circle shrink-0 text-base" />
        <span>عضویت شما با موفقیت ثبت شد! منتظر شگفتانه‌های ما باشید.</span>
      </div>
    </div>
  </section>
</template>
