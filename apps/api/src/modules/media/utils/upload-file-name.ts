import { basename, extname } from 'node:path';
import { randomInt, randomUUID } from 'node:crypto';
import { MediaOwnerType } from '../enums/media-owner-type.enum';

/**
 * فقط عکسهای مربوط به محصول نام واقعی آپلود شده را میگیرند.
 * سایر ownerTypeها (بنر، برند، آواتار و ...) دقیقاً مثل قبل UUID میمانند.
 */
const PRODUCT_IMAGE_OWNER_TYPES = new Set<MediaOwnerType>([
  MediaOwnerType.PRODUCT_THUMBNAIL,
  MediaOwnerType.PRODUCT_GALLERY,
]);

/** حداکثر طول نام بدون پسوند — جلوگیری از طولانی شدن نام روی دیسک */
const MAX_BASE_LENGTH = 100;
/** تعداد تلاش برای پیدا کردن یک نام آزاد بعد از برخورد */
const MAX_COLLISION_ATTEMPTS = 12;

export type FileExists = (fileName: string) => boolean;

/**
 * تبدیل نام فایل آپلودشده به یک نام امن برای ذخیره روی دیسک.
 * حروف فارسی و لاتین، اعداد، `-`، `_` و `.` حفظ میشوند؛ بقیه کاراکترها به `-` تبدیل میشوند.
 */
export function sanitizeUploadNameBase(originalName: string): string {
  const withoutExtension = basename(
    String(originalName ?? '').replace(/\\/g, '/'),
  ).replace(/\.[^./\\]+$/, '');

  const safeBase = withoutExtension
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/-+/g, '-')
    .replace(/^[.\-]+|[.\-]+$/g, '')
    .trim()
    .slice(0, MAX_BASE_LENGTH)
    .replace(/[.\-]+$/g, '');

  return safeBase || 'image';
}

/**
 * نام واقعی عکس محصول + عدد رندوم پنج رقمی در صورت تکراری بودن،
 * مثل `lipstick-red-54456.webp`. پسوند نهایی همانی است که optimizer برگردانده (.webp/.svg).
 */
export function buildProductImageFileName(
  originalName: string,
  extension: string,
  fileExists: FileExists,
): string {
  const base = sanitizeUploadNameBase(originalName);
  const ext = extension || extname(originalName) || '';

  if (!fileExists(`${base}${ext}`)) return `${base}${ext}`;

  for (let attempt = 0; attempt < MAX_COLLISION_ATTEMPTS; attempt++) {
    const candidate = `${base}-${randomInt(10000, 99999)}${ext}`;
    if (!fileExists(candidate)) return candidate;
  }

  // در شرایط نادر برخورد مکرر، امنترین نام همان UUID است
  return `${randomUUID()}${ext}`;
}

/** نام نهایی فایل آپلودی بر اساس ownerType */
export function resolveUploadFileName(params: {
  ownerType: MediaOwnerType;
  originalName: string;
  extension: string;
  fileExists: FileExists;
}): string {
  const { ownerType, originalName, extension, fileExists } = params;

  if (!PRODUCT_IMAGE_OWNER_TYPES.has(ownerType)) {
    return `${randomUUID()}${extension}`;
  }

  return buildProductImageFileName(originalName, extension, fileExists);
}
