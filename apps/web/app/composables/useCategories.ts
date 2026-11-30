import { decorateCategoryPaths } from '@nimoura/utils';

export interface CategoryNode {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  icon?: string | null;
  /** آدرس کامل اسلاگها از ریشه؛ توسط decorateCategoryPaths ساخته میشود */
  path?: string;
  children: CategoryNode[];
}

export function useCategories() {
  const { data, pending, error, refresh } = useFetch<{ data: CategoryNode[] }>(
    "/api/categories/tree",
    {
      key: "categories-tree", // کلید ثابت = کش مشترک بین همه‌ی کامپوننتها در کل اپ
    }
  );

  const categories = computed<CategoryNode[]>(() =>
    decorateCategoryPaths(data.value?.data ?? []) as CategoryNode[],
  );

  return { categories, pending, error, refresh };
}
