import React from 'react';
import { SearchField } from './search-field';

interface Props {
    value: string;
    setValue: (value: string) => void;
    placeholder?: string;
    className?: string;
    debounceMs?: number;
    disabled?: boolean;
    id?: string;
    name?: string;
    'aria-label'?: string;
    onBlur?: () => void;
    onFocus?: () => void;
    onEnter?: (value: string) => void;
    onClear?: () => void;
}

export const ControlledSearch: React.FC<Props> = ({
    value,
    setValue,
    placeholder = 'Поиск...',
    className,
    debounceMs = 0,
    disabled = false,
    id,
    name,
    'aria-label': ariaLabel,
    onBlur,
    onFocus,
    onEnter,
    onClear,
}) => {
    const [local, setLocal] = React.useState(value);
    const setValueRef = React.useRef(setValue);
    const lastEmittedRef = React.useRef(value);
    const isFirstRender = React.useRef(true);

    React.useEffect(() => {
        setValueRef.current = setValue;
    });

    React.useEffect(() => {
        if (value === lastEmittedRef.current) return;
        lastEmittedRef.current = value;
        setLocal(value);
    }, [value]);

    React.useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (debounceMs <= 0) return;
        if (local === lastEmittedRef.current) return;

        const timer = setTimeout(() => {
            lastEmittedRef.current = local;
            setValueRef.current(local);
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [local, debounceMs]);

    const handleChange = React.useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const next = e.target.value;
            setLocal(next);
            if (debounceMs <= 0) {
                lastEmittedRef.current = next;
                setValueRef.current(next);
            }
        },
        [debounceMs],
    );

    const handleKeyDown = React.useCallback(
        (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
                onEnter?.(local);
            } else if (e.key === 'Escape') {
                setLocal('');
                lastEmittedRef.current = '';
                setValueRef.current('');
                onClear?.();
            }
        },
        [local, onEnter, onClear],
    );

    const handleClear = React.useCallback(() => {
        setLocal('');
        lastEmittedRef.current = '';
        setValueRef.current('');
        onClear?.();
    }, [onClear]);

    return (
        <SearchField
            id={id}
            name={name}
            value={local}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={onBlur}
            onFocus={onFocus}
            placeholder={placeholder}
            disabled={disabled}
            aria-label={ariaLabel ?? placeholder}
            className={className}
            showClear={Boolean(local) && !disabled}
            onClear={handleClear}
        />
    );
};
