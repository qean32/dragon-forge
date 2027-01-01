import { Icon } from '@/assets/icon';
import { cn } from '@/lib/func/cn';

interface ToastProps {
    t: { id: string; visible: boolean };
    message: string;
    className?: string;
}

export const Toast = ({ t, message, className }: ToastProps) => (
    <div
        role="status"
        className={cn(
            t.visible ? 'animate-toast-enter' : 'animate-toast-leave',
            'pointer-events-auto z-50 flex w-fit max-w-[calc(100vw-2rem)] items-center gap-3',
            'rounded-xl border border-edge bg-dark-elevated p-3 shadow-lg sm:max-w-md sm:p-4',
            className,
        )}
    >
        <Icon name="info" className="shrink-0 text-dragon" />
        <p className="min-w-0 flex-1 text-sm font-medium text-platinum">{message}</p>
    </div>
);
