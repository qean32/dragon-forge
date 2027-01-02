import { useId, useState } from 'react';
import { FormActions } from '@/component/ui';
import { handleMutation, isRevisionConflict, type HandleRequestOptions } from '@/lib/func';
import { AlertIcon } from '@/assets/icon';

interface Props {
    title: string;
    description?: string;
    onConfirm: () => Promise<boolean>;
    onClose: () => void;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: string;
}

export const ConfirmModal = ({
    title,
    description = 'Это действие нельзя отменить.',
    onConfirm,
    onClose,
    confirmLabel = 'Подтвердить',
    cancelLabel = 'Отмена',
    variant = 'default',
}: Props) => {
    const titleId = useId();
    const [submitting, setSubmitting] = useState(false);

    const handleConfirm = async () => {
        if (submitting) return;
        setSubmitting(true);
        if (await onConfirm()) onClose();
        else setSubmitting(false);
    };

    const isDanger = variant === 'danger';

    return (
        <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="flex flex-1 flex-col gap-6"
        >
            <div className="flex items-center gap-3">
                <div className="shrink-0 p-2 rounded-lg bg-dragon-soft text-negative">
                    <AlertIcon className='w-7 h-7' />
                </div>
                <div>
                    <h2 id={titleId} className="font-semibold text-lg sm:text-xl text-platinum leading-snug">
                        {title}
                    </h2>
                    <p className="mt-1 text-sm text-text-secondary">{description}</p>
                </div>
            </div>
            <FormActions
                onConfirm={handleConfirm}
                isSubmitting={submitting}
                onCancel={onClose}
                submitLabel={confirmLabel}
                cancelLabel={cancelLabel}
                submitVariant={isDanger ? 'danger' : 'primary'}
            />
        </div>
    );
};

// После конфликта подтверждение относится к старой версии. Для новой нужно открыть окно заново.
export async function confirmVersionedDelete<T>(
    options: Pick<HandleRequestOptions<T, void>, 'data' | 'fetch' | 'callback'>,
    refresh: () => void,
) {
    let stale = false;
    const deleted = await handleMutation({
        ...options,
        errcallback: (error) => {
            if (!isRevisionConflict(error)) return;
            stale = true;
            refresh();
        },
    });
    return deleted || stale;
}
