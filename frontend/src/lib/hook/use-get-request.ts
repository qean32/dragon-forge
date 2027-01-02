import { useEffect, useReducer, useRef, useState } from 'react';
import { handleRequest, type ParsedError } from '../func';

interface RequestOptions<Param, Response> {
    fetch: (params: Param) => Promise<Response>;
    params: Param;
    enabled?: boolean;
    onSuccess?: (data: Response) => void;
    errcallback?: (error: ParsedError) => void;
}

type RequestState<T> =
    { status: 'idle' | 'loading' | 'error'; result: null } | { status: 'success'; result: T; requestId: number };

export function useGetRequest<Param, Response>(options: RequestOptions<Param, Response>) {
    const { enabled = true, params } = options;
    const [revision, refetch] = useReducer((value: number) => value + 1, 0);
    const [state, setState] = useState<RequestState<Response>>({
        status: enabled ? 'loading' : 'idle',
        result: null,
    });
    // При рендере меняются ссылки на функции и объекты. Повторяем запрос при смене значений фильтра.
    const latest = useRef(options);
    useEffect(() => {
        latest.current = options;
    }, [options]);
    const key = JSON.stringify(params);

    useEffect(() => {
        if (!enabled) {
            setState({ status: 'idle', result: null });
            return;
        }
        let active = true;
        setState({ status: 'loading', result: null });
        void handleRequest({
            data: latest.current.params,
            fetch: latest.current.fetch,
            isActive: () => active,
            callback: (result) => {
                setState({ status: 'success', result, requestId: revision });
                latest.current.onSuccess?.(result);
            },
            errcallback: (err) => {
                setState({ status: 'error', result: null });
                latest.current.errcallback?.(err);
            },
        });
        return () => {
            active = false;
        };
    }, [enabled, key, revision]);

    return {
        loading: state.status === 'loading',
        error: state.status === 'error',
        result: state.result,
        requestId: state.status === 'success' ? state.requestId : undefined,
        refetch,
    };
}
