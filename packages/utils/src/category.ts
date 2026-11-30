import { createSlug } from './slug.js';

export interface CategoryPathNode {
  id?: number | string | null;
  name?: string | null;
  slug?: string | null;
  parentId?: number | string | null;
  parent?: CategoryPathNode | null;
  children?: CategoryPathNode[];
  /** Full slug path from the root category, e.g. `makeup/eye-makeup/mascara`. */
  path?: string | null;
}

export function categorySlug(node?: CategoryPathNode | null): string {
  return node?.slug?.trim() || createSlug(node?.name || '');
}

/** Builds the full slug path of a category by walking its `parent` chain. */
export function buildCategoryPath(node?: CategoryPathNode | null): string {
  if (!node) return '';
  if (node.path?.trim()) return node.path.trim();

  const seen = new Set<string>();
  const chain: CategoryPathNode[] = [];
  let current: CategoryPathNode | null | undefined = node;

  while (current) {
    const key = String(current.id ?? current.slug ?? current.name ?? '');
    if (!key || seen.has(key)) break;
    seen.add(key);
    chain.push(current);
    current = current.parent;
  }

  return chain
    .reverse()
    .map(categorySlug)
    .filter(Boolean)
    .join('/');
}

/** Finds a category in a tree by id, slug or name and returns its full path. */
export function findCategoryPath(
  nodes: CategoryPathNode[] | null | undefined,
  identifier: number | string | null | undefined,
  parentPath = '',
): string | null {
  if (identifier === null || identifier === undefined || !nodes?.length) {
    return null;
  }

  const target = String(identifier);
  const stack = (nodes ?? []).map((node) => ({ node, parentPath }));

  while (stack.length) {
    const { node, parentPath: base } = stack.shift()!;
    const slug = categorySlug(node);
    const path = node.path?.trim() || (base ? `${base}/${slug}` : slug);

    if (
      (node.id !== null &&
        node.id !== undefined &&
        String(node.id) === target) ||
      node.slug === target ||
      slug === target ||
      node.name?.trim() === target
    ) {
      return path;
    }

    if (node.children?.length) {
      for (const child of node.children) {
        stack.push({ node: child, parentPath: path });
      }
    }
  }

  return null;
}

/** URL for a category, using its own path, a tree lookup or its parent chain. */
export function categoryHref(
  node?: CategoryPathNode | null,
  tree?: CategoryPathNode[] | null,
  basePath = '/categories',
): string {
  if (!node) return basePath;

  const path =
    node.path?.trim() ||
    findCategoryPath(tree, node.id ?? node.slug) ||
    buildCategoryPath(node) ||
    categorySlug(node);

  const segments = path
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return segments ? `${basePath}/${segments}` : basePath;
}

/** Adds a full `path` to every node of a category tree. */
export function decorateCategoryPaths(
  nodes: CategoryPathNode[] | null | undefined,
  parentPath = '',
): CategoryPathNode[] {
  return (nodes ?? []).map((node) => {
    const slug = categorySlug(node);
    const path = parentPath ? `${parentPath}/${slug}` : slug;

    return {
      ...node,
      path,
      children: decorateCategoryPaths(node.children, path),
    };
  });
}
