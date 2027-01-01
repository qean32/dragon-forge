import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const sizeMap = {
    sm: 'h-10 w-10',
    md: 'h-11 w-11',
    lg: 'h-12 w-12',
} as const;

export const CardAvatar = ({ children, size = 'md', className = '' }: Props) => (
    <div
        className={`flex ${sizeMap[size]} shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border-hover bg-linear-to-br from-dark-primary to-darkness text-platinum ${className}`}
        aria-hidden="true"
    >
        {children}
    </div>
);
