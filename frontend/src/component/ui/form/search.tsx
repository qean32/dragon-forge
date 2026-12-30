import { Icon } from '@/assets/icon';
import type * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { cn } from '@/lib/func';

interface Props {
    name?: string;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    stopPropagation?: boolean;
}

export const Search: React.FC<Props> = ({
    name = 'search',
    placeholder = 'Поиск...',
    className,
    disabled = false,
    stopPropagation = false,
}) => {
    const { register } = useFormContext();

    return (
        <span className="relative block w-full self-start">
            <Icon
                name="search"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
            />
            <input
                {...register(name)}
                type="search"
                placeholder={placeholder}
                disabled={disabled}
                aria-label={placeholder}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
                className={cn(
                    'w-full ui-field bg-dark-primary pl-10 pr-3 py-2 text-sm',
                    'text-dragon-text-primary placeholder:text-dragon-text-secondary',
                    'outline-none transition-colors',
                    'focus:border-dragon-magic focus:ring-1 focus:ring-dragon-magic/40',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    className,
                )}
            />
        </span>
    );
};
