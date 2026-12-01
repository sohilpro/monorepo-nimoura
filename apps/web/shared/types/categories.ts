/**
 * زیردستهٔ مستقیم یک دسته به همراه تعداد محصولات فعال (شامل فرزندانش)
 * و مسیر واقعی آن در فروشگاه. تعداد و نام از API می‌آید؛ href در وب ساخته می‌شود.
 */
export interface CategorySubcategory {
  id: number;
  name: string;
  slug: string;
  productsCount: number;
  href: string;
}
