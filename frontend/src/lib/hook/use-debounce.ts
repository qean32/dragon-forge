import React from 'react';

export function useDebounce<T>(value: T, delay: number = 400): T {
    const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

    React.useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => clearTimeout(timeout);
    }, [value, delay]);

    return debouncedValue;
}

export function useDebouncedCallback<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delay: number = 400,
) {
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const callbackRef = React.useRef(callback);

    callbackRef.current = callback;

    const debounced = React.useCallback(
        (...args: Args) => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
                callbackRef.current(...args);
            }, delay);
        },
        [delay],
    );

    React.useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    return debounced;
}
