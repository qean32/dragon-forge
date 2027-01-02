import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { DialogueEdgeSchema, type DialogueEdgeFormSchema } from '@/model';
import type { DialogueEdge, DialogueGraph } from '@/model';
import { useMyForm } from '@/lib/hook';
import { choiceIssue } from '@/lib/func/utils';
import { PointSelectField } from '../point-select-field';

interface Props {
    graph: DialogueGraph;
    edge?: DialogueEdge;
    onClose: () => void;
    onSuccess?: () => void;
    save: (action: { type: 'edge'; edge: DialogueEdge } | { type: 'removeEdge'; id: number }) => Promise<void> | void;
}

export const EdgeForm = ({ graph, edge, onClose, onSuccess, save }: Props) => {
    const sources = graph.nodes.filter((n) => n.kind === 1);

    const { form, submitHandler } = useMyForm({
        schema: DialogueEdgeSchema,
        defaultValues: {
            id: edge?.id ?? 0,
            sourceId: edge?.sourceId ?? sources[0]?.id ?? 0,
            targetId: edge?.targetId ?? 0,
            label: edge?.label ?? '',
        },
        submitCallBack: async (data: DialogueEdgeFormSchema) => {
            const source = sources.find((n) => n.id === data.sourceId);
            if (!source) return;

            const item: DialogueEdge = {
                id: data.id,
                sourceId: data.sourceId,
                targetId: data.targetId,
                label: data.label,
            };

            const message = choiceIssue(
                [...source.choices.filter((e) => e.id !== edge?.id), item],
                data.sourceId,
                graph.nodes,
            );

            if (message) {
                form.setError('root', { message });
                return;
            }

            await save({ type: 'edge', edge: item });
            onSuccess?.();
        },
    });

    const handleRemove = async () => {
        if (!edge) return;
        await save({ type: 'removeEdge', id: edge.id });
        onSuccess?.();
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-4">
                <PointSelectField
                    name="sourceId"
                    label="Откуда"
                    nodes={edge ? [] : sources}
                    disabled={!!edge}
                    displayValue={edge ? `#${edge.sourceId} · ${sources.find((n) => n.id === edge.sourceId)?.text ?? ''}` : undefined}
                />
                <TextInput
                    name="label"
                    label="Вариант ответа или действие"
                    required
                />
                <PointSelectField
                    name="targetId"
                    label="Куда"
                    nodes={graph.nodes.filter((n) => n.id !== form.watch('sourceId'))}
                />
                <FormActions
                    submitLabel={edge ? 'Изменить переход' : 'Новый переход'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                    onConfirm={edge ? handleRemove : undefined}
                />
                {form.formState.errors.root?.message && (
                    <p role="alert" className="text-sm text-negative">
                        {form.formState.errors.root.message}
                    </p>
                )}
            </form>
        </FormProvider>
    );
};
