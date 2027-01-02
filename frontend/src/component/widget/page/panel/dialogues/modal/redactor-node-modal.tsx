import { useId } from 'react';
import type { SaveAction, DialogueGraph, DialoguePoint } from '@/model';
import { DialogShell } from '@/component/main';
import { NodeForm } from './node-form';

interface Props {
    graph: DialogueGraph;
    node?: DialoguePoint;
    parent?: DialoguePoint;
    onClose: () => void;
    save: SaveAction;
}

export const RedactorNodeModal = ({ graph, node, parent, onClose, save }: Props) => {
    const titleId = useId();
    return (
        <DialogShell
            titleId={titleId}
            title={node ? `Реплика №${node.id}` : parent ? 'Новая ветка' : 'Новая реплика'}
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <NodeForm
                graph={graph}
                node={node}
                parent={parent}
                save={save}
                onClose={onClose}
            />
        </DialogShell>
    );
};
