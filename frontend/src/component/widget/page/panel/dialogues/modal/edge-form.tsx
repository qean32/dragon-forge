import { FormProvider } from 'react-hook-form';
import { Button, FormActions, TextInput } from '@/component/ui';
import { ConfirmModal } from '@/component/widget/modal';
import { useMyForm } from '@/lib/hook';
import { choiceIssue } from '@/lib/func';
import { DialogueEdgeSchema, type DialogueEdge, type DialogueGraph, type SaveAction } from '@/model';
import { useModal } from '@/store';
import { PointSelectField } from '../point-select-field';

interface Props {
    graph: DialogueGraph;
    edge?: DialogueEdge;
    onClose: () => void;
    save: SaveAction;
}

export const EdgeForm = ({ graph, edge, onClose, save }: Props) => {
    const { open } = useModal();
    const sources = graph.nodes.filter((n) => n.kind === 1);
    const { form, submitHandler } = useMyForm({
        schema: DialogueEdgeSchema,
        defaultValues: edge ?? { id: 0, sourceId: sources[0]?.id ?? 0, targetId: 0, label: '' },
        submitCallBack: async (item) => {
            const source = sources.find((n) => n.id === item.sourceId);
            if (!source) {
                form.setError('root', { message: 'Выберите исходную реплику' });
                return;
            }
            const issue = choiceIssue(
                [...source.choices.filter((choice) => choice.id !== edge?.id), item],
                source.id,
                graph.nodes,
            );
            if (issue) {
                form.setError('root', { message: issue });
                return;
            }
            if (await save({ type: 'edge', edge: item })) onClose();
        },
    });

    const handleRemove = () => {
        if (!edge) return;
        open(ConfirmModal, {
            title: `Удалить переход «${edge.label}»?`,
            variant: 'danger',
            onConfirm: async () => {
                if (!(await save({ type: 'removeEdge', id: edge.id }))) return false;
                onClose();
                return true;
            },
        });
    };

    const { errors, isSubmitting } = form.formState;
    const sourceId = form.watch('sourceId');

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-4">
                <PointSelectField name="sourceId" label="Откуда" nodes={sources} disabled={!!edge} />
                <TextInput name="label" label="Вариант ответа или действие" required />
                <PointSelectField
                    name="targetId"
                    label="Куда"
                    nodes={graph.nodes.filter((n) => n.id !== sourceId)}
                />
                {errors.root?.message && <p role="alert" className="text-sm text-negative">{errors.root.message}</p>}
                {edge && (
                    <Button variant="danger" disabled={isSubmitting} onClick={handleRemove}>
                        Удалить переход
                    </Button>
                )}
                <FormActions
                    submitLabel={edge ? 'Изменить переход' : 'Создать переход'}
                    isSubmitting={isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
