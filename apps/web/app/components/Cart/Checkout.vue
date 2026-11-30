<template>
  <section class="mx-auto w-full pb-32 pt-4 lg:pb-10 lg:pt-8">
    <header class="mb-5">
      <p class="mb-1 text-xs font-medium text-nimoura-primary">مرحله دوم از سه</p>
      <h1 class="font-modam text-2xl font-black text-nimoura-velvet sm:text-3xl">
        اطلاعات ارسال سفارش
      </h1>
      <p class="mt-1 text-xs text-nimoura-text-500 sm:text-sm">
        آدرس تحویل و مشخصات گیرنده را مشخص کنید
      </p>
    </header>

    <CartCheckoutStepper current="shipping" @navigate="goToStep" />

    <div class="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
      <div class="space-y-5">
        <!-- ══ آدرسها ══ -->
        <div class="surface-card p-4 sm:p-5">
          <div class="mb-4 flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <span class="flex size-9 items-center justify-center rounded-xl bg-nimoura-primary/10 text-nimoura-primary">
                <i class="pi pi-map-marker text-sm" />
              </span>
              <h2 class="purchase-section-title">آدرس تحویل</h2>
            </div>
            <button type="button" class="btn-outline !px-3 !py-2 !text-xs" @click="showAddDialog = true">
              <i class="pi pi-plus text-[10px]" />
              آدرس جدید
            </button>
          </div>

          <div v-if="loading" class="grid gap-3 sm:grid-cols-2">
            <div v-for="n in 2" :key="`sk-addr-${n}`" class="rounded-xl border border-nimoura-text-100 p-4">
              <Skeleton width="45%" height="0.9rem" border-radius="0.4rem" />
              <div class="mt-3 space-y-2">
                <Skeleton width="80%" height="0.75rem" border-radius="0.3rem" />
                <Skeleton width="60%" height="0.75rem" border-radius="0.3rem" />
              </div>
            </div>
          </div>

          <div v-else-if="!addresses.length" class="rounded-xl border border-dashed border-nimoura-text-200 px-5 py-8 text-center">
            <i class="pi pi-map-marker text-2xl text-nimoura-text-300" />
            <p class="mt-2 text-sm font-semibold text-nimoura-text-700">هنوز آدرسی ثبت نکردهاید</p>
            <p class="mt-1 text-xs text-nimoura-text-500">برای ادامه، یک آدرس جدید اضافه کنید.</p>
            <button type="button" class="btn-outline mt-4 !text-xs" @click="showAddDialog = true">
              + آدرس جدید
            </button>
          </div>

          <div v-else class="grid gap-3 sm:grid-cols-2">
            <label
              v-for="address in addresses"
              :key="address.id"
              class="relative flex cursor-pointer gap-3 rounded-xl border p-3.5 transition-all"
              :class="
                checkout.addressId === address.id
                  ? 'border-nimoura-primary bg-nimoura-primary/5 ring-1 ring-nimoura-primary/20'
                  : 'border-nimoura-text-200 bg-white hover:border-nimoura-primary/40'
              "
            >
              <input v-model="checkout.addressId" type="radio" :value="address.id" class="sr-only" />
              <span
                class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition"
                :class="checkout.addressId === address.id ? 'border-nimoura-primary' : 'border-nimoura-text-300'"
              >
                <span v-if="checkout.addressId === address.id" class="size-2 rounded-full bg-nimoura-primary" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-2">
                  <span class="text-sm font-bold text-nimoura-text-900">{{ address.title }}</span>
                  <span class="text-[10px] text-nimoura-text-400">{{ address.state }} / {{ address.city }}</span>
                </span>
                <span class="mt-1.5 block line-clamp-2 text-xs leading-5 text-nimoura-text-600">
                  {{ address.address }}
                </span>
                <span class="mt-1 block font-modam text-[11px] text-nimoura-text-400" dir="ltr">
                  {{ address.postal_code }}
                </span>
              </span>
            </label>
          </div>
        </div>

        <!-- ══ گیرنده ══ -->
        <div class="surface-card p-4 sm:p-5">
          <div class="mb-4 flex items-center gap-2.5">
            <span class="flex size-9 items-center justify-center rounded-xl bg-nimoura-primary/10 text-nimoura-primary">
              <i class="pi pi-user text-sm" />
            </span>
            <h2 class="purchase-section-title">اطلاعات گیرنده</h2>
          </div>

          <label class="mb-4 flex w-fit cursor-pointer items-center gap-2 text-xs text-nimoura-text-600">
            <input v-model="isSelfRecipient" type="checkbox" class="size-4 accent-nimoura-primary" />
            گیرنده خودم هستم
          </label>

          <div class="grid gap-4 sm:grid-cols-2">
            <label class="block">
              <span class="field-label">نام</span>
              <input v-model.trim="checkout.firstName" class="field-input" placeholder="نام گیرنده" />
            </label>
            <label class="block">
              <span class="field-label">نام خانوادگی</span>
              <input v-model.trim="checkout.lastName" class="field-input" placeholder="نام خانوادگی" />
            </label>
            <label class="block sm:col-span-2">
              <span class="field-label">شماره تماس</span>
              <input
                v-model.trim="checkout.phone"
                type="tel"
                inputmode="numeric"
                dir="ltr"
                class="field-input text-left"
                placeholder="09xxxxxxxxx"
                maxlength="14"
              />
              <span v-if="phoneError" class="mt-1 block text-[11px] text-nimoura-error">{{ phoneError }}</span>
            </label>
            <label class="block sm:col-span-2">
              <span class="field-label">توضیحات سفارش (اختیاری)</span>
              <textarea v-model="checkout.note" rows="3" class="field-input resize-none" placeholder="مثلاً ساعت تحویل یا نکات ویژه..." />
            </label>
          </div>
        </div>

        <!-- ══ کد تخفیف / معرف ══ -->
        <div class="surface-card p-4 sm:p-5">
          <div class="mb-3 flex items-center gap-2.5">
            <span class="flex size-9 items-center justify-center rounded-xl bg-nimoura-accent/30 text-nimoura-velvet">
              <i class="pi pi-ticket text-sm" />
            </span>
            <h2 class="purchase-section-title">کد تخفیف یا معرف</h2>
          </div>

          <div v-if="checkout.referralCode" class="mb-3 flex items-center justify-between rounded-xl border border-nimoura-success/25 bg-nimoura-success/5 px-3.5 py-2.5">
            <span class="flex items-center gap-2 text-xs font-semibold text-nimoura-success">
              <i class="pi pi-check-circle text-sm" />
              کد {{ checkout.referralCode }} اعمال شد
              <span v-if="referralDiscount" class="font-modam">(- {{ numberFormat(referralDiscount) }} تومان)</span>
            </span>
            <button type="button" class="text-xs text-nimoura-text-400 hover:text-nimoura-error" @click="removeReferralCode">
              <i class="pi pi-times" />
            </button>
          </div>

          <div v-else class="flex flex-col gap-2 sm:flex-row">
            <input
              v-model.trim="inputReferralCode"
              dir="ltr"
              class="field-input flex-1 text-left uppercase"
              placeholder="کد تخفیف یا کد معرف"
              @keyup.enter="applyReferral"
            />
            <button type="button" class="btn-outline !py-3" :disabled="validatingReferral" @click="applyReferral">
              <i v-if="validatingReferral" class="pi pi-spinner pi-spin text-xs" />
              {{ validatingReferral ? 'در حال بررسی' : 'اعمال کد' }}
            </button>
          </div>

          <p v-if="balanceAmount > 0" class="mt-3 rounded-xl bg-nimoura-base px-3.5 py-2.5 text-xs text-nimoura-text-600">
            <i class="pi pi-gift ml-1 text-nimoura-primary" />
            اعتبار باشگاه مشتریان شما:
            <span class="font-modam font-bold text-nimoura-primary">{{ numberFormat(balanceAmount) }} تومان</span>
            — هنگام تسویه بهصورت خودکار کسر میشود.
          </p>
        </div>
      </div>

      <!-- ══ خلاصه ══ -->
      <aside class="surface-card sticky top-5 hidden overflow-hidden lg:block">
        <div class="bg-gradient-to-br from-nimoura-velvet to-nimoura-primary px-5 py-5 text-white">
          <p class="text-[11px] font-medium text-white/70">خلاصه سفارش</p>
          <h2 class="mt-1 font-modam text-lg font-bold">{{ cart.totalCount.value }} کالا</h2>
        </div>
        <div class="p-5">
          <div class="scrollbar-hide max-h-56 space-y-3 overflow-y-auto pl-1">
            <div v-for="item in cart.items.value" :key="item.key" class="flex items-center gap-3">
              <img
                v-if="item.thumbnail"
                :src="formatImageUrl(item.thumbnail)"
                :alt="filenameFromUrl(item.thumbnail) || item.title"
                class="size-11 shrink-0 rounded-lg object-cover"
              />
              <div class="min-w-0 flex-1">
                <p class="line-clamp-1 text-xs font-semibold text-nimoura-text-800">{{ item.title }}</p>
                <p v-if="item.variantLabel" class="mt-0.5 line-clamp-1 text-[11px] text-nimoura-text-400">
                  <span
                    v-if="item.variantColorHex"
                    class="me-1 inline-block size-2 rounded-full align-middle ring-1 ring-black/10"
                    :style="{ backgroundColor: item.variantColorHex }"
                  />
                  {{ item.variantLabel }}
                </p>
                <p class="mt-0.5 text-[11px] text-nimoura-text-400">{{ numberFormat(item.quantity) }} عدد</p>
              </div>
              <p class="font-modam text-xs font-bold text-nimoura-velvet">
                {{ numberFormat((item.priceDiscount > 0 ? item.priceDiscount : item.price) * item.quantity) }}
              </p>
            </div>
          </div>

          <div class="mt-4 space-y-2 border-t border-dashed border-nimoura-text-200 pt-4">
            <div class="summary-line text-nimoura-text-600">
              <span>جمع کالاها</span>
              <span class="font-modam font-bold text-nimoura-text-800">{{ numberFormat(cart.totalPrice.value) }}</span>
            </div>
            <div v-if="referralDiscount" class="summary-line text-nimoura-success">
              <span>تخفیف کد</span>
              <span class="font-modam font-bold">- {{ numberFormat(referralDiscount) }}</span>
            </div>
            <div v-if="loyaltyDeduction > 0" class="summary-line text-nimoura-success">
              <span>اعتبار باشگاه</span>
              <span class="font-modam font-bold">- {{ numberFormat(loyaltyDeduction) }}</span>
            </div>
          </div>

          <div class="mt-4 flex items-end justify-between border-t border-nimoura-text-100 pt-4">
            <span class="text-sm font-semibold text-nimoura-text-700">مبلغ نهایی تقریبی</span>
            <span class="font-modam text-lg font-black text-nimoura-velvet">
              {{ numberFormat(Math.max(0, cart.totalPrice.value - referralDiscount - loyaltyDeduction)) }}
              <span class="text-[10px] font-medium text-nimoura-text-500">تومان</span>
            </span>
          </div>

          <button type="button" class="btn-primary mt-5 w-full" @click="goToPayment">
            ادامه به پرداخت
            <i class="pi pi-arrow-left text-xs" />
          </button>
          <p class="mt-3 text-center text-[11px] leading-4 text-nimoura-text-400">
            با ادامه، اطلاعات ارسال شما ذخیره و در مرحله بعد سفارش ثبت میشود.
          </p>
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
          <p class="text-[10px] text-nimoura-text-500">مبلغ نهایی تقریبی</p>
          <p class="font-modam text-sm font-black text-nimoura-velvet">
            {{ numberFormat(Math.max(0, cart.totalPrice.value - referralDiscount - loyaltyDeduction)) }} تومان
          </p>
        </div>
        <button type="button" class="btn-primary !px-5 !py-2.5" @click="goToPayment">
          ادامه به پرداخت
          <i class="pi pi-arrow-left text-xs" />
        </button>
      </div>
    </div>

    <ProfileAddressFormDialog
      v-model:visible="showAddDialog"
      @saved="onAddressSaved"
    />
  </section>
</template>

<script setup lang="ts">
const toast = useAppToast();
const router = useRouter();
const cart = useCartSummary();
const checkout = useCheckout();

const { addresses, loading, fetchAddresses } = useAddresses();
const auth = useAuth();
const { balanceAmount, refresh: refreshLoyalty } = useLoyalty();
const { validateCode, info: referralInfo, fetchReferralInfo } = useReferral();
const referralCookie = useCookie<string | null>('nimoura_ref');

const showAddDialog = ref(false);
const isSelfRecipient = ref(false);
const inputReferralCode = ref('');
const referralDiscount = ref(0);
const validatingReferral = ref(false);

const phoneError = computed(() => {
  const value = checkout.value.phone.trim();
  if (!value) return '';
  return /^(?:\+98|0)?9\d{9}$/.test(value) ? '' : 'شماره تماس معتبر نیست (مثال: 09123456789)';
});

const loyaltyDeduction = computed(() =>
  Math.min(Number(balanceAmount.value) || 0, Math.max(0, cart.totalPrice.value - referralDiscount.value)),
);

function warnToast(summary: string, detail: string) {
  toast.add({ severity: 'warn', summary, detail, life: 3200 });
}

/** پاک کردن کد معرف ذخیرهشده (کوکی ۳۰روزه، localStorage و استیت چکاوت) */
function clearStoredReferral() {
  referralCookie.value = null;
  checkout.value.referralCode = '';
  inputReferralCode.value = '';
  referralDiscount.value = 0;
  if (import.meta.client) {
    try {
      localStorage.removeItem('nimoura_ref');
    } catch {
      // حالت خصوصی مرورگر
    }
  }
}

watch(isSelfRecipient, (checked) => {
  if (!checked) return;
  if (auth.value?.first_name) checkout.value.firstName = auth.value.first_name;
  if (auth.value?.last_name) checkout.value.lastName = auth.value.last_name;
  if (auth.value?.mobile) checkout.value.phone = auth.value.mobile;
});

async function applyReferral() {
  const code = (inputReferralCode.value || checkout.value.referralCode || '').trim();
  if (!code) return;
  validatingReferral.value = true;

  try {
    const promoRes: any = await $fetch('/api/promotions/apply', {
      method: 'POST',
      body: { promoCode: code, cartTotal: cart.totalPrice.value },
    });
    const pData = promoRes?.data || promoRes;
    if (pData?.discountAmount) {
      checkout.value.promotionId = pData.promotionId;
      checkout.value.referralCode = code.toUpperCase();
      referralDiscount.value = pData.discountAmount;
      toast.add({
        severity: 'success',
        summary: 'کد تخفیف اعمال شد',
        detail: `${numberFormat(pData.discountAmount)} تومان تخفیف روی سفارش شما محاسبه شد`,
        life: 3000,
      });
      return;
    }
  } catch {
    // کد تخفیف نبود؛ کد معرف را بررسی میکنیم
  }

  const result = await validateCode(code, cart.totalPrice.value);
  validatingReferral.value = false;

  if ('reason' in result && result.reason === 'SELF_CODE') {
    clearStoredReferral();
    return;
  }

  if (result.valid) {
    const discount = Number(result.data?.discount) || 50000;
    checkout.value.referralCode = code.toUpperCase();
    referralDiscount.value = discount;
    toast.add({
      severity: 'success',
      summary: 'کد معرف اعمال شد',
      detail: `${numberFormat(discount)} تومان تخفیف روی سفارش شما محاسبه شد`,
      life: 3000,
    });
  } else {
    toast.add({
      severity: 'error',
      summary: 'کد نامعتبر است',
      detail: result.message,
      life: 4000,
    });
  }
}

function removeReferralCode() {
  clearStoredReferral();
  checkout.value.promotionId = null;
}

function goToStep(step: string) {
  if (step === 'cart') router.push('/cart');
}

function goToPayment() {
  if (!checkout.value.addressId) {
    warnToast('انتخاب آدرس', 'لطفاً یک آدرس انتخاب کنید.');
    return;
  }
  if (!checkout.value.firstName || !checkout.value.lastName || !checkout.value.phone) {
    warnToast('اطلاعات ناقص', 'نام، نامخانوادگی و شماره تماس الزامی است.');
    return;
  }
  if (phoneError.value) {
    warnToast('شماره تماس', phoneError.value);
    return;
  }
  router.push('/cart/payment');
}

async function onAddressSaved(payload: any) {
  showAddDialog.value = false;
  await fetchAddresses(true);
  const saved = payload?.address || payload;
  if (saved?.id) checkout.value.addressId = saved.id;
}

onMounted(async () => {
  await Promise.all([fetchAddresses(), cart.refresh(), refreshLoyalty()]);

  const storedCode = String(referralCookie.value || checkout.value.referralCode || '').trim();
  if (!storedCode) return;

  // کد ذخیرهشده متعلق به خود کاربر است؟ به آرامی پاک شود تا خطای ورود پیش نیاید
  try {
    await fetchReferralInfo();
  } catch {
    // اطلاعات معرف همیشه حیاتی نیست؛ اعتبارسنجی معمولی ادامه می‌یابد
  }
  const ownCode = String(referralInfo.value?.referralCode || '').trim().toUpperCase();
  if (ownCode && storedCode.toUpperCase() === ownCode) {
    clearStoredReferral();
    return;
  }

  inputReferralCode.value = storedCode;
  await applyReferral();
});
</script>
