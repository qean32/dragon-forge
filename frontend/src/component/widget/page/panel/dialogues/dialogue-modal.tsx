import { useId } from 'react';
import { useGetRequest } from '@/lib/hook';
import type { DialogueGraph } from '@/model/dialogue';
import { modeEnum } from '@/config';
import { dialogueService } from '@/service/dialogue.service';
import { DialogShell } from '@/component/main/modal';
import { EditorStatus } from '@/component/widget/modal';
import { DialogueForm } from './dialogue-form';

type Props = (
    | { mode: modeEnum.create; dialogueId?: never }
    | { mode: modeEnum.update; dialogueId: number }
) & {
    onClose: () => void;
    onSuccess?: (graph: DialogueGraph) => void;
};

export const RedactorDialogueModal = (props: Props) => {
    const { mode, onClose, onSuccess } = props;
    const titleId = useId();

    const dialogueId = mode === modeEnum.update ? props.dialogueId : undefined;

    const {
        result: graph,
        loading,
        error,
        refetch,
    } = useGetRequest<{ id: number }, DialogueGraph>({
        fetch: (d) => dialogueService.get(d.id),
        params: { id: dialogueId ?? 0 },
        enabled: mode === modeEnum.update,
    });

    if (mode === modeEnum.update && (loading || !graph)) {
        return <EditorStatus error={error} retry={refetch} onClose={onClose} />;
    }

    const details = graph?.details;
    const revision = graph && 'revision' in graph ? (graph as { revision?: number }).revision : undefined;

    return (
        <DialogShell
            titleId={titleId}
            title={mode === modeEnum.update ? 'Редактирование диалога' : 'Новый диалог'}
            onClose={onClose}
            className="flex h-full min-h-0 flex-1 flex-col gap-4"
        >
            <DialogueForm
                mode={mode}
                dialogueId={dialogueId}
                revision={revision}
                defaultValues={
                    mode === modeEnum.update && details
                        ? {
                            title: details.title,
                            description: details.description,
                        }
                        : undefined
                }
                onSuccess={(d) => onSuccess?.(graph as DialogueGraph)}
                onClose={onClose}
            />
        </DialogShell>
    );
};
