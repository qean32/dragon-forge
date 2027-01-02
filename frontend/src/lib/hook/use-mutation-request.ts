import { useCallback, useRef, useState } from 'react';
import { handleMutation, isRevisionConflict, toast_, type ParsedError } from '@/lib/func';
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

// Изменение возвращает полную сущность с новой ревизией. Следующий запрос должен использовать её.
export function useVersionedMutation<T extends IdType & { revision: number }, Action>(
    initial: T,
    change: (version: T, action: Action) => Promise<T>,
    remove: (version: T) => Promise<void>,
) {
    const [value, setValue] = useState(initial);
    const [busy, setBusy] = useState(false);
    const [conflict, setConflict] = useState(false);
    const pending = useRef(false);
    // Открытое окно хранит обработчик на момент открытия, в том числе после конфликта.
    const revision = useRef<number | null>(initial.revision);

    const fail = useCallback((error: ParsedError) => {
        if (!isRevisionConflict(error)) return;
        revision.current = null;
        setConflict(true);
    }, []);

    const run = useCallback(async <R>(
        fetch: (current: T) => Promise<R>,
        onSuccess?: (result: R) => void,
    ) => {
        if (pending.current) return false;
        if (revision.current !== value.revision) {
            toast_('Данные изменились. Закройте окно и обновите редактор.');
            return false;
        }
        pending.current = true;
        setBusy(true);
        try {
            return await handleMutation({ data: value, fetch, errcallback: fail, callback: onSuccess });
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }, [value, fail]);

    const save = useCallback(
        (action: Action, onSuccess?: (next: T) => void) =>
            run((current) => change(current, action), (next) => {
                revision.current = next.revision;
                setValue(next);
                onSuccess?.(next);
            }),
        [run, change],
    );

    const deleteItem = useCallback(() => run(remove), [run, remove]);
    return { value, save, deleteItem, busy, conflict, fail };
}
