<template>
  <div>
    <!-- <Icons /> -->
    <LayoutsHeader />
    <main>
      <slot />
    </main>
    <!-- فوتر و نوار پایین موبایل در فرآیند خرید نمایش داده نمیشوند -->
    <template v-if="!isPurchaseFlow">
      <LayoutsFooter />

      <ClientOnly>
        <!-- bottom Navbar-->
        <LayoutsMobileBottomBar
          :categories="categories"
          :cart-count="cart.totalCount"
        />
      </ClientOnly>
    </template>
  </div>
</template>

<script setup>
const route = useRoute();

// صفحات سبد خرید، ارسال، پرداخت و نتیجه پرداخت باید بدون فوتر و نوار پایین موبایل باشند
const isPurchaseFlow = computed(() => {
  const path = route.path;
  return (
    path === '/cart' ||
    path.startsWith('/cart/') ||
    path === '/payment' ||
    path.startsWith('/payment/')
  );
});

const { categories, pending } = useCategories();

const cart = useCartStore();
const auth = useAuth();
const { registerVisit } = useLoyalty();

// Register at most once per browser day; the API remains idempotent as a safeguard.
onMounted(() => {
  if (!auth.value) return;
  const tehranDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const key = `nimoura-loyalty-visit:${tehranDate}`;
  if (localStorage.getItem(key)) return;
  registerVisit().then((res) => {
    if (res) localStorage.setItem(key, '1');
  });
});
</script>
