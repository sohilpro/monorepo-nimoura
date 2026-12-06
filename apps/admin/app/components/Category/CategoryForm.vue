<template>
  <section class="space-y-6">
    <UtilsHeaderWithActions
      :breadcrumbs="[
        { label: 'داشبورد', href: '/' },
        { label: 'دسته‌بندی‌ها', href: '/category' },
        { label: mode === 'create' ? 'افزودن دسته‌بندی' : 'ویرایش دسته‌بندی', href: '' },
      ]"
      :title="mode === 'create' ? 'ایجاد دسته‌بندی جدید' : 'ویرایش دسته‌بندی'"
      :subtitle="mode === 'create' ? 'افزودن دسته‌بندی کالاها به فروشگاه نیمورا' : 'تغییر عنوان، والد یا اسلاگ دسته‌بندی'"
      :publish-label="mode === 'create' ? 'انتشار دسته‌بندی' : 'ذخیره تغییرات'"
      discard-label="انصراف"
      form="category-form"
      @discard="() => navigateTo('/category')"
    />

    <form @submit.prevent="submitForm" id="category-form" class="space-y-6">
      <div class="flex flex-col lg:flex-row gap-5">
        <!-- Main Form Column -->
        <main class="flex flex-col basis-full lg:basis-8/12 space-y-6">
          <CommonComponentCard title="اطلاعات اصلی دسته‌بندی">
            <CommonCustomInput
              v-model="form.name"
              label="نام / عنوان دسته‌بندی (فارسی)"
              placeholder="مثال: مراقبت پوستی، ضد آفتاب، کرم مرطوب کننده"
              required
            />

            <CommonCustomInput
              v-model="form.slug"
              label="اسلاگ دسته‌بندی (اختیاری)"
              placeholder="در صورت خالی بودن، به صورت خودکار از نام تولید می‌شود"
            />

            <div v-if="suggestedSlug" class="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-lg">
              پیش‌نمایش آدرس اینترنتی:
              <span class="font-mono text-brand-600 font-semibold" dir="ltr">/categories/{{ suggestedPath }}</span>
            </div>
          </CommonComponentCard>

          <CommonComponentCard title="تنظیمات و محتوای سئو (SEO)">
            <div class="space-y-1.5">
              <CommonCustomInput
                v-model="form.seoTitle"
                label="عنوان سئو (Meta Title)"
                placeholder="مثال: خرید انواع لوازم آرایشی اصل با بهترین قیمت | نیمورا"
              />
              <p class="text-[11px] text-gray-400">
                طول پیشنهادی برای گوگل: ۵۰ تا ۶۰ کاراکتر (فعلی: {{ form.seoTitle.trim().length }} کاراکتر)
              </p>
            </div>

            <div class="space-y-1.5">
              <CommonTextArea
                v-model="form.seoDescription"
                label="توضیحات متا (Meta Description)"
                placeholder="توضیح کوتاه و جذاب برای نمایش در نتایج جستجوی گوگل..."
                :rows="3"
                :maxlength="500"
              />
              <p class="text-[11px] text-gray-400">
                طول پیشنهادی برای گوگل: ۱۲۰ تا ۱۶۰ کاراکتر (فعلی: {{ form.seoDescription.trim().length }} کاراکتر)
              </p>
            </div>

            <div class="space-y-2 pt-1">
              <CommonRichTextEditor
                v-model="form.seoText"
                label="توضیحات سئوی پایین صفحه‌ی دسته‌بندی"
                placeholder="متن جامع درباره محصولات این دسته‌بندی همراه با هدینگ‌های H1 / H2 / H3 و لینک‌های داخلی برای کراول بهتر گوگل..."
                :allow-h1="true"
                owner-type="magazine_content_image"
                min-height="260px"
              />
              <p class="text-[11px] text-gray-500 leading-relaxed">
                این متن در انتهای صفحه‌ی دسته‌بندی (زیر لیست محصولات) نمایش داده می‌شود و به‌طور کامل در HTML سمت سرور برای ربات‌های گوگل رندر می‌گردد.
              </p>
            </div>
          </CommonComponentCard>
        </main>

        <!-- Sidebar / Hierarchy Column -->
        <aside class="flex flex-col gap-5 basis-full lg:basis-4/12">
          <!-- تصویر شاخص و هویت بصری -->
          <CommonComponentCard title="تصویر شاخص و هویت بصری">
            <UtilsFileUploader
              label="تصویر شاخص دسته‌بندی"
              name="image"
              :multiple="false"
              ownerType="category_image"
              :ownerId="categoryId || 'temp'"
              :model-value="form.image || null"
              @update:model-value="(val) => (form.image = toImageUrl(val))"
              :existing="form.image ? [{ url: form.image }] : []"
              @remove-existing="form.image = ''"
            />

            <!-- راهنمای سایز و نسبت ابعاد بر اساس چیدمان‌ها -->
            <div class="rounded-xl border border-brand-100 bg-brand-50/40 p-3.5 space-y-2 text-xs">
              <div class="flex items-center gap-1.5 font-bold text-brand-700">
                <i class="pi pi-info-circle text-sm" />
                <span>راهنمای سایز و نسبت ابعاد:</span>
              </div>
              <ul class="space-y-1.5 text-gray-600 leading-5 list-disc list-inside pr-1">
                <li>
                  <strong class="text-gray-800">حالت شبکه‌ای (Grid) و اسکرول (Scroll):</strong> نسبت ۱:۱ مربعی (۶۰۰×۶۰۰ پیکسل). سوژه در مرکز تصویر باشد.
                </li>
                <li>
                  <strong class="text-gray-800">حالت دایره‌ای (Circle):</strong> نسبت ۱:۱ مربعی با پس‌زمینه شفاف یا خنثی.
                </li>
                <li>
                  <strong class="text-gray-800">حالت عریض (Hero-Cards):</strong> نسبت ۱۶:۹ افقی (۱۲۰۰×۶۷۵ پیکسل).
                </li>
              </ul>
            </div>

            <!-- آیکون دستهبندی (در کشوی موبایل و منوی دسکتاپ نمایش داده میشود) -->
            <UtilsFileUploader
              label="آیکون دستهبندی (SVG، PNG یا WebP)"
              name="icon"
              :multiple="false"
              ownerType="category_icon"
              :ownerId="categoryId || 'temp'"
              :model-value="form.icon || null"
              @update:model-value="(val) => (form.icon = toImageUrl(val))"
              :existing="form.icon ? [{ url: form.icon }] : []"
              @remove-existing="form.icon = ''"
            />

            <!-- برچسب متنی ویژه -->
            <CommonCustomInput
              v-model="form.badge"
              label="برچسب متنی ویژه (Badge)"
              placeholder="مثال: محبوب‌ترین، روتین پوستی، پرفروش، جدید"
            />

            <!-- اولویت ترتیب در شوکیس -->
            <CommonCustomInput
              v-model="form.sortOrder"
              type="number"
              label="ترتیب نمایش در ویترین"
              placeholder="مثال: 1 (عدد کمتر = اولویت بالاتر)"
            />

            <!-- سوئیچ نمایش در شوکیس -->
            <div class="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <div>
                <label class="text-xs font-bold text-gray-800 block">نمایش در ویترین صفحه اصلی</label>
                <span class="text-[11px] text-gray-400">نمایش این دسته‌بندی در شوکیس‌های صفحه اصلی سایت</span>
              </div>
              <input
                type="checkbox"
                v-model="form.showInShowcase"
                class="size-4.5 accent-brand-600 rounded cursor-pointer"
              />
            </div>

            <!-- پیش‌نمایش کارت زنده در فرم -->
            <div v-if="form.name.trim()" class="pt-2 border-t border-gray-100 space-y-2">
              <span class="text-xs font-semibold text-gray-500 block">پیش‌نمایش کارت در فرانت:</span>
              <div class="mx-auto w-40 rounded-2xl border border-gray-200 bg-white p-3 text-center shadow-xs">
                <div class="relative aspect-square w-full rounded-xl overflow-hidden bg-gray-100 mb-2">
                  <img
                    v-if="form.image"
                    :src="form.image"
                    alt="پیش‌نمایش"
                    class="h-full w-full object-cover"
                  />
                  <div v-else class="h-full w-full flex items-center justify-center text-gray-300">
                    <i class="pi pi-image text-3xl" />
                  </div>
                  <span
                    v-if="form.badge"
                    class="absolute top-1.5 start-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-brand-600 text-white"
                  >
                    {{ form.badge }}
                  </span>
                </div>
                <p class="font-bold text-xs text-gray-800 line-clamp-1">{{ form.name }}</p>
              </div>
            </div>
          </CommonComponentCard>

          <CommonComponentCard title="ساختار درختی و والد">
            <CommonSelectInput
              v-model="form.parentId"
              :options="formattedParentOptions"
              label="دسته‌بندی والد"
              placeholder="انتخاب دسته‌بندی والد..."
            />

            <p class="text-xs text-gray-500 leading-relaxed pt-1">
              اگر این دسته‌بندی یک شاخه اصلی است، گزینه «دسته اصلی (بدون والد)» را انتخاب کنید.
            </p>
          </CommonComponentCard>
        </aside>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import { createSlug } from '@nimoura/utils';
import type { CreateCategoryPayload } from '@nimoura/shared-types';

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'update';
    categoryId?: number | string;
  }>(),
  {
    mode: 'create',
  },
);

const {
  getCategoryById,
  createCategory,
  updateCategory,
  fetchParentOptions,
} = useAdminProductCategories();

function toImageUrl(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    const candidate = value as { url?: unknown; publicUrl?: unknown };
    if (typeof candidate.url === 'string') return candidate.url.trim();
    if (typeof candidate.publicUrl === 'string') return candidate.publicUrl.trim();
  }
  return '';
}

const form = reactive({
  name: '',
  slug: '',
  parentId: null as number | null,
  image: '',
  icon: '',
  badge: '',
  showInShowcase: true,
  sortOrder: 0,
  seoTitle: '',
  seoDescription: '',
  seoText: '',
});

const parentOptions = ref<any[]>([]);

const formattedParentOptions = computed(() => [
  { id: null, name: 'دسته اصلی (بدون والد)' },
  ...parentOptions.value,
]);

const suggestedSlug = computed(() => {
  if (form.slug?.trim()) {
    return createSlug(form.slug);
  }
  return createSlug(form.name);
});

// پیشنمایش آدرس کامل با درنظرگرفتن تمام والدها
const suggestedPath = computed(() => {
  const parts: string[] = [];
  const seen = new Set<number>();
  let parent = parentOptions.value.find(
    (option) => Number(option.id) === Number(form.parentId),
  );

  while (parent && !seen.has(Number(parent.id))) {
    seen.add(Number(parent.id));
    parts.unshift(createSlug(parent.slug || parent.name || ''));
    const parentId = parent.parent?.id ?? parent.parentId;
    parent = parentId
      ? parentOptions.value.find(
          (option) => Number(option.id) === Number(parentId),
        )
      : undefined;
  }

  return [...parts, suggestedSlug.value].filter(Boolean).join('/');
});

onMounted(async () => {
  parentOptions.value = await fetchParentOptions(props.categoryId);

  if (props.mode === 'update' && props.categoryId) {
    const existing = await getCategoryById(props.categoryId);
    if (existing) {
      form.name = existing.name || '';
      form.slug = existing.slug || '';
      form.parentId = existing.parent?.id || existing.parentId || null;
      form.image = existing.image || '';
      form.icon = existing.icon || '';
      form.badge = existing.badge || '';
      form.showInShowcase = existing.showInShowcase !== false;
      form.sortOrder = Number(existing.sortOrder ?? 0);
      form.seoTitle = existing.seoTitle || '';
      form.seoDescription = existing.seoDescription || '';
      form.seoText = existing.seoText || '';
    }
  }
});

async function submitForm() {
  if (!form.name?.trim()) {
    alert('لطفاً عنوان دسته‌بندی را وارد کنید');
    return;
  }

  const cleanSeoText =
    form.seoText && form.seoText.replace(/<p>\s*<\/p>/g, '').trim()
      ? form.seoText.trim()
      : '';

  const payload: CreateCategoryPayload = {
    name: form.name.trim(),
    slug: form.slug?.trim() ? createSlug(form.slug) : undefined,
    parentId: form.parentId ? Number(form.parentId) : null,
    image: toImageUrl(form.image) || null,
    icon: toImageUrl(form.icon) || null,
    badge: form.badge?.trim() || null,
    showInShowcase: Boolean(form.showInShowcase),
    sortOrder: Number(form.sortOrder) || 0,
    seoTitle: form.seoTitle.trim() || (props.mode === 'update' ? '' : undefined),
    seoDescription:
      form.seoDescription.trim() || (props.mode === 'update' ? '' : undefined),
    seoText: cleanSeoText || (props.mode === 'update' ? '' : undefined),
  };

  let success = false;
  if (props.mode === 'create') {
    success = await createCategory(payload);
  } else if (props.mode === 'update' && props.categoryId) {
    success = await updateCategory(props.categoryId, payload);
  }

  if (success) {
    await navigateTo('/category');
  }
}
</script>
