import { cn } from '@/lib/func';
import { CloseIcon } from '@/assets/icon';
import type { ReactNode } from 'react';

interface DialogShellProps {
    titleId: string;
    title: string;
    descriptionId?: string;
    description?: ReactNode;
    className?: string;
    children: ReactNode;
    onClose?: () => void;
    showClose?: boolean;
}

export function DialogShell({
    titleId,
    title,
    descriptionId,
    description,
    className = 'flex flex-col gap-4 flex-1',
    children,
    onClose,
    showClose = true,
}: DialogShellProps) {
    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            className={cn(className)}
        >
            <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                    <h2 id={titleId} className="font-semibold text-lg sm:text-xl text-platinum">
                        {title}
                    </h2>
                    {showClose && onClose && (
                        <button
                            type="button"
                            className="ui-button grid h-9 w-9 place-items-center border border-edge hover:border-dragon hover:text-dragon"
                            aria-label="Закрыть"
                            onClick={onClose}
                        >
                            <CloseIcon aria-hidden="true" />
                        </button>
                    )}
                </div>
                {description && (
                    <p id={descriptionId} className="text-sm text-text-secondary leading-relaxed">
                        {description}
                    </p>
                )}
                <div className="h-px bg-edge mt-2 mb-1" />
            </div>
            {children}
        </div>
    );
}
