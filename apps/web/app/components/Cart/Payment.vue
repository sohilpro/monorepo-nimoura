<template>
  <section class="mx-auto w-full pb-32 pt-4 lg:pb-10 lg:pt-8">
    <header class="mb-5">
      <p class="mb-1 text-xs font-medium text-nimoura-primary">مرحله سوم از سه</p>
      <h1 class="font-modam text-2xl font-black text-nimoura-velvet sm:text-3xl">
        انتخاب روش پرداخت
      </h1>
      <p class="mt-1 text-xs text-nimoura-text-500 sm:text-sm">
        سفارش شما ثبت میشود و پس از انتخاب درگاه، به صفحه پرداخت هدایت میگردید
      </p>
    </header>

    <CartCheckoutStepper current="payment" @navigate="goToStep" />

    <div class="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
      <div class="space-y-5">
        <!-- ══ روشها ══ -->
        <div class="surface-card p-4 sm:p-5">
          <div class="mb-4 flex items-center gap-2.5">
            <span class="flex size-9 items-center justify-center rounded-xl bg-nimoura-primary/10 text-nimoura-primary">
              <i class="pi pi-credit-card text-sm" />
            </span>
            <h2 class="purchase-section-title">درگاه پرداخت</h2>
          </div>

          <div class="space-y-3">
            <label
              v-for="method in visibleMethods"
              :key="method.id"
              class="flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-all"
              :class="[
                checkout.paymentMethod === method.id
                  ? 'border-nimoura-primary bg-nimoura-primary/5 ring-1 ring-nimoura-primary/20'
                  : 'border-nimoura-text-200 bg-white hover:border-nimoura-primary/40',
                isMethodDisabled(method.id) ? 'cursor-not-allowed opacity-55' : '',
              ]"
            >
              <input
                v-model="checkout.paymentMethod"
                type="radio"
                :value="method.id"
                :disabled="isMethodDisabled(method.id)"
                class="sr-only"
              />
              <span
                class="flex size-10 shrink-0 items-center justify-center rounded-xl"
                :class="method.id === 'zarinpal' ? 'bg-emerald-50 text-emerald-600' : 'bg-violet-50 text-violet-600'"
              >
                <i :class="method.icon" class="text-lg" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-bold text-nimoura-text-900">{{ method.title }}</span>
                  <span
                    v-if="method.id === 'torobpay' && !isTorobEligible"
                    class="rounded-full bg-nimoura-text-100 px-2 py-0.5 text-[10px] font-medium text-nimoura-text-500"
                  >
                    غیرفعال
                  </span>
                </span>
                <span class="mt-1 block text-xs leading-5 text-nimoura-text-500">{{ method.desc }}</span>
              </span>
              <span
                class="flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition"
                :class="checkout.paymentMethod === method.id ? 'border-nimoura-primary' : 'border-nimoura-text-300'"
              >
                <span v-if="checkout.paymentMethod === method.id" class="size-2 rounded-full bg-nimoura-primary" />
              </span>
            </label>
          </div>

          <p v-if="checkingEligibility" class="mt-3 flex items-center gap-2 text-[11px] text-nimoura-text-500">
            <i class="pi pi-spinner pi-spin text-xs" />
            در حال بررسی قابلیت پرداخت تربپی…
          </p>
          <p v-if="hasPromotion" class="mt-3 text-[11px] text-nimoura-text-500">
            <i class="pi pi-info-circle ml-1 text-nimoura-primary" />
            با وجود کد تخفیف، پرداخت تربپی در دسترس نیست.
          </p>
        </div>

        <!-- ══ اطلاعات سفارش ══ -->
        <div class="surface-card p-4 sm:p-5">
          <h2 class="purchase-section-title mb-4">خلاصه اطلاعات ارسال</h2>
          <div class="grid gap-4 text-sm sm:grid-cols-2">
            <div class="rounded-xl bg-nimoura-base px-4 py-3">
              <p class="text-[11px] text-nimoura-text-500">گیرنده</p>
              <p class="mt-1 font-semibold text-nimoura-text-800">
                {{ checkout.firstName }} {{ checkout.lastName }}
              </p>
            </div>
            <div class="rounded-xl bg-nimoura-base px-4 py-3" dir="ltr">
              <p class="text-right text-[11px] text-nimoura-text-500">شماره تماس</p>
              <p class="mt-1 text-left font-modam font-semibold text-nimoura-text-800">{{ checkout.phone }}</p>
            </div>
            <div class="rounded-xl bg-nimoura-base px-4 py-3 sm:col-span-2">
              <p class="text-[11px] text-nimoura-text-500">آدرس تحویل</p>
              <p class="mt-1 text-xs leading-5 text-nimoura-text-700">
                {{ selectedAddressLabel || 'آدرس ثبتشده شما' }}
              </p>
            </div>
          </div>
          <p class="mt-3 flex items-center gap-1.5 text-[11px] text-nimoura-text-400">
            <i class="pi pi-info-circle text-xs" />
            اطلاعات اشتباه است؟
            <button type="button" class="font-semibold text-nimoura-primary hover:underline" @click="router.push('/cart/checkout')">
              ویرایش اطلاعات ارسال
            </button>
          </p>
        </div>
      </div>

      <!-- ══ خلاصه پرداخت ══ -->
      <aside class="surface-card sticky top-5 hidden overflow-hidden lg:block">
        <div class="bg-gradient-to-br from-nimoura-velvet to-nimoura-primary px-5 py-5 text-white">
          <p class="text-[11px] font-medium text-white/70">مبلغ قابل پرداخت</p>
          <p class="mt-1 font-modam text-2xl font-black">
            {{ numberFormat(cart.totalPrice.value) }}
            <span class="text-xs font-medium text-white/70">تومان</span>
          </p>
        </div>
        <div class="space-y-3 p-5">
          <div class="summary-line text-nimoura-text-600">
            <span>تعداد کالا</span>
            <span class="font-modam font-bold text-nimoura-text-800">{{ numberFormat(cart.totalCount.value) }}</span>
          </div>
          <div class="summary-line text-nimoura-text-600">
            <span>هزینه ارسال</span>
            <span class="text-xs text-nimoura-text-400">پس کرایه</span>
          </div>
          <div v-if="checkout.referralCode" class="summary-line text-nimoura-success">
            <span>کد تخفیف {{ checkout.referralCode }}</span>
            <span class="text-xs">اعمال شد</span>
          </div>
          <div class="border-t border-dashed border-nimoura-text-200 pt-3 text-[11px] leading-5 text-nimoura-text-500">
            با فشردن دکمه پرداخت، سفارش شما ثبت و به درگاه انتخابشده هدایت میشود. سبد خرید پس از تایید پرداخت پاک میگردد.
          </div>
          <button
            type="button"
            class="btn-primary w-full"
            :disabled="submitting || !checkout.paymentMethod || isMethodDisabled(checkout.paymentMethod)"
            @click="submitOrder"
          >
            <i v-if="submitting" class="pi pi-spinner pi-spin text-xs" />
            {{ submitting ? 'در حال ثبت سفارش…' : 'پرداخت و ثبت نهایی سفارش' }}
            <i v-if="!submitting" class="pi pi-arrow-left text-xs" />
          </button>
          <div class="flex items-center justify-center gap-1.5 text-[11px] text-nimoura-text-400">
            <i class="pi pi-lock text-[10px]" />
            پرداخت ایمن و رمزگذاریشده
          </div>
        </div>
      </aside>
    </div>

    <!-- ══ CTA موبایل ══ -->
    <div
      class="fixed inset-x-0 bottom-0 z-60 border-t border-nimoura-text-100 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(39,33,33,0.08)] backdrop-blur-lg lg:hidden"
      :style="{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }"
    >
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1">
          <p class="text-[10px] text-nimoura-text-500">مبلغ قابل پرداخت</p>
          <p class="font-modam text-sm font-black text-nimoura-velvet">
            {{ numberFormat(cart.totalPrice.value) }} تومان
          </p>
        </div>
        <button
          type="button"
          class="btn-primary !px-4 !py-2.5 !text-xs"
          :disabled="submitting || !checkout.paymentMethod || isMethodDisabled(checkout.paymentMethod)"
          @click="submitOrder"
        >
          <i v-if="submitting" class="pi pi-spinner pi-spin text-xs" />
          {{ submitting ? 'در حال ثبت…' : 'پرداخت نهایی' }}
          <i v-if="!submitting" class="pi pi-arrow-left text-xs" />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const toast = useAppToast();
const router = useRouter();
const cart = useCartSummary();
const checkout = useCheckout();
const { addresses } = useAddresses();

const submitting = ref(false);
const checkingEligibility = ref(false);
const isTorobEligible = ref(false);

const methods = [
  {
    id: 'zarinpal',
    title: 'زرینپال',
    desc: 'پرداخت آنلاین با تمامی کارتهای بانکی عضو شتاب',
    icon: 'pi pi-credit-card',
  },
  {
    id: 'torobpay',
    title: 'تربپی',
    desc: 'پرداخت آنلاین از طریق درگاه تربپی',
    icon: 'pi pi-send',
  },
] as const;

const hasPromotion = computed(() => !!checkout.value.promotionId);

const visibleMethods = computed(() =>
  methods.filter((m) => !(hasPromotion.value && m.id === 'torobpay')),
);

const selectedAddressLabel = computed(() => {
  const found = (addresses.value || []).find((a: any) => a.id === checkout.value.addressId);
  if (!found) return '';
  return `${found.title} — ${found.state} / ${found.city}، ${found.address}`;
});

function isMethodDisabled(id: string) {
  if (id === 'torobpay') return !isTorobEligible.value;
  return false;
}

async function checkTorobEligibility() {
  checkingEligibility.value = true;
  try {
    const res: any = await $fetch('/api/torob/check', {
      method: 'POST',
      body: { amount: cart.totalPrice.value },
    });
    isTorobEligible.value = !!(
      res?.eligible ??
      res?.isEligible ??
      res?.success ??
      res?.result ??
      res?.data?.eligible ??
      res?.data?.isEligible
    );
  } catch {
    isTorobEligible.value = false;
  } finally {
    checkingEligibility.value = false;
  }
}

function goToStep(step: string) {
  if (step === 'cart') router.push('/cart');
  else if (step === 'shipping') router.push('/cart/checkout');
}

function buildOrderPayload() {
  return {
    items: cart.items.value.map((i: any) => ({
      productId: i.productId,
      quantity: i.quantity,
      ...(i.variant ? { variant: i.variant } : {}),
    })),
    shippingInfo: {
      first_name: checkout.value.firstName,
      last_name: checkout.value.lastName,
      phone: checkout.value.phone,
      note: checkout.value.note || undefined,
      addressId: checkout.value.addressId || undefined,
      address: checkout.value.address,
    },
    paymentInfo: {
      method: checkout.value.paymentMethod,
      isPaid: false,
    },
    ...(checkout.value.promotionId ? { promotionId: checkout.value.promotionId } : {}),
    ...(checkout.value.referralCode ? { referralCode: checkout.value.referralCode } : {}),
  };
}

async function payWithTorob(orderId: number) {
  const response: any = await $fetch('/api/torob/request', {
    method: 'POST',
    body: {
      totalPrice: cart.totalPrice.value,
      orderId,
      cartItems: cart.items.value.map((i: any) => ({
        id: i.productId,
        title: i.title,
        price: i.price,
        priceDiscount: i.priceDiscount,
        quantity: i.quantity,
        sku: i.sku,
        thumbnail: i.thumbnail,
      })),
    },
  });

  const tokenCookie = useCookie('paymentToken', { maxAge: 60 * 15 });
  const orderCookie = useCookie('lastOrderId', { maxAge: 60 * 60 });
  if (response?.token) {
    tokenCookie.value = response.token;
    useSessionStorage('paymentToken', '').value = response.token;
  }
  orderCookie.value = String(orderId);
  useSessionStorage('lastOrderId', '').value = String(orderId);

  if (response?.url) await navigateTo(response.url, { external: true });
}

async function payWithGateway(orderId: number) {
  const data: any = await $fetch('/api/payment', {
    method: 'POST',
    body: { orderId, amount: cart.totalPrice.value },
  });

  const url = data?.data?.redirectUrl?.url ?? data?.redirectUrl?.url;
  if (!url) throw new Error('آدرس درگاه پرداخت یافت نشد');
  await navigateTo(url, { external: true });
}

async function submitOrder() {
  if (!checkout.value.paymentMethod) return;
  if (isMethodDisabled(checkout.value.paymentMethod)) return;
  if (!checkout.value.addressId && !checkout.value.address) {
    toast.add({ severity: 'warn', summary: 'آدرس', detail: 'لطفاً ابتدا آدرس تحویل را مشخص کنید.', life: 3200 });
    router.push('/cart/checkout');
    return;
  }

  submitting.value = true;
  try {
    const orderRes: any = await $fetch('/api/orders', {
      method: 'POST',
      body: buildOrderPayload(),
    });

    const orderId = orderRes?.data?.orderId;
    if (!orderId) throw new Error(orderRes?.message || 'سفارش ثبت نشد');

    if (checkout.value.paymentMethod === 'torobpay') await payWithTorob(orderId);
    else await payWithGateway(orderId);
  } catch (e: any) {
    const message =
      e?.data?.message ??
      e?.data?.data?.message ??
      e?.message ??
      'مشکلی پیش آمد، دوباره تلاش کنید.';
    toast.add({ severity: 'error', summary: 'خطا در پرداخت', detail: message, life: 4500 });
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  if (!checkout.value.addressId && !checkout.value.address) {
    router.replace('/cart/checkout');
    return;
  }

  await cart.refresh();
  if (!checkout.value.paymentMethod) checkout.value.paymentMethod = 'zarinpal';
  await checkTorobEligibility();
});
</script>
