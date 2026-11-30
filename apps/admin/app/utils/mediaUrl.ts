const UUID_FILE_STEM =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * نام فایل تصویر را از آدرس آن استخراج میکند تا در پیشنمایشها و متن alt نمایش داده شود.
 * فایلهای قدیمی UUID نام قابل نمایشی ندارند و رشته خالی برمیگردانند.
 */
export function filenameFromUrl(value?: string | null): string {
  if (!value) return '';

  const input = String(value).trim();
  if (!input || /^(data:|blob:)/i.test(input)) return '';

  try {
    const parsed = new URL(input, 'http://local.invalid');
    const segment = parsed.pathname.split('/').pop() || '';
    if (!segment) return '';

    let name: string;
    try {
      name = decodeURIComponent(segment);
    } catch {
      name = segment;
    }

    const stem = name.replace(/\.[^.]+$/, '');
    return UUID_FILE_STEM.test(stem) ? '' : name;
  } catch {
    return '';
  }
}
