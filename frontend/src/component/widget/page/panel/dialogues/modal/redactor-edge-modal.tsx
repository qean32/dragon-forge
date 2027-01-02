import { useId } from 'react';
import type { DialogueEdge, DialogueGraph } from '@/model';
import { DialogShell } from '@/component/main';
import { EdgeForm } from './edge-form';

interface Props {
    graph: DialogueGraph;
    edge?: DialogueEdge;
    onClose: () => void;
    onSuccess?: () => void;
    save: Parameters<typeof EdgeForm>[0]['save'];
}

export const RedactorEdgeModal = ({ graph, edge, onClose, onSuccess, save }: Props) => {
    const titleId = useId();
    return (
        <DialogShell
            titleId={titleId}
            title={edge ? 'Изменить переход' : 'Новый переход'}
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <EdgeForm graph={graph} edge={edge} save={save} onClose={onClose} onSuccess={onSuccess} />
        </DialogShell>
    );
};
