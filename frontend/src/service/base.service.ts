import type { ListResult } from '../../bindings/dragonforge/pkg/service';

export const DEFAULT_TAKE = 20;

/**
 * Проверяет, что id — валидное положительное число.
 * Бросает Error, если id невалиден.
 */
export function validateId(id: unknown, fieldName = 'id'): number {
    const num = Number(id);
    if (!Number.isFinite(num) || num <= 0) {
        throw new Error(`${fieldName}: invalid id (${String(id)})`);
    }
    return num;
}

// Для справочников нужны все варианты, а сервер отдаёт до 100 за один запрос.
export async function listAll<T>(
    fetchPage: (page: { skip: number; take: number }) => Promise<ListResult<T>>,
): Promise<ListResult<T>> {
    const data: T[] = [];
    let total: number;
    do {
        const page = await fetchPage({ skip: data.length, take: 100 });
        total = page.total;
        if (!page.data?.length) break;
        data.push(...page.data);
    } while (data.length < total);
    return { data, total };
}
