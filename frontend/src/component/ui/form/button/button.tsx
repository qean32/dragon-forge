import * as React from 'react';
import { cn } from '@/lib/func';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    icon?: React.ReactNode;
    fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
    primary: 'bg-dragon text-white enabled:hover:bg-dragon-hover border-transparent',
    secondary:
        'text-platinum border-border-active bg-dark-sm enabled:hover:border-dragon enabled:hover:bg-dark-hover',
    ghost: 'bg-transparent text-text-secondary enabled:hover:bg-dark-hover enabled:hover:text-platinum border-transparent',
    danger: 'bg-dragon-deep text-dragon enabled:hover:bg-dragon enabled:hover:text-white border-dragon',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
    sm: 'px-2 py-1.5 text-[13px]',
    md: 'px-3 py-2 text-sm sm:px-3.5 sm:py-2.5',
    lg: 'px-4 py-3 text-base sm:px-5 sm:py-3.5 2xl:px-6 2xl:py-4',
};

export const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    icon,
    fullWidth = false,
    className,
    type = 'button',
    disabled,
    ...rest
}: ButtonProps) => (
    <button
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(
            'relative inline-flex min-w-0 items-center justify-center gap-2',
            'font-semibold tracking-wide',
            'ui-button rounded-lg border',
            'cursor-pointer select-none',
            'transition-[box-shadow,opacity,background-color,color] duration-200 ease-out',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            VARIANT_STYLES[variant],
            SIZE_STYLES[size],
            fullWidth && 'w-full',
            className,
        )}
        {...rest}
    >
        {loading ? (
            <span
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
        ) : (
            icon
        )}
        {children != null && children !== '' && <span className="truncate">{children}</span>}
    </button>
);

Button.displayName = 'Button';
