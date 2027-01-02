import { FormProvider, useFieldArray } from 'react-hook-form';
import { Button, Checkbox, FormActions, Select, TextArea, TextInput } from '@/component/ui';
import { ConfirmModal } from '@/component/widget/modal';
import { type DialoguePoint, type DialogueGraph, NodeFormSchema, type SaveAction } from '@/model';
import { useModal } from '@/store';
import { useMyForm } from '@/lib/hook';
import { choiceIssue, nextPosition, speakers } from '@/lib/func';
import { Icon } from '@/assets/icon';
import { PointSelectField } from '../point-select-field';

interface Props {
    graph: DialogueGraph;
    node?: DialoguePoint;
    parent?: DialoguePoint;
    onClose: () => void;
    save: SaveAction;
}

export const NodeForm = ({ graph, node, parent, onClose, save }: Props) => {
    const { open } = useModal();
    const id = node?.id ?? 0;
    const isStart = !graph.nodes.length || graph.startId === node?.id;
    const targets = graph.nodes.filter((n) => n.id !== id);

    const { form, submitHandler } = useMyForm({
        schema: NodeFormSchema,
        defaultValues: {
            id,
            kind: node?.kind ?? 1,
            speaker: node?.speaker ?? (parent?.speaker === 2 ? 1 : 2),
            text: node?.text ?? '',
            outcome: node?.outcome ?? '',
            x: node?.x ?? 0,
            y: node?.y ?? 0,
            choices: node?.choices ?? [],
            label: '',
            start: isStart,
        },
        submitCallBack: async (data) => {
            const terminal = data.kind === 2;

            if (parent && !data.label.trim()) {
                form.setError('label', { message: 'Введите вариант ответа' });
                return;
            }
            if (
                parent &&
                parent.choices.some(
                    (c) => c.label.trim().toLowerCase() === data.label.trim().toLowerCase(),
                )
            ) {
                form.setError('label', { message: 'Введите уникальный вариант для исходной реплики' });
                return;
            }
            if (terminal && !data.outcome.trim()) {
                form.setError('outcome', { message: 'Опишите итог ветки' });
                return;
            }
            if (!terminal) {
                const message = choiceIssue(data.choices, data.id, graph.nodes);
                if (message) {
                    form.setError('root', { message });
                    return;
                }
            }

            const position = node ? { x: node.x, y: node.y } : nextPosition(graph.nodes, parent);
            const base = { ...position, id, text: data.text, speaker: data.speaker };
            const point: DialoguePoint = terminal
                ? { ...base, kind: 2, outcome: data.outcome, choices: [] }
                : { ...base, kind: 1, outcome: '', choices: data.choices };

            const start = isStart || data.start;
            const saved = await save(node
                ? { type: 'edit', node: point, start }
                : { type: 'create', node: point, parentId: parent?.id ?? 0, label: data.label.trim(), start });
            if (saved) onClose();
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'choices',
    });

    const kind = form.watch('kind');

    const handleRemove = () => {
        if (!node) return;
        open(ConfirmModal, {
            title: 'Удалить реплику №' + id + ' и её переходы?',
            variant: 'danger',
            onConfirm: async () => {
                if (!(await save({ type: 'removeNode', id }))) return false;
                onClose();
                return true;
            },
        });
    };

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-4">
                {parent && (
                    <TextInput
                        name="label"
                        label={`Вариант ответа от №${parent.id}`}
                        placeholder="Например, показать пропуск"
                        required
                    />
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <Select
                        name="speaker"
                        title="Говорящий"
                        icon={<Icon name="person" />}
                        options={speakers.map((label, value) => ({ label, value }))}
                        allowClear={false}
                    />
                    <Select
                        name="kind"
                        title="Тип точки"
                        icon={<Icon name="chat" />}
                        options={[{ value: 1, label: 'Обычная' }, { value: 2, label: 'Финальная' }]}
                        allowClear={false}
                        onChange={() => form.clearErrors('root')}
                    />
                </div>

                <TextArea name="text" label="Текст реплики" rows={3} placeholder="Что говорит персонаж?" />
                <Checkbox title="Начало диалога" disabled={isStart} {...form.register('start')} />

                {kind === 2 ? (
                    <TextInput
                        name="outcome"
                        label="Итог диалога"
                        placeholder="Последствия, награды, флаги сюжета"
                        required
                    />
                ) : (
                    <section className="dialogue-choices">
                        <h3>Варианты ответа</h3>
                        {fields.map((field, i) => (
                            <div key={field.id}>
                                <TextInput
                                    name={`choices.${i}.label`}
                                    label={`Ответ ${i + 1}`}
                                    placeholder="Ответ или действие"
                                    required
                                />
                                <PointSelectField
                                    name={`choices.${i}.targetId`}
                                    label={`Переход ${i + 1}`}
                                    nodes={targets}
                                />
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`Убрать вариант ${i + 1}`}
                                    onClick={() => remove(i)}
                                >
                                    <Icon name="close" size={16} />
                                </Button>
                            </div>
                        ))}
                        {targets.length ? (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    append({ id: 0, sourceId: id, targetId: 0, label: '' })
                                }
                            >
                                <Icon name="plus" size={16} />
                                Добавить вариант
                            </Button>
                        ) : (
                            <p>Сохраните реплику и нажмите «+» рядом с ней, чтобы продолжить ветку.</p>
                        )}
                    </section>
                )}

                {form.formState.errors.root?.message && (
                    <p role="alert" className="text-sm text-negative">
                        {form.formState.errors.root.message}
                    </p>
                )}

                {node && (
                    <Button variant="danger" disabled={form.formState.isSubmitting} onClick={handleRemove}>
                        Удалить реплику
                    </Button>
                )}
                <FormActions
                    submitLabel={node ? 'Сохранить' : parent ? 'Создать ветку' : 'Создать реплику'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
