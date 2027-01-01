import { useCallback, useState } from 'react';
import type { IdType } from '@/model';
import type { ListResult } from '../../../bindings/dragonforge/pkg/service';
import { useGetRequest } from './use-get-request';

export function useMutationRequest<T extends IdType>(
    fetch: (search: string) => Promise<ListResult<T>>,
    search = '',
) {
    const [items, setItems] = useState<T[]>([]);
    const { loading, error, refetch } = useGetRequest({
        fetch,
        params: search,
        onSuccess: ({ data }) => setItems(data ?? []),
    });

    const pushItem = useCallback((item: T) => setItems((prev) => [item, ...prev]), []);
    const updateItem = useCallback((item: T) => {
        setItems((prev) => prev.map((row) => (row.id === item.id ? item : row)));
    }, []);
    const deleteItem = useCallback((item: T) => {
        setItems((prev) => prev.filter((row) => row.id !== item.id));
    }, []);

    return { items, loading, error, actions: { pushItem, updateItem, deleteItem, refetch } };
}
