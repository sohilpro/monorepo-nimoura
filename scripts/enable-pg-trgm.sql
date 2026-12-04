\set ON_ERROR_STOP on

-- pg_trgm برای جستجوی تقریبی با similarity() در سرچ‌باکس و صفحه‌ی نتایج.
-- این فایل را روی سرور و از پوشه‌ی ریشه‌ی پروژه اجرا کنید:
--
-- docker compose -f docker-compose.prod.yml exec -T postgres \
--   sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' \
--   < scripts/enable-pg-trgm.sql
--
-- ایندکس‌ها CONCURRENTLY ساخته می‌شوند تا نوشتن روی جدول‌ها قفل نشود؛
-- بنابراین این اسکریپت نباید داخل BEGIN/COMMIT اجرا شود.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- محصولات: فیلدهایی که SearchService در جستجوی کامل و سریع استفاده می‌کند.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_title_trgm
  ON public.products USING gin (title gin_trgm_ops);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_english_title_trgm
  ON public.products USING gin ("englishTitle" gin_trgm_ops);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_short_description_trgm
  ON public.products USING gin ("shortDescription" gin_trgm_ops);

-- دسته‌بندی‌ها: جدول categories شامل دسته‌ها و زیردسته‌هاست.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_name_trgm
  ON public.categories USING gin (name gin_trgm_ops);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_categories_slug_trgm
  ON public.categories USING gin (slug gin_trgm_ops);

-- برندها.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_brands_name_trgm
  ON public.brands USING gin (name gin_trgm_ops);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_brands_slug_trgm
  ON public.brands USING gin (slug gin_trgm_ops);

-- زیربرندها.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sub_brands_name_trgm
  ON public.sub_brands USING gin (name gin_trgm_ops);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sub_brands_slug_trgm
  ON public.sub_brands USING gin (slug gin_trgm_ops);

-- به‌روزرسانی آمار planner پس از ساخت ایندکس‌ها.
ANALYZE public.products;
ANALYZE public.categories;
ANALYZE public.brands;
ANALYZE public.sub_brands;
