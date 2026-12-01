export interface ApiEnvelope<T> {
  data?: T;
  message?: string | string[];
  success?: boolean;
}

export interface SitemapPaginationMeta {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface SitemapBrand {
  name: string;
  slug?: string | null;
  logo?: string | null;
  updatedAt?: string | Date | null;
  subBrands?: Array<{ name: string; slug?: string | null }>;
}

export interface SitemapCategory {
  id?: number;
  name: string;
  slug?: string | null;
  updatedAt?: string | Date | null;
  children?: SitemapCategory[];
}

export interface SitemapProductImage {
  url?: string | null;
  imageUrl?: string | null;
  path?: string | null;
}

export interface SitemapProduct {
  id?: number;
  title: string;
  slug?: string | null;
  updatedAt?: string | Date | null;
  thumbnail?: string | null;
  image?: string | null;
  images?: Array<string | SitemapProductImage>;
}

export interface SitemapArticle {
  title?: string;
  slug?: string | null;
  coverImage?: string | null;
  updatedAt?: string | Date | null;
  publishedAt?: string | Date | null;
}

export type CollectionPayload<T> =
  | T[]
  | {
      brands?: T[];
      categories?: T[];
      products?: T[];
      articles?: T[];
      items?: T[];
      total?: number;
      page?: number;
      limit?: number;
      totalPages?: number;
      hasNextPage?: boolean;
      meta?: SitemapPaginationMeta;
    };

export type CollectionResponse<T> =
  | CollectionPayload<T>
  | ApiEnvelope<CollectionPayload<T>>;

export function unwrapEnvelope<T>(response: CollectionResponse<T>): CollectionPayload<T> {
  if (
    response &&
    typeof response === "object" &&
    !Array.isArray(response) &&
    "data" in response &&
    response.data !== undefined
  ) {
    return response.data;
  }
  return response as CollectionPayload<T>;
}

export function unwrapCollection<T>(response: CollectionResponse<T>): T[] {
  const payload = unwrapEnvelope(response);
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  const collection = payload as Record<string, unknown>;
  for (const key of ["items", "products", "brands", "categories", "articles"]) {
    if (Array.isArray(collection[key])) return collection[key] as T[];
  }
  return [];
}

export function extractPaginationMeta<T>(
  response: CollectionResponse<T>,
  fallbackLimit = 100,
): { totalPages: number; total: number; limit: number } {
  const payload = unwrapEnvelope(response);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { totalPages: 1, total: 0, limit: fallbackLimit };
  }

  const meta = payload.meta;
  const limit = Number(meta?.limit ?? payload.limit ?? fallbackLimit) || fallbackLimit;
  const total = Number(meta?.total ?? payload.total ?? 0);
  const rawTotalPages = Number(meta?.totalPages ?? payload.totalPages ?? 0);
  const totalPages =
    rawTotalPages > 0
      ? rawTotalPages
      : total > 0
        ? Math.ceil(total / limit)
        : 1;

  return { totalPages, total, limit };
}
