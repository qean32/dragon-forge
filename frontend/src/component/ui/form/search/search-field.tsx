import { Icon, CloseIcon } from '@/assets/icon';
import type * as React from 'react';
import { cn } from '@/lib/func';

interface Props extends Omit<React.ComponentProps<'input'>, 'type'> {
    showClear?: boolean;
    onClear?: () => void;
    clearLabel?: string;
    inputRef?: React.Ref<HTMLInputElement>;
}

export const SearchField = ({
    className,
    showClear = false,
    onClear,
    clearLabel = 'Очистить поиск',
    inputRef,
    ...rest
}: Props) => {
    return (
        <span className={cn('relative block w-full', className)}>
            <Icon
                name="search"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dragon-text-secondary sm:left-4"
            />
            <input
                {...rest}
                ref={inputRef}
                type="search"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                className={cn(
                    'w-full ui-field bg-dark-primary py-2.5 pl-9 pr-3 text-sm sm:py-3 sm:pl-10 sm:pr-4',
                    'text-dragon-text-primary placeholder:text-dragon-text-secondary',
                    'outline-none transition-colors',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dragon',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                )}
            />
            {showClear && (
                <button
                    type="button"
                    onClick={onClear}
                    aria-label={clearLabel}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-dragon-text-secondary hover:text-dragon-text-primary sm:right-3"
                >
                    <CloseIcon />
                </button>
            )}
        </span>
    );
};
