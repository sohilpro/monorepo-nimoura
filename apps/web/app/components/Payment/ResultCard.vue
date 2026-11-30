<template>
  <section class="mx-auto flex w-full items-center justify-center px-4 py-10 sm:py-16">
    <div class="relative w-full max-w-lg pt-8">
      <!-- ══ نشان وضعیت ══ -->
      <div class="absolute -top-2 left-1/2 z-10 -translate-x-1/2">
        <div
          class="flex size-20 items-center justify-center rounded-full shadow-[0_12px_35px_rgba(39,33,33,0.15)] ring-[7px] ring-nimoura-base sm:size-24"
          :class="badgeClass"
        >
          <ProgressSpinner
            v-if="result.status === 'loading'"
            style="width: 32px; height: 32px"
            stroke-width="4"
          />
          <i v-else-if="result.status === 'success'" class="pi pi-check text-3xl text-white" />
          <i v-else class="pi pi-times text-3xl text-white" />
        </div>
      </div>

      <div class="surface-card overflow-hidden">
        <!-- ══ هدر ══ -->
        <div
          class="px-6 pb-6 pt-14 text-center"
          :class="
            result.status === 'success'
              ? 'bg-gradient-to-b from-nimoura-success/8 to-white'
              : result.status === 'failed'
                ? 'bg-gradient-to-b from-nimoura-error/8 to-white'
                : 'bg-gradient-to-b from-nimoura-primary/8 to-white'
          "
        >
          <p class="text-[11px] font-medium text-nimoura-text-400">
            نتیجه تراکنش
          </p>
          <h1 class="mt-2 font-modam text-xl font-black sm:text-2xl" :class="titleClass">
            {{ title }}
          </h1>
          <p class="mx-auto mt-2 max-w-sm text-xs leading-6 text-nimoura-text-600 sm:text-sm">
            {{ result.message }}
          </p>
        </div>

        <!-- ══ جزئیات ══ -->
        <div class="border-t border-nimoura-text-100 px-5 py-5 sm:px-6">
          <dl class="space-y-3.5 text-sm">
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-2 text-nimoura-text-500">
                <i class="pi pi-wallet text-xs text-nimoura-primary" />
                درگاه پرداخت
              </dt>
              <dd class="font-semibold text-nimoura-text-800">{{ gatewayLabel }}</dd>
            </div>
            <div v-if="result.refId" class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-2 text-nimoura-text-500">
                <i class="pi pi-hashtag text-xs text-nimoura-primary" />
                شماره پیگیری
              </dt>
              <dd class="font-modam text-xs font-bold text-nimoura-velvet" dir="ltr">
                {{ result.refId }}
              </dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-2 text-nimoura-text-500">
                <i class="pi pi-calendar text-xs text-nimoura-primary" />
                تاریخ تراکنش
              </dt>
              <dd class="text-xs font-semibold text-nimoura-text-800">{{ formattedDate }}</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-2 text-nimoura-text-500">
                <i class="pi pi-info-circle text-xs text-nimoura-primary" />
                وضعیت
              </dt>
              <dd>
                <span
                  class="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  :class="
                    result.status === 'success'
                      ? 'bg-nimoura-success/10 text-nimoura-success'
                      : result.status === 'failed'
                        ? 'bg-nimoura-error/10 text-nimoura-error'
                        : 'bg-nimoura-text-100 text-nimoura-text-600'
                  "
                >
                  {{ statusLabel }}
                </span>
              </dd>
            </div>
          </dl>

          <!-- ══ اقدامات ══ -->
          <div class="mt-6 space-y-2.5">
            <NuxtLink v-if="result.status === 'success'" to="/profile" class="btn-primary w-full">
              <i class="pi pi-user text-xs" />
              مشاهده سفارشها
            </NuxtLink>
            <NuxtLink v-if="result.status === 'failed'" to="/cart/payment" class="btn-primary w-full">
              <i class="pi pi-refresh text-xs" />
              تلاش مجدد پرداخت
            </NuxtLink>
            <NuxtLink to="/products" class="btn-outline w-full">
              <i class="pi pi-shopping-bag text-xs" />
              بازگشت به فروشگاه
            </NuxtLink>
            <NuxtLink to="/" class="block py-1 text-center text-xs text-nimoura-text-400 hover:text-nimoura-primary">
              بازگشت به صفحه اصلی
            </NuxtLink>
          </div>

          <p
            v-if="result.status === 'success'"
            class="mt-5 flex items-start gap-2 rounded-xl bg-nimoura-base px-3.5 py-3 text-[11px] leading-5 text-nimoura-text-600"
          >
            <i class="pi pi-check-circle mt-0.5 text-nimoura-success" />
            سفارش شما ثبت شد و جزئیات ارسال از طریق پیامک و حساب کاربریتان در دسترس است.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ result: PaymentResult }>();

const title = computed(() => {
  if (props.result.status === 'loading') return 'در حال تایید تراکنش';
  return props.result.status === 'success'
    ? 'پرداخت با موفقیت انجام شد'
    : 'پرداخت ناموفق بود';
});

const statusLabel = computed(() => {
  if (props.result.status === 'loading') return 'در حال بررسی';
  return props.result.status === 'success' ? 'موفق' : 'ناموفق';
});

const titleClass = computed(() =>
  props.result.status === 'loading'
    ? 'text-nimoura-text-700'
    : props.result.status === 'success'
      ? 'text-nimoura-success'
      : 'text-nimoura-error',
);

const badgeClass = computed(() =>
  props.result.status === 'loading'
    ? 'bg-gradient-to-br from-nimoura-text-300 to-nimoura-text-500'
    : props.result.status === 'success'
      ? 'bg-gradient-to-br from-nimoura-success to-emerald-700'
      : 'bg-gradient-to-br from-nimoura-error to-rose-700',
);

const gatewayLabel = computed(() =>
  props.result.gateway === 'torobpay' ? 'تربپی' : 'زرینپال',
);

const formattedDate = computed(() => formatDate(props.result.date));
</script>
