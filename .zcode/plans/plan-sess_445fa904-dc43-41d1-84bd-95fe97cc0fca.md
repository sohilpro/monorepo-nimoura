## Context
بخش مجله در `apps/web` فعلاً ترکیبی از Tailwind، المانهای بومی (`select`، `input`، `textarea`، `button`) و پیادهسازی دستی FAQ/TOC است؛ تنها مقدار کمی PrimeVue (Skeleton/Paginator/InputText در Newsletters) دارد. هدف: بازسازی کامل صفحه ایندکس مجله و صفحات مرتبط با PrimeVue و پالت/design tokenهای Nimoura — دراپداون، کارتها، دکمهها، تگها، فیلترها و آکاردئونها همگی PrimeVue، بدون کلاس متفرقه یا hex خام. فقط وب؛ پنل ادمین magazine دستنخورده میماند.

## تغییرات

### کامپوننتهای اصلی مجله
- `app/components/Magazine/index.vue`: دراپدون مرتبسازی `select` → `<Select>`PrimeVue (گزینههای latest/popular/most_liked، همان push به route.query و reset page)؛ دکمه پاکسازی فیلتر → `<Button text>`؛ glor hero/picks/grid از طریق Article/Card بازنویسی؛ لودینگ `<Skeleton>`؛ SEO/useHead و `useArticleList` دستنخورده.
- `app/components/Magazine/Header.vue`: جستجو → `<InputText>`، دکمه پاکسازی → `<Button icon>`، چیپهای دستهبندی → `<SelectButton>` (همان رفتار `selectCategory` و query)، تگ فعال → `<Tag>`؛ debounce 350ms و cart counter حفظ شوند.
- `app/components/Magazine/Article/Card.vue`: طبق تأیید شما، خود کارت → `<Card>` PrimeVue با `:pt` و utility overrideها، بج/وضعیت → `<Tag>`، لودینگ → `<Skeleton>`؛ NuxtLink کامل، prop `size`، `formatImageUrl` و تاریخ fa-IR حفظ شوند. الگو: [AddressFormDialog.vue](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/components/Profile/Address/AddressFormDialog.vue) و [PriceBox.vue](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/components/Product/DetailSingle/PriceBox.vue).
- `app/components/Magazine/Article/List.vue`: `<Paginator>` با `:pt`/classeهای polished (الگو [Categories/Utils/Pagination.vue](/c/Users/sohilpro/Desktop/nimoura/monorepo-nimoura/apps/web/app/components/Categories/Utils/Pagination.vue)) + `<Skeleton>` + دکمه خالی بودن؛ emit `page-change` همانند قبل (صفحه صدارت闸 PrimeVue +1).
- `app/components/Magazine/Article/Comments.vue`: `InputText` (نام و ایمیل)، `Textarea`، `Button` (ارسال/پاسخ/انصراف)، `Tag` برای «پاسخ مدیر»، `Skeleton`؛ فرم، validation، toast و POST `/api/magazine/comments` بدون تغییر.
- `app/components/Magazine/Article/FaqAccordion.vue`: آکاردئون دستی → `<Accordion>/<AccordionPanel>/<AccordionHeader>/<AccordionContent>`؛ JSON-LD FAQPage و `useHead` حفظ شوند.
- `app/components/Magazine/Article/Toc.vue`: دکمهها → `<Button text>`، حذف scoped CSS و `#e2d9d9` به نفع utility `scrollbar-hide`؛ activeId و IntersectionObserver حفظ.
- `app/components/Magazine/Article/ContentRenderer.vue`: چون محتوای خام CMS است، استایل `:deep()` لازم میماند ولی فقط با tokenهای Nimoura (بدون hex fallbacks)، خاصیت نامعتبر `space-y` حذف میشود؛ جدولها همان ساختار میمانند.
- `app/components/Magazine/NewsletterBox.vue` و `Footer.vue`: پالایش PrimeVue (InputText/Button/Tag)؛ `CategorySideBar.vue` بلااستفاده دستنخورده میماند.

### صفحه article و پوسته
- `app/pages/magazine/[slug].vue`: دکمههای لایک/اشتراک/کپی و feedback انتهایی → `<Button>`، تگها → `<Tag>`، Removal hexarity arbitrary (`#0088cc`, `#25D366`) به توکنها؛ reading progress، TOC tracking، like/share، JSON-LD، SEO و related slider بدون تغییر.
- `app/pages/magazine/index.vue`، `category/[slug].vue`، `app/layouts/magazine.vue`: فقط wrapper/layout، دستنخورده میمانند مگر نیاز جزئی به class.

## Verification
- کامپایل تمام SFCها، `nuxi typecheck` در web (فقط خطاهای جدید مجله)، `npm run build --workspace=apps/web`.
- بررسی صفحات /magazine و یک article واقعی در مرورگر (عمومیاند)؛ در صورت نبود دیتای API حداقل ساختار رندرشده بررسی میشود.
- اطمینان از باقی نماندن `<select>`/`<input>` بومی، scoped CSS (بجز ContentRenderer)، hex خام و کلاس متفرقه در فایلهای مجله.
