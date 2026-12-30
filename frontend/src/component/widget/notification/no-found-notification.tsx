import React from 'react';
import { cn } from '@/lib/func';
import { Illustration } from '@/component/ui/illustration';

interface Props {
    className?: string;
    message?: string;
}

export const NoFoundNotification: React.FC<Props> = ({ className, message = 'Ничего не найдено' }) => {
    return (
        <div
            role="status"
            className={cn('flex flex-1 flex-col items-center justify-center gap-4 py-10', className)}
        >
            <span className="art-seal">
                <Illustration art="book" />
            </span>
            <p className="text-sm font-medium text-smoke-muted">{message}</p>
        </div>
    );
};
