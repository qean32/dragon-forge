import type * as React from 'react';
import { useFormContext } from 'react-hook-form';
import { SearchField } from './search-field';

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
        <SearchField
            {...register(name)}
            placeholder={placeholder}
            disabled={disabled}
            aria-label={placeholder}
            onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
            className={className}
        />
    );
};
