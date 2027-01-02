import { FormProvider, useFieldArray } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { type DialoguePoint, type DialogueGraph, NodeFormSchema, NodeFormSchemaType } from '@/model';
import { useMyForm } from '@/lib/hook';
import { choiceIssue, nextPosition, speakers } from '@/lib/func/utils';
import { Icon } from '@/assets/icon';
import { PointSelectField } from '../point-select-field';

interface Props {
    graph: DialogueGraph;
    node?: DialoguePoint;
    parent?: DialoguePoint;
    onClose: () => void;
    onSuccess?: () => void;
    save: (action:
        | { type: 'edit'; node: DialoguePoint; start: boolean }
        | { type: 'create'; node: DialoguePoint; parentId: number; label: string; start: boolean }
        | { type: 'removeNode'; id: number }
    ) => Promise<void> | void;
}

export const NodeForm = ({ graph, node, parent, onClose, onSuccess, save }: Props) => {
    const id = node?.id ?? 0;
    const isStart = !graph.nodes.length || graph.startId === id;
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
        submitCallBack: async (data: NodeFormSchemaType) => {
            const terminal = data.kind === 2;

            if (!data.text.trim()) {
                form.setError('text', { message: 'Введите текст реплики' });
                return;
            }
            if (parent && !data.label.trim()) {
                form.setError('label', { message: 'Введите вариант ответа' });
                return;
            }
            if (
                parent &&
                parent.choices.some(
                    (c) => c.label.toLowerCase() === data.label.trim().toLowerCase(),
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

            const position =
                node && data.x !== 0 && data.y !== 0
                    ? { x: data.x, y: data.y }
                    : nextPosition(graph.nodes, parent);
            const base = { ...position, id: data.id, text: data.text, speaker: data.speaker };

            const point: DialoguePoint = terminal
                ? { ...base, kind: 2, outcome: data.outcome, choices: [] }
                : { ...base, kind: 1, outcome: '', choices: data.choices };

            if (node) {
                await save({ type: 'edit', node: point, start: data.start ?? false });
            } else {
                await save({
                    type: 'create',
                    node: point,
                    parentId: parent?.id ?? 0,
                    label: data.label.trim(),
                    start: data.start ?? false,
                });
            }
            onSuccess?.();
        },
    });

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'choices',
    });

    const kind = form.watch('kind');

    const handleRemove = async () => {
        if (!node) return;
        await save({ type: 'removeNode', id });
        onSuccess?.();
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

                <div className="dialogue-pair">
                    <label>
                        Говорящий
                        <select
                            value={form.watch('speaker')}
                            onChange={(e) =>
                                form.setValue(
                                    'speaker',
                                    e.target.value === '1' ? 1 : e.target.value === '2' ? 2 : 0,
                                )
                            }
                        >
                            {speakers.map((name, i) => (
                                <option key={i} value={i}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Тип точки
                        <select
                            value={kind === 2 ? 'end' : 'line'}
                            onChange={(e) => {
                                form.setValue('kind', e.target.value === 'end' ? 2 : 1);
                                form.clearErrors('root');
                            }}
                        >
                            <option value="line">Обычная</option>
                            <option value="end">Финальная</option>
                        </select>
                    </label>
                </div>

                <TextInput
                    name="text"
                    label="Текст реплики"
                    placeholder="Что говорит персонаж?"
                    required
                />

                <label className="dialogue-tick">
                    <input
                        type="checkbox"
                        checked={form.watch('start') ?? false}
                        disabled={isStart}
                        onChange={(e) => form.setValue('start', e.target.checked)}
                    />
                    Начало диалога
                </label>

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
                                <button
                                    type="button"
                                    className="graph-square"
                                    aria-label={`Убрать вариант ${i + 1}`}
                                    onClick={() => remove(i)}
                                >
                                    <Icon name="close" size={16} />
                                </button>
                            </div>
                        ))}
                        {targets.length ? (
                            <button
                                type="button"
                                className="graph-square"
                                onClick={() =>
                                    append({ id: 0, sourceId: id, targetId: 0, label: '' })
                                }
                            >
                                <Icon name="plus" size={16} />
                                Добавить вариант
                            </button>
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

                <FormActions
                    submitLabel={node ? 'Сохранить' : parent ? 'Создать ветку' : 'Создать реплику'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                    onConfirm={node ? handleRemove : undefined}
                />
            </form>
        </FormProvider>
    );
};
