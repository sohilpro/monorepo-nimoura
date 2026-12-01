import type { H3Event } from "h3";
import { apiFetch } from "./apiFetch";
import {
  extractPaginationMeta,
  unwrapCollection,
  type CollectionResponse,
} from "../types/sitemap";

interface FetchAllPaginatedOptions {
  limit?: number;
  maxPages?: number;
  concurrency?: number;
  query?: Record<string, string | number | boolean | undefined>;
}

/**
 * Fetches all pages from a paginated backend endpoint in concurrent batches.
 */
export async function fetchAllPaginated<T>(
  event: H3Event,
  path: string,
  options: FetchAllPaginatedOptions = {},
): Promise<T[]> {
  const limit = options.limit ?? 100;
  const maxPages = options.maxPages ?? 300;
  const concurrency = options.concurrency ?? 5;
  const baseQuery = options.query ?? {};

  let firstResponse: CollectionResponse<T>;
  try {
    firstResponse = await apiFetch<CollectionResponse<T>>(event, path, {
      query: { ...baseQuery, page: 1, limit },
    });
  } catch (err) {
    console.error(`[sitemap] Failed to fetch page 1 of ${path}:`, err);
    return [];
  }

  const results: T[] = [...unwrapCollection<T>(firstResponse)];
  const { totalPages } = extractPaginationMeta(firstResponse, limit);
  const cappedPages = Math.min(totalPages, maxPages);

  if (cappedPages <= 1) {
    return results;
  }

  const remainingPages: number[] = [];
  for (let p = 2; p <= cappedPages; p++) {
    remainingPages.push(p);
  }

  for (let i = 0; i < remainingPages.length; i += concurrency) {
    const batch = remainingPages.slice(i, i + concurrency);
    const settled = await Promise.allSettled(
      batch.map((page) =>
        apiFetch<CollectionResponse<T>>(event, path, {
          query: { ...baseQuery, page, limit },
        }),
      ),
    );

    for (const outcome of settled) {
      if (outcome.status === "fulfilled") {
        results.push(...unwrapCollection<T>(outcome.value));
      }
    }
  }

  return results;
}

/**
 * Normalizes a relative or absolute asset path to a full URL using siteUrl.
 */
export function normalizeSitemapAssetUrl(
  rawUrl: string | null | undefined,
  siteUrl: string,
): string | undefined {
  if (!rawUrl || typeof rawUrl !== "string") return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const cleanSite = siteUrl.replace(/\/+$/, "");
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${cleanSite}${cleanPath}`;
}
