/**
 * Generic JSON-driven seed for Nimoura Beauty Magazine articles.
 *
 * برای ایجاد/به‌روزرسانی مقاله جدید نیازی به نوشتن فایل seed جدید نیست؛
 * کافی است یک فایل JSON در پوشه scripts/magazine-articles/ اضافه کنید
 * (نام فایل: <slug>.json) و دستور زیر را اجرا کنید:
 *
 *   از ریشه مونوریپو:
 *     npm run seed:products -- --only=magazine-json
 *   از apps/api:
 *     npm run seed:products -- magazine-json
 *   اجرای مستقیم:
 *     npx ts-node -P tsconfig.typeorm.json -r tsconfig-paths/register scripts/seed-magazine-json.ts
 *
 * اجرای آزمایشی بدون ذخیره‌سازی (فقط اعتبارسنجی و گزارش):
 *   MAGAZINE_SEED_DRY_RUN=1 npm run seed:products -- --only=magazine-json
 *   یا در حالت اجرای مستقیم: ... scripts/seed-magazine-json.ts --dry-run
 *
 * قواعد JSON:
 *  - هر فایل = یک مقاله؛ فایل‌هایی که نامشان با «_» شروع می‌شود نادیده گرفته می‌شوند (مثل _template.json).
 *  - author و category با slug پیدا می‌شوند؛ اگر وجود نداشته باشند و name در JSON باشد، ساخته می‌شوند.
 *  - tags با slug پیدا یا ساخته می‌شوند.
 *  - relatedProductSlugs به شناسه‌های واقعی محصول تبدیل می‌شوند؛ اسلاگ ناموجود هشدار می‌گیرد و کنار گذاشته می‌شود.
 *  - داخل content می‌توانید اسلایدر محصول با «شناسه‌های قابل حمل» بگذارید؛ در زمان seed به ID واقعی تبدیل می‌شود:
 *      [[products:olibolla-lip-glass|عنوان دلخواه اسلایدر]]
 *    اگر هیچ‌کدام از اسلاگ‌ها پیدا نشوند، اسلایدر حذف می‌شود (بدون نمایش محصول بی‌ربط).
 *  - مقاله با slug به‌صورت upsert می‌شود؛ هنگام به‌روزرسانی، publishedAt قبلی حفظ می‌شود
 *    (فقط هنگام ایجاد مقاله جدید، تاریخ انتشار اکنون ثبت می‌شود).
 */
import { DataSource, In } from 'typeorm';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { basename, join } from 'path';
import dataSource from '../src/common/database/data-source';
import {
  Article,
  ArticleStatus,
} from '../src/modules/magazine/entities/articles.entity';
import { Author } from '../src/modules/magazine/entities/author.entity';
import { Category } from '../src/modules/magazine/entities/category.entity';
import { Tag } from '../src/modules/magazine/entities/tag.entity';
import { Products } from '../src/modules/products/entities/products.entity';
import { calculateReadingTime } from '../src/modules/magazine/utils/reading-time.util';

const ARTICLES_DIR = join(__dirname, 'magazine-articles');

const SLIDER_MARKER_REGEX = /\[\[products:([a-z0-9-]+(?:,[a-z0-9-]+)*)\|([^\]]*)\]\]/g;
const VOID_TAGS = new Set(['hr', 'br', 'img', 'input', 'meta', 'link']);

interface ArticleJson {
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImage?: string;
  coverImageAlt?: string;
  status: ArticleStatus;
  isFeatured: boolean;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  author: { slug: string; name?: string; jobTitle?: string; bio?: string; avatar?: string };
  category: { slug: string; name?: string; description?: string; icon?: string };
  tags: Array<{ slug: string; name?: string }>;
  relatedProductSlugs: string[];
  faqs: Array<{ question: string; answer: string }>;
}

// ----------------------------------------------------------- اعتبارسنجی ----

function checkHtmlBalance(html: string): string | null {
  const stack: string[] = [];
  const re = /<(\/?)([a-zA-Z0-9]+)[^>]*>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html))) {
    const tag = match[2].toLowerCase();
    if (VOID_TAGS.has(tag)) continue;
    if (match[1]) {
      const top = stack.pop();
      if (top !== tag) return `تگ پایانی </${tag}> با تگ باز <${top ?? '؟'}> هم‌خوانی ندارد`;
    } else {
      stack.push(tag);
    }
  }
  return stack.length ? `تگ‌های بسته‌نشده: ${stack.join(', ')}` : null;
}

function validateArticle(raw: unknown, file: string): ArticleJson {
  const errors: string[] = [];
  const data = (raw ?? {}) as Record<string, unknown>;

  const requiredString = (key: string, maxLen?: number): string => {
    const value = data[key];
    if (typeof value !== 'string' || !value.trim()) {
      errors.push(`فیلد الزامی «${key}» در JSON نیست یا خالی است`);
      return '';
    }
    if (maxLen && value.length > maxLen) {
      errors.push(`طول «${key}» ${value.length} کاراکتر است (حداکثر ${maxLen})`);
    }
    return value.trim();
  };

  const title = requiredString('title', 255);
  const summary = requiredString('summary', 500);
  let content = requiredString('content');
  const slug = requiredString('slug', 280);

  if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    errors.push(
      `slug «${slug}» نامعتبر است؛ فقط حروف کوچک انگلیسی، عدد و خط تیره (مثل my-new-article)`,
    );
  }
  if (slug && basename(file, '.json') !== slug) {
    errors.push(`نام فایل «${basename(file)}» با slug «${slug}» یکسان نیست`);
  }

  if (/<h1[\s>]/i.test(content)) {
    errors.push(
      'داخل content نباید H1 باشد؛ عنوان مقاله توسط خود صفحه نمایش داده می‌شود',
    );
  }
  const balanceError = checkHtmlBalance(content);
  if (balanceError) errors.push(`ساختار HTML نامعتبر: ${balanceError}`);

  // اعتبارسنجی مارکرهای اسلایدر (بدون تغییر محتوا)
  const markerRe = new RegExp(SLIDER_MARKER_REGEX.source, 'g');
  let markerMatch: RegExpExecArray | null;
  while ((markerMatch = markerRe.exec(content))) {
    if (!markerMatch[2].trim()) {
      errors.push(`اسلایدر [[products:${markerMatch[1]}|...]] بدون عنوان است`);
    }
  }
  if (/\[\[products:/.test(content.replace(markerRe, ''))) {
    errors.push('مارکر اسلایدر ناقص پیدا شد؛ فرمت صحیح: [[products:slug-1,slug-2|عنوان]]');
  }

  const statusRaw = (data.status as string) || 'draft';
  if (statusRaw !== 'published' && statusRaw !== 'draft' && statusRaw !== 'archived') {
    errors.push(`status «${statusRaw}» نامعتبر است (published | draft | archived)`);
  }

  const optionalString = (key: string, maxLen?: number): string | undefined => {
    const value = data[key];
    if (value === undefined || value === null) return undefined;
    if (typeof value !== 'string') {
      errors.push(`فیلد «${key}» باید رشته باشد`);
      return undefined;
    }
    if (maxLen && value.length > maxLen) {
      errors.push(`طول «${key}» ${value.length} کاراکتر است (حداکثر ${maxLen})`);
    }
    return value;
  };

  const author = (data.author ?? {}) as ArticleJson['author'];
  if (!author.slug) errors.push('فیلد الزامی «author.slug» در JSON نیست');
  const category = (data.category ?? {}) as ArticleJson['category'];
  if (!category.slug) errors.push('فیلد الزامی «category.slug» در JSON نیست');

  const tags = Array.isArray(data.tags) ? (data.tags as ArticleJson['tags']) : [];
  for (const [i, tag] of tags.entries()) {
    if (!tag?.slug) errors.push(`تگ شماره ${i + 1} بدون slug است`);
  }

  const relatedProductSlugs = Array.isArray(data.relatedProductSlugs)
    ? (data.relatedProductSlugs as string[])
    : [];
  if (
    relatedProductSlugs.some(
      (s) => typeof s !== 'string' || !/^[a-z0-9-]+$/.test(s),
    )
  ) {
    errors.push('همه موارد relatedProductSlugs باید slug معتبر باشند');
  }

  const faqs = Array.isArray(data.faqs) ? (data.faqs as ArticleJson['faqs']) : [];
  for (const [i, faq] of faqs.entries()) {
    if (!faq?.question?.trim() || !faq?.answer?.trim()) {
      errors.push(`سوال متداول شماره ${i + 1} سوال یا جواب خالی دارد`);
    } else if (/[<>]/.test(faq.question + faq.answer)) {
      errors.push(
        `سوال متداول شماره ${i + 1} نباید HTML داشته باشد (در آکاردئون به‌صورت متن ساده رندر می‌شود)`,
      );
    }
  }

  if (errors.length) {
    throw new Error(
      `❌ اعتبارسنجی «${basename(file)}» ناموفق بود:\n   - ${errors.join('\n   - ')}`,
    );
  }

  content = content.trim();
  return {
    title,
    slug,
    summary,
    content,
    coverImage: optionalString('coverImage', 500),
    coverImageAlt: optionalString('coverImageAlt', 255),
    status: statusRaw as ArticleStatus,
    isFeatured: data.isFeatured === true,
    metaTitle: optionalString('metaTitle', 255),
    metaDescription: optionalString('metaDescription', 320),
    metaKeywords: optionalString('metaKeywords', 500),
    canonicalUrl: optionalString('canonicalUrl', 500),
    author,
    category,
    tags,
    relatedProductSlugs,
    faqs,
  };
}

// ------------------------------------------------------- روابط و اسلایدر ----

async function resolveProducts(
  ds: DataSource,
  slugs: string[],
): Promise<{ products: Products[]; warnings: string[] }> {
  const warnings: string[] = [];
  if (!slugs.length) return { products: [], warnings };

  const found = await ds.getRepository(Products).find({
    select: { id: true, title: true, slug: true },
    where: { slug: In(slugs), isAvailable: true },
  });

  // حفظ ترتیب درخواستی JSON
  const bySlug = new Map(found.map((p) => [p.slug, p]));
  const ordered = slugs.map((s) => bySlug.get(s)).filter((p): p is Products => !!p);
  for (const s of slugs) {
    if (!bySlug.has(s)) {
      warnings.push(`محصول «${s}» در فروشگاه موجود نیست یا غیرفعال است؛ از اسلایدرها حذف شد`);
    }
  }
  return { products: ordered, warnings };
}

function applySliderMarkers(
  content: string,
  products: Products[],
  warnings: string[],
): string {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return content.replace(
    new RegExp(SLIDER_MARKER_REGEX.source, 'g'),
    (_match, slugList: string, title: string) => {
      const ids = slugList
        .split(',')
        .map((s: string) => bySlug.get(s)?.id)
        .filter((id): id is number => !!id)
        .map(String);
      if (!ids.length) {
        warnings.push(`اسلایدر «${title}» به‌دلیل نبود محصول حذف شد`);
        return '';
      }
      const sliderTitle = title.trim() || 'محصولات پیشنهادی این بخش';
      return [
        '<!-- اسلایدر محصولات درون متن -->',
        `<div class="nimoura-product-slider my-8 p-4 rounded-2xl bg-nimoura-base/60 border border-nimoura-border/40" data-ids="${ids.join(',')}" data-title="${sliderTitle}">`,
        '  <p class="text-sm font-bold text-nimoura-velvet mb-2">🛍️ محصولات پیشنهادی این بخش</p>',
        '</div>',
      ].join('\n');
    },
  );
}

// ------------------------------------------------------------ اجرای seed ----

async function processArticle(
  ds: DataSource,
  data: ArticleJson,
  dryRun: boolean,
): Promise<void> {
  const articleRepo = ds.getRepository(Article);
  const authorRepo = ds.getRepository(Author);
  const categoryRepo = ds.getRepository(Category);
  const tagRepo = ds.getRepository(Tag);
  const warnings: string[] = [];

  // نویسنده: پیدا با slug، در نبودِ آن ساخت با فیلدهای JSON
  let author = await authorRepo.findOneBy({ slug: data.author.slug });
  if (!author) {
    if (!data.author.name) {
      throw new Error(
        `❌ نویسنده با slug «${data.author.slug}» پیدا نشد و در JSON «author.name» هم برای ساخت ندارید`,
      );
    }
    author = authorRepo.create({
      name: data.author.name,
      slug: data.author.slug,
      jobTitle: data.author.jobTitle,
      bio: data.author.bio,
      avatar: data.author.avatar,
      isActive: true,
    });
    author = await authorRepo.save(author);
    console.log(`   ✍️ نویسنده جدید «${data.author.name}» ساخته شد`);
  }

  // دسته‌بندی: پیدا با slug، در نبودِ آن ساخت با فیلدهای JSON
  let category = await categoryRepo.findOneBy({ slug: data.category.slug });
  if (!category) {
    if (!data.category.name) {
      throw new Error(
        `❌ دسته‌بندی با slug «${data.category.slug}» پیدا نشد و در JSON «category.name» هم برای ساخت ندارید`,
      );
    }
    category = categoryRepo.create({
      name: data.category.name,
      slug: data.category.slug,
      description: data.category.description,
      icon: data.category.icon,
    });
    category = await categoryRepo.save(category);
    console.log(`   📁 دسته‌بندی جدید «${data.category.name}» ساخته شد`);
  }

  // برچسب‌ها: پیدا یا ساخت
  const tags: Tag[] = [];
  for (const t of data.tags) {
    let tag = await tagRepo.findOneBy({ slug: t.slug });
    if (!tag) {
      tag = tagRepo.create({ slug: t.slug, name: t.name ?? t.slug });
      tag = await tagRepo.save(tag);
      console.log(`   🏷️ برچسب جدید «${tag.name}» ساخته شد`);
    }
    tags.push(tag);
  }

  // محصولات و مارکرهای اسلایدر
  const { products, warnings: productWarnings } = await resolveProducts(
    ds,
    data.relatedProductSlugs,
  );
  warnings.push(...productWarnings);
  const content = applySliderMarkers(data.content, products, warnings);

  const relatedProductIds = products.map((p) => String(p.id));
  const existing = await articleRepo.findOne({
    where: { slug: data.slug },
    relations: { tags: true },
  });

  const articleData: Partial<Article> = {
    title: data.title,
    slug: data.slug,
    summary: data.summary,
    content,
    coverImage: data.coverImage,
    coverImageAlt: data.coverImageAlt,
    status: data.status,
    isFeatured: data.isFeatured,
    readingTime: calculateReadingTime(content),
    metaTitle: data.metaTitle,
    metaDescription: data.metaDescription,
    metaKeywords: data.metaKeywords,
    canonicalUrl: data.canonicalUrl,
    author,
    category,
    tags,
    relatedProductIds,
    faqs: data.faqs.length ? data.faqs : null,
  };

  if (dryRun) {
    console.log(
      `   🔍 [dry-run] ${
        existing ? 'به‌روزرسانی' : 'ایجاد'
      } مقاله «${data.title}» (slug: ${data.slug})`,
    );
    console.log(
      `      محصول‌ها: ${
        relatedProductIds.length
          ? products.map((p) => `${p.title} (#${p.id})`).join('، ')
          : '—'
      } | زمان مطالعه: ${articleData.readingTime} دقیقه | FAQ: ${data.faqs.length}`,
    );
  } else if (existing) {
    Object.assign(existing, articleData);
    await articleRepo.save(existing);
    console.log(`   ✨ مقاله «${data.title}» به‌روزرسانی شد (publishedAt قبلی حفظ شد)`);
  } else {
    const article = articleRepo.create({
      ...articleData,
      publishedAt: new Date(),
    });
    await articleRepo.save(article);
    console.log(`   🎉 مقاله جدید «${data.title}» ایجاد و منتشر شد`);
  }

  for (const w of warnings) console.log(`      ⚠️ ${w}`);
}

export async function seed(ds: DataSource): Promise<void> {
  const dryRun =
    process.argv.includes('--dry-run') || process.env.MAGAZINE_SEED_DRY_RUN === '1';

  console.log(`🌱 سید جنریک مقالات مجله نیمورا${dryRun ? ' (dry-run — بدون ذخیره‌سازی)' : ''}...`);

  if (!existsSync(ARTICLES_DIR)) {
    console.log(`ℹ️ پوشه ${ARTICLES_DIR} وجود ندارد؛ کاری انجام نشد.`);
    return;
  }

  const files = readdirSync(ARTICLES_DIR)
    .filter((f) => f.toLowerCase().endsWith('.json') && !f.startsWith('_'))
    .sort();

  if (!files.length) {
    console.log(`ℹ️ هیچ فایل مقاله‌ای در ${ARTICLES_DIR} پیدا نشد (فایل‌های شروع‌شده با _ نادیده گرفته می‌شوند).`);
    return;
  }

  // مرحله ۱: خواندن و اعتبارسنجی همه فایل‌ها — اگر حتی یکی نامعتبر باشد، هیچ‌چیز ذخیره نمی‌شود
  const parsed: Array<{ file: string; data: ArticleJson }> = [];
  const failures: string[] = [];
  for (const file of files) {
    const path = join(ARTICLES_DIR, file);
    try {
      const raw: unknown = JSON.parse(readFileSync(path, 'utf8'));
      parsed.push({ file, data: validateArticle(raw, path) });
      console.log(`✅ «${file}» معتبر است`);
    } catch (err) {
      failures.push((err as Error).message);
      console.error((err as Error).message);
    }
  }

  if (failures.length) {
    throw new Error(
      `${failures.length} فایل مقاله نامعتبر است و هیچ تغییری در دیتابیس اعمال نشد. فایل‌های زیر را اصلاح کنید و دوباره اجرا کنید:\n${failures.join('\n')}`,
    );
  }

  // مرحله ۲: اعمال مقاله‌ها
  for (const { file, data } of parsed) {
    console.log(`📄 پردازش ${file}:`);
    await processArticle(ds, data, dryRun);
  }

  console.log(`🏁 ${parsed.length} مقاله پردازش شد${dryRun ? ' (dry-run — چیزی ذخیره نشد)' : ''}.`);
}

// امکان اجرای مستقیم فایل به صورت اسکریپت CLI
if (require.main === module) {
  (async () => {
    try {
      const ds = await dataSource.initialize();
      await seed(ds);
      await ds.destroy();
      process.exit(0);
    } catch (err: any) {
      console.error('❌ خطا در اجرای seed مقالات مجله:', err.message ?? err);
      process.exit(1);
    }
  })();
}
