## Context
سه خواستهٔ جداگانه: (۱) استپر چکاوت در موبایل زیبا و کاملاً رسپانسیو شود، (۲) خطای «نمی‌توانید از کد معرف خودتان استفاده کنید» هنگام ورود به چکاوت رفع شود، (۳) واریانت انتخابشده محصول در لیست سبد و خلاصه چکاوت نمایش داده شود (مینی کارت هدر وجود ندارد؛ مینی کارت ۳بعدی هم اصلاح کوچک میگیرد).

## ۱. CheckoutStepper — طراحی مجدد موبایل
فایل: [CheckoutStepper.vue](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/components/Cart/index.vue) مسیر دقیق: `apps/web/app/components/Cart/CheckoutStepper.vue`.
- موبایل: `ol` به `grid grid-cols-3` با سه دایرهٔ `size-9 xs:size-10` و **عنوان کوتاه همیشه قابل مشاهده** (سبد / ارسال / پرداخت) زیر هر دایره — برخلاف فعلی که متن کاملاً `hidden sm:block` است. از `xs`/`xxs` و `min-[360px]` برای مقیاسدهی استفاده میشود تا در ۳۶۰px بدون overflow بماند.
- خطوط رابط: `absolute` پشت دایرهها با `inset-inline-start/end` (سازگار با RTL)، ضخامت `h-0.5` و رنگ حالتdone/active؛ در `sm:` به حالت inline `flex-1` فعلی برگشت میکند. الگو از [OrderDetail.vue](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/components/Profile/OrderDetail.vue) (استپر وضعیت) گرفته میشود.
- دسکتاپ (`sm:`): برچسب کامل + hint، `truncate` روی هر دو، چیدمان افقی و فاصلهٔ فعلی حفظ میشود.
- دسترسپذیری: `aria-current="step"`، `aria-label` شامل نام مرحله ووضعیت، numerals با `font-vazir` (Vazirmatn-FD)، `focus-visible:ring`، حذف `cursor-default` بیاثر؛ props/emits و منطق `goToStep` تغییری نمیکند.

## ۲. رفع خطای کد معرف خودکار
علت: کوکی ۳۰روزه `nimoura_ref` (از لینک دعوت خود کاربر) در `onMounted` چکاوت دوباره اعتبارسنجی میشود و بکند در [loyalty.service.ts:941](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/api/src/modules/loyalty/loyalty.service.ts) خطای ۴۰۰ میدهد؛ حذف کد از state هم کوکی را پاک نمیکند.
- **بکند**: حالت «کد متعلق به خود کاربر» بجای throw یک نتیجهٔ خنثی `{ valid:false, discount:0, reason:'SELF_CODE', code }` برگرداند (سایر خطاها مثل کد نامعتبر/حداقل مبلغ همانند قبل میمانند). [order.service.ts:230](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/api/src/modules/orders/order.service.ts) فقط وقتی `valid` بود تخفیف و `registerReferral` را اعمال کند — همان الگوی quiet-skip در `registerReferral`.
- **فرانت**: [useReferral.ts:164](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/composables/useReferral.ts) پاسخ خنثی را بدون `message` برگرداند؛ [Checkout.vue:294](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/components/Cart/Checkout.vue) در `onMounted` کد ذخیرهشده را با `info.referralCode` مقایسه کند، اگر متعلق به自身 است کوکی/localStorage/state/discount را خاموش کرده و اعتبارسنجی نکند؛ `removeReferralCode()` هم کوکی و localStorage را پاک کند. به این ترتیب نه خطای ورود، نه خطای هنگام پرداخت، و نه تکرار آن رخ میدهد.

## ۳. نمایش واریانت انتخابشده
علت: بکند در `CartService.getCartByUser` فقط موجودیت خام واریانت را برمیگرداند (`alt`/`value` ندارد) و چیپ فعلی [Cart/index.vue:104](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/components/Cart/index.vue) عملاً هیچوقت پر نمیشود.
- helper وب [`variant-display.ts`](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/admin/app/utils/variant-display.ts) (نسخهٔ ادمین) را در `apps/web/app/utils/variant-display.ts` قرار دهیم تا auto-import شود: از `alt` یا `attributeValues[].value` و `colorHex` برچسب و رنگ استخراج میکند.
- [useCartSummary.ts](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/composables/useCartSummary.ts) فیلدهای `variantLabel` / `variantColorHex` / `variantKind` را به آیتم اضافه کند.
- `Cart/index.vue`: چیپ فعلی را با `variantLabel` + نقطهٔ رنگی جایگزین کنیم؛ `Cart/Checkout.vue`: خط `variantLabel` زیر عنوان محصول در خلاصه سفارش؛ `Shop3d/MiniCart.vue` / `useShopCart.ts`: همان helper را استفاده کند تا متن از قبل موجودش پر شود. تغییری در payload سفارش یا منطق add/remove quantity نمیدهیم.

## Verification
- کامپایل SFCها، `nuxi typecheck` در web (فقط خطاهای جدید مربوط به این فایلها)، `npm test --workspace=@nimoura/api` و buildهای web/api.
- بررسی دستی: استپر در عرض ۳۶۰px و دسکتاپ (اسکرینشات مرورگر در صورت در دسترس بودن)، ورود به چکاوت با کوکی کد معرف خود → بدون toast خطا، و آیتم واریانتدار در cart/چکاوت → برچسب رنگ/تنوع نمایش داده شود (در صورت نبود نشست احراز هویت صراحتاً اعلام میشود).
