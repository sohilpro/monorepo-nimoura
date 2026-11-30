import { describe, it, expect, vi } from 'vitest';
import {
  buildProductImageFileName,
  resolveUploadFileName,
  sanitizeUploadNameBase,
} from '../../../src/modules/media/utils/upload-file-name';
import { MediaOwnerType } from '../../../src/modules/media/enums/media-owner-type.enum';

const UUID_WEBP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/;

describe('sanitizeUploadNameBase', () => {
  it('keeps a plain ASCII name and drops its extension', () => {
    expect(sanitizeUploadNameBase('lipstick-red.png')).toBe('lipstick-red');
    expect(sanitizeUploadNameBase('Simple_Name-2')).toBe('Simple_Name-2');
  });

  it('keeps Persian letters intact', () => {
    expect(sanitizeUploadNameBase('رژلب-قرمز.png')).toBe('رژلب-قرمز');
    expect(sanitizeUploadNameBase('لوازم آرایشی')).toBe('لوازم-آرایشی');
  });

  it('strips paths and sanitizes spaces and unsafe characters', () => {
    expect(sanitizeUploadNameBase('C:\\fake\\path\\my photo (1).png')).toBe(
      'my-photo-1',
    );
    expect(sanitizeUploadNameBase('../../secret/payload!.jpg')).toBe('payload');
  });

  it('caps an overly long name at 100 characters', () => {
    const result = sanitizeUploadNameBase(`${'a'.repeat(150)}.png`);
    expect(result).toHaveLength(100);
    expect(result).toBe('a'.repeat(100));
  });

  it('falls back to "image" for an empty or unusable name', () => {
    expect(sanitizeUploadNameBase('')).toBe('image');
    expect(sanitizeUploadNameBase('   ')).toBe('image');
  });
});

describe('buildProductImageFileName', () => {
  it('returns base.ext when there is no collision', () => {
    const fileExists = vi.fn().mockReturnValue(false);
    expect(buildProductImageFileName('lipstick-red.png', '.webp', fileExists)).toBe(
      'lipstick-red.webp',
    );
    expect(fileExists).toHaveBeenCalledWith('lipstick-red.webp');
  });

  it('appends a five-digit suffix on collision', () => {
    const fileExists = vi.fn((name: string) => name === 'lipstick-red.webp');
    const result = buildProductImageFileName('lipstick-red.png', '.webp', fileExists);
    expect(result).toMatch(/-\d{5}\.webp$/);
    expect(result).toMatch(/^lipstick-red-\d{5}\.webp$/);
    expect(fileExists).toHaveBeenCalledWith('lipstick-red.webp');
  });

  it('falls back to a UUID name after repeated collisions', () => {
    const fileExists = vi.fn().mockReturnValue(true);
    const result = buildProductImageFileName('lipstick-red.png', '.webp', fileExists);
    expect(result).toMatch(UUID_WEBP);
    expect(fileExists.mock.calls.length).toBeGreaterThan(1);
  });

  it('uses the post-optimizer extension even when the original differs', () => {
    const fileExists = vi.fn().mockReturnValue(false);
    expect(buildProductImageFileName('photo.png', '.webp', fileExists)).toBe(
      'photo.webp',
    );
    expect(fileExists).toHaveBeenCalledWith('photo.webp');
  });
});

describe('resolveUploadFileName', () => {
  it('uses the real name for PRODUCT_THUMBNAIL', () => {
    const fileExists = vi.fn().mockReturnValue(false);
    expect(
      resolveUploadFileName({
        ownerType: MediaOwnerType.PRODUCT_THUMBNAIL,
        originalName: 'رژلب-قرمز.png',
        extension: '.webp',
        fileExists,
      }),
    ).toBe('رژلب-قرمز.webp');
  });

  it('uses the real name for PRODUCT_GALLERY', () => {
    const fileExists = vi.fn().mockReturnValue(false);
    expect(
      resolveUploadFileName({
        ownerType: MediaOwnerType.PRODUCT_GALLERY,
        originalName: 'my photo (1).jpg',
        extension: '.webp',
        fileExists,
      }),
    ).toBe('my-photo-1.webp');
  });

  it('keeps a UUID name for a non-product owner type', () => {
    const fileExists = vi.fn();
    const result = resolveUploadFileName({
      ownerType: MediaOwnerType.BANNER,
      originalName: 'banner.png',
      extension: '.webp',
      fileExists,
    });
    expect(result).toMatch(UUID_WEBP);
    expect(fileExists).not.toHaveBeenCalled();
  });
});
