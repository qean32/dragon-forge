import type * as React from 'react';
import { CloseIcon, Icon } from '@/assets/icon';
import { cn } from '@/lib/func';

interface Props {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    onRemove?: () => void;
    title?: string;
}

export const Tag = ({ children, className, onClick, onRemove, title }: Props) => {
    const base = cn(
        'inline-flex items-center gap-1 rounded-md border border-dragon/50 bg-dragon-soft px-2.5 py-1 text-xs font-medium text-dragon',
        'max-w-full',
        onClick && 'cursor-pointer transition-opacity hover:opacity-90',
        className,
    );

    const label = (
        <>
            <Icon name="tag" size={13} />
            <span className="truncate">{children}</span>
        </>
    );

    return (
        <span title={title} className={base}>
            {onClick ? (
                <button type="button" className="inline-flex min-w-0 items-center gap-1" onClick={onClick}>
                    {label}
                </button>
            ) : (
                label
            )}
            {onRemove && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove();
                    }}
                    aria-label={typeof children === 'string' ? `Удалить тег ${children}` : 'Удалить тег'}
                    className="ml-0.5 shrink-0 rounded-full p-0.5 hover:bg-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <CloseIcon aria-hidden="true" />
                </button>
            )}
        </span>
    );
};
