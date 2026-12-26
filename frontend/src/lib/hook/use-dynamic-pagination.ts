import { useEffect, useState } from 'react';
import type { ListResult } from '../../../bindings/dragonforge/pkg/service';
import { DEFAULT_TAKE } from '@/service/base.service';
import { useGetRequest } from './use-get-request';

export interface BaseParam {
    take?: number;
    skip?: number;
}

interface Options<T, P extends BaseParam> {
    fn: (params: P) => Promise<ListResult<T>>;
    param: P;
    onTotal?: (count: number | null) => void;
}

export function useDynamicPagination<T, P extends BaseParam>({ fn, param, onTotal }: Options<T, P>) {
    const take = param.take ?? DEFAULT_TAKE;
    const [skip, setSkip] = useState(0);
    const [result, setResult] = useState<T[]>([]);
    const [end, setEnd] = useState(false);
    useEffect(() => {
        onTotal?.(null);
    }, [onTotal]);
    const { loading, error, refetch } = useGetRequest({
        fetch: fn,
        params: { ...param, skip, take },
        onSuccess: ({ data, total }) => {
            onTotal?.(total);
            const rows = data ?? [];
            setResult((previous) => (skip === 0 ? rows : [...previous, ...rows]));
            setEnd(rows.length === 0 || skip + rows.length >= total);
        },
    });

    function next() {
        if (loading || end) return;
        if (error) refetch();
        else setSkip(result.length);
    }

    return { result, next, loading, end, error };
}
