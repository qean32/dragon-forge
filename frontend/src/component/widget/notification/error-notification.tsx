import { Icon } from '@/assets/icon';
import React from 'react';
import { cn } from '@/lib/func';

interface ErrorStateProps {
    className?: string;
    title?: string;
    message: string;
    onRetry?: () => void;
    retryLabel?: string;
}

export const ErrorNotification: React.FC<ErrorStateProps> = ({
    className,
    title,
    message,
    onRetry = () => window.location.reload(),
    retryLabel = 'Повторить',
}) => {
    return (
        <div role="alert" className={cn('py-10 text-center', className)}>
            {title && <h2 className="text-xl font-semibold text-platinum">{title}</h2>}
            <div className="mt-8 flex flex-col items-center gap-3">
                <p className="flex items-center gap-2 text-negative">
                    <Icon name="alert" />
                    {message}
                </p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-platinum border border-edge hover:border-dragon transition-colors hover:bg-dragon/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dragon focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                    <Icon name="refresh" size={16} />
                    {retryLabel}
                </button>
            </div>
        </div>
    );
};
