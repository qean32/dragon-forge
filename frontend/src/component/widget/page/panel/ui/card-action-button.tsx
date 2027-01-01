import type { ReactNode } from 'react';
import { Button } from '@/component/ui';

interface Props {
    onClick: () => void;
    disabled?: boolean;
    ariaLabel: string;
    children: ReactNode;
    variant?: 'edit' | 'delete';
    className?: string;
}

const variantClasses = {
    edit: 'text-text-secondary hover:bg-platinum/10 hover:text-platinum',
    delete: 'text-text-secondary hover:bg-dragon-soft hover:text-negative',
} as const;

export const CardActionButton = ({
    onClick,
    disabled,
    ariaLabel,
    children,
    variant = 'edit',
    className = '',
}: Props) => (
    <Button
        variant="ghost"
        size="sm"
        onClick={onClick}
        disabled={disabled}
        aria-label={ariaLabel}
        className={`h-9 w-9 shrink-0 p-0 ${variantClasses[variant]} ${className}`}
    >
        {children}
    </Button>
);
