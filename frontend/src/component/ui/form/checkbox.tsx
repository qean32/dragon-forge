import * as React from 'react';
import { cn } from '@/lib/func';

interface CheckboxProps extends Omit<React.ComponentProps<'input'>, 'type' | 'title'> {
    title: React.ReactNode;
    className?: string;
    boxClassName?: string;
}

export const Checkbox = ({
    title,
    className,
    boxClassName,
    id: idProp,
    disabled,
    ...rest
}: CheckboxProps) => {
    const autoId = React.useId();
    const id = idProp ?? autoId;

    return (
        <div
            className={cn(
                'flex items-start gap-2',
                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
                className,
            )}
        >
            <input id={id} type="checkbox" className="checkbox-pop sr-only" disabled={disabled} {...rest} />
            <label
                htmlFor={id}
                className={cn(
                    'checkbox-pop-label flex select-none items-start gap-2 text-xs 2xl:text-sm',
                    disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                )}
            >
                <span
                    aria-hidden="true"
                    className={cn('checkbox-pop-label-span mt-0.5 shrink-0', boxClassName)}
                />
                <span className="min-w-0 flex-1">{title}</span>
            </label>
        </div>
    );
};

Checkbox.displayName = 'Checkbox';
