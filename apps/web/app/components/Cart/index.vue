<template>
  <section class="mx-auto w-full pb-32 pt-4 lg:pb-10 lg:pt-8">
    <!-- ══ هدر ══ -->
    <header class="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="mb-1 text-xs font-medium text-nimoura-primary">مرحله اول از سه</p>
        <h1 class="font-modam text-2xl font-black text-nimoura-velvet sm:text-3xl">
          سبد خرید شما
        </h1>
        <p class="mt-1 text-xs text-nimoura-text-500 sm:text-sm">
          {{ totalCount }} کالا در سبد شماست — قبل از پرداخت میتوانید مقادیر را تغییر دهید
        </p>
      </div>
      <NuxtLink to="/products" class="btn-outline !py-2 !text-xs">
        <i class="pi pi-arrow-right text-[11px]" />
        ادامه خرید
      </NuxtLink>
    </header>

    <CartCheckoutStepper current="cart" />

    <!-- ══ سینک سبد مهمان ══ -->
    <div
      v-if="syncingGuestCart"
      class="mb-4 flex items-center gap-2.5 rounded-xl border border-nimoura-primary/20 bg-nimoura-primary/5 px-4 py-3 text-xs text-nimoura-primary"
    >
      <i class="pi pi-sync pi-spin text-sm" />
      در حال انتقال کالاهای انتخابشده به حساب کاربری…
    </div>

    <!-- ══ لودینگ ══ -->
    <div v-if="loading" class="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div class="space-y-3">
        <div
          v-for="n in 3"
          :key="`sk-${n}`"
          class="surface-card flex items-center gap-4 p-4"
        >
          <Skeleton width="5rem" height="5rem" border-radius="0.9rem" />
          <div class="flex-1 space-y-2">
            <Skeleton width="60%" height="0.9rem" border-radius="0.4rem" />
            <Skeleton width="35%" height="0.7rem" border-radius="0.4rem" />
            <Skeleton width="25%" height="0.8rem" border-radius="0.4rem" />
          </div>
        </div>
      </div>
      <div class="surface-card hidden h-72 p-5 lg:block">
        <Skeleton width="100%" height="100%" border-radius="1rem" />
      </div>
    </div>

    <!-- ══ سبد خالی ══ -->
    <div v-else-if="!items.length" class="surface-card px-6 py-16 text-center">
      <div
        class="mx-auto mb-5 flex size-20 items-center justify-center rounded-3xl bg-nimoura-primary/10 text-nimoura-primary"
      >
        <i class="pi pi-shopping-bag text-3xl" />
      </div>
      <h2 class="font-modam text-xl font-bold text-nimoura-velvet">
        سبد خرید شما خالی است
      </h2>
      <p class="mx-auto mt-2 max-w-md text-sm leading-6 text-nimoura-text-500">
        هنوز کالایی انتخاب نکردهاید. میتوانید از میان محصولات تخصصی نیمورا، گزینههای مورد علاقهتان را بیابید.
      </p>
      <NuxtLink to="/products" class="btn-primary mt-6">
        مشاهده محصولات
        <i class="pi pi-arrow-left text-xs" />
      </NuxtLink>
    </div>

    <!-- ══ محتوای سبد ══ -->
    <div v-else class="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
      <!-- لیست کالاها -->
      <TransitionGroup name="cart-list" tag="div" class="space-y-3">
        <article
          v-for="item in items"
          :key="item.key"
          class="surface-card group flex flex-col gap-4 p-3.5 transition-shadow hover:shadow-[0_10px_30px_rgba(39,33,33,0.07)] sm:flex-row sm:items-center sm:p-4"
        >
          <NuxtLink
            :to="`/product/${encodeURIComponent(item.slug || createSlug(item.title || ''))}`"
            class="relative size-20 shrink-0 overflow-hidden rounded-xl bg-nimoura-base sm:size-24"
          >
            <img
              v-if="item.thumbnail"
              :src="formatImageUrl(item.thumbnail)"
              :alt="filenameFromUrl(item.thumbnail) || item.title"
              class="size-full object-cover transition duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div v-else class="flex size-full items-center justify-center text-nimoura-text-300">
              <i class="pi pi-image text-2xl" />
            </div>
          </NuxtLink>

          <div class="min-w-0 flex-1">
            <NuxtLink
              :to="`/product/${encodeURIComponent(item.slug || createSlug(item.title || ''))}`"
              class="line-clamp-2 text-sm font-bold text-nimoura-text-900 transition hover:text-nimoura-primary"
            >
              {{ item.title }}
            </NuxtLink>

            <span
              v-if="item.variantLabel"
              class="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-nimoura-base px-2.5 py-1 text-[11px] font-medium text-nimoura-text-600"
            >
              <span
                v-if="item.variantColorHex"
                class="size-2 rounded-full ring-1 ring-black/10"
                :style="{ backgroundColor: item.variantColorHex }"
              />
              {{ item.variantLabel }}
            </span>

            <div class="mt-2 flex items-center gap-2 sm:hidden">
              <span class="text-sm font-extrabold text-nimoura-velvet">
                {{ numberFormat(effectivePrice(item)) }} تومان
              </span>
              <span
                v-if="item.priceDiscount > 0"
                class="text-[11px] text-nimoura-text-400 line-through"
              >
                {{ numberFormat(item.price * item.quantity) }}
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
            <div class="hidden text-left sm:block">
              <span
                v-if="item.priceDiscount > 0"
                class="mb-0.5 block text-[11px] text-nimoura-text-400 line-through"
              >
                {{ numberFormat(item.price * item.quantity) }}
              </span>
              <span class="text-base font-extrabold text-nimoura-velvet">
                {{ numberFormat(effectivePrice(item)) }}
                <span class="text-[11px] font-medium text-nimoura-text-500">تومان</span>
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                class="flex size-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50"
                aria-label="حذف از سبد خرید"
                @click="handleRemove(item)"
              >
                <i class="pi pi-trash text-sm" />
              </button>

              <div
                class="flex h-10 items-center gap-1 rounded-xl border border-nimoura-text-200 bg-nimoura-base/60 px-1"
              >
                <button
                  type="button"
                  class="flex size-8 items-center justify-center rounded-lg text-nimoura-primary transition hover:bg-white"
                  aria-label="کاهش تعداد"
                  @click="handleQty(item, 'dec')"
                >
                  <i class="pi pi-minus text-[11px]" />
                </button>
                <span class="min-w-6 text-center font-modam text-sm font-bold text-nimoura-text-800">
                  {{ numberFormat(item.quantity) }}
                </span>
                <button
                  type="button"
                  class="flex size-8 items-center justify-center rounded-lg text-nimoura-primary transition hover:bg-white"
                  aria-label="افزایش تعداد"
                  @click="handleQty(item, 'inc')"
                >
                  <i class="pi pi-plus text-[11px]" />
                </button>
              </div>
            </div>
          </div>
        </article>
      </TransitionGroup>

      <!-- خلاصه -->
      <aside class="surface-card sticky top-5 hidden overflow-hidden lg:block">
        <div class="bg-gradient-to-br from-nimoura-velvet to-nimoura-primary px-5 py-5 text-white">
          <p class="text-[11px] font-medium text-white/70">خلاصه سفارش</p>
          <h2 class="mt-1 font-modam text-lg font-bold">آماده خرید هستید؟</h2>
        </div>
        <div class="space-y-3 p-5">
          <div class="summary-line text-nimoura-text-600">
            <span>تعداد کالا</span>
            <span class="font-modam font-bold text-nimoura-text-800">{{ numberFormat(totalCount) }}</span>
          </div>
          <div class="summary-line text-nimoura-text-600">
            <span>جمع قیمتها</span>
            <span class="font-modam font-bold text-nimoura-text-800">{{ numberFormat(totalPrice + totalDiscount) }}</span>
          </div>
          <div v-if="totalDiscount > 0" class="summary-line text-nimoura-success">
            <span>تخفیف کالاها</span>
            <span class="font-modam font-bold">- {{ numberFormat(totalDiscount) }}</span>
          </div>
          <div class="border-t border-dashed border-nimoura-text-200 pt-3">
            <div class="flex items-end justify-between gap-3">
              <span class="text-sm font-semibold text-nimoura-text-700">قابل پرداخت</span>
              <span class="font-modam text-xl font-black text-nimoura-velvet">
                {{ numberFormat(totalPrice) }}
                <span class="text-[11px] font-medium text-nimoura-text-500">تومان</span>
              </span>
            </div>
            <p class="mt-1 text-[11px] text-nimoura-text-400">هزینه ارسال پس از ثبت سفارش مشخص میشود</p>
          </div>

          <button
            type="button"
            class="btn-primary mt-1 w-full"
            :loading="validating"
            :disabled="validating"
            @click="goToCheckout"
          >
            <i v-if="validating" class="pi pi-spinner pi-spin text-xs" />
            <span>{{ validating ? 'در حال بررسی قیمت' : 'ادامه فرآیند خرید' }}</span>
            <i v-if="!validating" class="pi pi-arrow-left text-xs" />
          </button>

          <div class="grid grid-cols-3 gap-2 border-t border-nimoura-text-100 pt-4 text-center">
            <div v-for="trust in trusts" :key="trust.label" class="space-y-1">
              <i :class="trust.icon" class="text-base text-nimoura-primary" />
              <p class="text-[10px] leading-4 text-nimoura-text-500">{{ trust.label }}</p>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- ══ نوار خرید موبایل ══ -->
    <div
      v-if="!loading && items.length"
      class="fixed inset-x-0 bottom-0 z-60 border-t border-nimoura-text-100 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(39,33,33,0.08)] backdrop-blur-lg lg:hidden"
      :style="{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }"
    >
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="text-[10px] text-nimoura-text-500">قابل پرداخت</p>
          <p class="font-modam text-base font-black text-nimoura-velvet">
            {{ numberFormat(totalPrice) }}
            <span class="text-[10px] font-medium text-nimoura-text-500">تومان</span>
          </p>
        </div>
        <button type="button" class="btn-primary !px-5 !py-2.5" :disabled="validating" @click="goToCheckout">
          <i v-if="validating" class="pi pi-spinner pi-spin text-xs" />
          {{ validating ? 'در حال بررسی' : 'ادامه خرید' }}
          <i v-if="!validating" class="pi pi-arrow-left text-xs" />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const router = useRouter();
const cartActions = useCartActions();
const cartStore = useCartStore();
const {
  isLoggedIn,
  loading,
  items,
  totalCount,
  totalPrice,
  totalDiscount,
  refresh,
} = useCartSummary();

const validating = ref(false);
const syncingGuestCart = ref(false);

const trusts = [
  { icon: 'pi pi-verified', label: 'ضمانت اصالت کالا' },
  { icon: 'pi pi-truck', label: 'ارسال سریع' },
  { icon: 'pi pi-refresh', label: 'بازگشت ۷ روزه' },
];

function effectivePrice(item: any) {
  const price = item.priceDiscount > 0 ? item.priceDiscount : item.price;
  return price * item.quantity;
}

async function handleRemove(item: any) {
  await cartActions.removeItem(item.productId, item.variant);
}

async function handleQty(item: any, dir: 'inc' | 'dec') {
  if (dir === 'dec' && item.quantity <= 1) {
    await handleRemove(item);
    return;
  }
  const nextQty = dir === 'inc' ? item.quantity + 1 : item.quantity - 1;
  await cartActions.updateQuantity(item.productId, nextQty, item.variant);
}

function hasGuestShapedItems() {
  return cartStore.items.some((i: any) => !i.product);
}

async function syncGuestCartIfNeeded() {
  if (!isLoggedIn.value) return;
  if (!hasGuestShapedItems() || cartStore.items.length === 0) return;

  syncingGuestCart.value = true;
  try {
    const ok = await cartActions.syncCart();
    if (ok) await refresh();
  } finally {
    syncingGuestCart.value = false;
  }
}

async function goToCheckout() {
  if (!isLoggedIn.value) {
    router.push({ path: '/auth', query: { redirect: '/cart' } });
    return;
  }

  validating.value = true;
  try {
    const res = await cartActions.validatePrices();
    if (res.changed) {
      await refresh();
      return;
    }
    router.push('/cart/checkout');
  } finally {
    validating.value = false;
  }
}

onMounted(async () => {
  await syncGuestCartIfNeeded();
  await refresh();
});
</script>

<style scoped>
.cart-list-move,
.cart-list-enter-active,
.cart-list-leave-active {
  transition: all 0.25s ease;
}
.cart-list-enter-from,
.cart-list-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
.cart-list-leave-active {
  position: absolute;
  width: calc(100% - 0px);
}
</style>
