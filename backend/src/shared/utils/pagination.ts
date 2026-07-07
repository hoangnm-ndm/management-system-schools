export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export interface SortParams {
  field: string;
  order: 'asc' | 'desc';
}

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

export function parsePagination(query: Record<string, unknown>): PaginationParams {
  const page = Math.max(1, Number(query['page']) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query['limit']) || DEFAULT_LIMIT));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function parseSort(
  query: Record<string, unknown>,
  allowedFields: string[],
  defaultField = 'createdAt',
): SortParams {
  const sortRaw = String(query['sort'] ?? `${defaultField}:desc`);
  const [field, orderRaw] = sortRaw.split(':');
  const fieldName = allowedFields.includes(field ?? '') ? (field as string) : defaultField;
  const order = orderRaw === 'asc' ? 'asc' : 'desc';
  return { field: fieldName, order };
}

export function buildMeta(page: number, limit: number, total: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export function parseSearch(query: Record<string, unknown>): string | undefined {
  const search = query['search'];
  if (typeof search === 'string' && search.trim()) {
    return search.trim();
  }
  return undefined;
}

export function parseFilter(query: Record<string, unknown>, key: string): string | undefined {
  const filter = query['filter'];
  if (filter && typeof filter === 'object' && key in filter) {
    const value = (filter as Record<string, unknown>)[key];
    return typeof value === 'string' ? value : undefined;
  }
  const direct = query[`filter[${key}]`];
  return typeof direct === 'string' ? direct : undefined;
}
