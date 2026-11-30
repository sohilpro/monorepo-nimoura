export interface VariantDisplay {
  /** متن قابل نمایش، مثلاً «۵۰۰ میلیلیتر» یا «رزگلد». */
  label: string;
  /** «#RRGGBB» برای واریانت رنگ، در غیر این صورت null. */
  colorHex: string | null;
  kind: 'volume' | 'weight' | 'color' | 'custom' | null;
}

type VariantKind = VariantDisplay['kind'];

const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** نرمالسازی kind / name به انواع شناختهشده. */
function kindFrom(value: any): VariantKind {
  if (!value) return null;
  const raw = String(value).trim().toLowerCase();
  if (!raw) return null;
  if (raw === 'color' || raw === 'colour' || raw.includes('رنگ')) return 'color';
  if (raw === 'volume' || raw.includes('حجم')) return 'volume';
  if (raw === 'weight' || raw.includes('وزن')) return 'weight';
  if (raw === 'custom') return 'custom';
  return null;
}

function hexFrom(value: any): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  return HEX_COLOR.test(raw) ? raw : null;
}

/**
 * دو گونه واریانت در اپ وب:
 * - موجودیت خام API: attributeValues[{ value, colorHex, attribute: { kind, name } }]
 * - عکس لحظهای سبد مهمان / سفارش: { alt, value, colorHex }
 */
export function getVariantDisplay(variant: any): VariantDisplay {
  if (!variant) return { label: '', colorHex: null, kind: null };

  const attrs: any[] = Array.isArray(variant.attributeValues) ? variant.attributeValues : [];
  const colorAttr = attrs.find(
    (a) => a?.colorHex || kindFrom(a?.attribute?.kind) === 'color' || kindFrom(a?.attribute?.name) === 'color',
  );

  const colorHex: string | null =
    variant.colorHex ||
    colorAttr?.colorHex ||
    hexFrom(variant.value) ||
    attrs.map((a) => a?.value).map(hexFrom).find(Boolean) ||
    null;

  const label: string =
    variant.alt ||
    attrs.map((a) => a?.value).filter(Boolean).join(' / ') ||
    variant.sku ||
    '';

  const kind: VariantKind =
    kindFrom(variant.kind) ??
    kindFrom(variant.attribute?.kind) ??
    kindFrom(variant.attribute?.name) ??
    kindFrom(colorAttr?.attribute?.kind) ??
    kindFrom(colorAttr?.attribute?.name) ??
    kindFrom(attrs[0]?.attribute?.kind) ??
    kindFrom(attrs[0]?.attribute?.name) ??
    (colorHex ? 'color' : null);

  return { label, colorHex, kind };
}
