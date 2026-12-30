import { Icon } from '@/assets/icon';
import React from 'react';
import { cn } from '@/lib/func';

interface Props {
    className?: string;
}

export const EndNotification: React.FC<Props> = ({ className }) => {
    return (
        <p
            role="status"
            aria-live="polite"
            className={cn(
                'flex items-center justify-center gap-2 pt-4 text-center text-sm text-text-muted',
                className,
            )}
        >
            <Icon name="check" size={16} />
            Конец
        </p>
    );
};
