import { DialogShell } from '@/component/main';
import { useId, type ReactNode } from 'react';
import { handleMutation, isRevisionConflict } from '@/lib/func';
import { useBoolean, useGetRequest } from '@/lib/hook';
import { useModal } from '@/store';
import { ConfirmModal } from './confirm';
import { ErrorNotification } from '../notification';

interface Props {
    error: boolean;
    retry: () => void;
    onClose: () => void;
}

export function EditorStatus({ error, retry, onClose }: Props) {
    const titleId = useId();
    return (
        <DialogShell titleId={titleId} title="Редактирование" onClose={onClose}>
            {error ? (
                <ErrorNotification message="Не удалось загрузить данные" onRetry={retry} />
            ) : (
                <p role="status">Загрузка…</p>
            )}
        </DialogShell>
    );
}

interface DetailsEditorProps<D, T extends { details: D }> {
    id?: number;
    fetch: (id: number) => Promise<T>;
    create: (details: D) => Promise<T>;
    update: (current: T, details: D) => Promise<T>;
    onSuccess?: (value: T) => void;
    onConflict?: () => void;
    onClose: () => void;
    children: (initial: D | undefined, submit: (details: D) => Promise<boolean>) => ReactNode;
}

export function DetailsEditor<D, T extends { details: D }>({
    id, fetch, create, update, onSuccess, onConflict, onClose, children,
}: DetailsEditorProps<D, T>) {
    const { open } = useModal();
    const { boolean: stale, on, off } = useBoolean();
    const { result, loading, error, refetch } = useGetRequest({
        fetch,
        params: id ?? 0,
        enabled: id != null,
        onSuccess: off,
    });

    if (id != null && (loading || !result)) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    const reload = () => open(ConfirmModal, {
        title: 'Загрузить актуальные данные?',
        description: 'Запись изменилась или была удалена. При загрузке несохранённые правки будут потеряны.',
        confirmLabel: 'Загрузить',
        cancelLabel: 'Вернуться к форме',
        onConfirm: async () => {
            refetch();
            return true;
        },
    });

    const submit = async (details: D) => {
        if (stale) {
            reload();
            return false;
        }
        return handleMutation({
            data: details,
            fetch: result ? (data) => update(result, data) : create,
            callback: onSuccess,
            errcallback: (error) => {
                if (!result || !isRevisionConflict(error)) return;
                on();
                onConflict?.();
                reload();
            },
        });
    };

    return children(result?.details, submit);
}
