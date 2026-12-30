import { DialogShell } from '@/component/main/modal';
import { useId } from 'react';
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
