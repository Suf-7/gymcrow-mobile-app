import type { Page } from '@/src/types/api';

export function appendPage<T>(existing: T[], page: Page<T>): { items: T[]; nextCursor: string | null } {
  return {
    items: [...existing, ...page.items],
    nextCursor: page.nextCursor,
  };
}

export function pageItems<T>(pages: Page<T>[] | undefined): T[] {
  return pages?.flatMap((page) => page.items) ?? [];
}
