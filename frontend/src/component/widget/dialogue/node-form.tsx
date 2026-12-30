import { useState } from 'react';
import type { DialogueEdge } from '@/model';
import type { DialoguePoint, Speaker } from '@/model/dialogue';
import { choiceIssue, nextPosition, speakers } from '@/lib/func/dialogue';
import { GraphIcon } from '../card-graph/graph-icon';
import { EditorDialog, type GraphFormProps } from './editor-dialog';
import { PointSelect } from './edge-form';

interface Props extends GraphFormProps {
    node?: DialoguePoint;
    parent?: DialoguePoint;
}

export function NodeForm({ graph, save, node, parent, ...props }: Props) {
    const id = node?.id ?? 0;
    const [speaker, setSpeaker] = useState<Speaker>(node?.speaker ?? (parent?.speaker === 2 ? 1 : 2));
    const [text, setText] = useState(node?.text ?? '');
    const [label, setLabel] = useState('');
    const [terminal, setTerminal] = useState(node?.kind === 2);
    const [outcome, setOutcome] = useState(node?.outcome ?? '');
    const [choices, setChoices] = useState<DialogueEdge[]>(node?.choices ?? []);
    const isStart = !graph.nodes.length || graph.startId === id;
    const [start, setStart] = useState(isStart);
    const [issue, setIssue] = useState('');
    const targets = graph.nodes.filter((n) => n.id !== id);
    function modify(index: number, patch: Partial<DialogueEdge>) {
        setChoices((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
    }
    function submit() {
        if (!text.trim()) return setIssue('Введите текст реплики');
        if (
            parent &&
            (!label.trim() ||
                parent.choices.some((c) => c.label.toLowerCase() === label.trim().toLowerCase()))
        )
            return setIssue('Введите уникальный вариант для исходной реплики');
        if (terminal && !outcome.trim()) return setIssue('Опишите итог ветки');
        const message = terminal ? '' : choiceIssue(choices, id, graph.nodes);
        if (message) return setIssue(message);
        setIssue('');
        const position = node ? { x: node.x, y: node.y } : nextPosition(graph.nodes, parent);
        const base = { ...position, id, text, speaker };
        const point: DialoguePoint = terminal
            ? { ...base, kind: 2, outcome, choices: [] }
            : { ...base, kind: 1, outcome: '', choices };
        if (node) void save({ type: 'edit', node: point, start });
        else void save({ type: 'create', node: point, parentId: parent?.id ?? 0, label, start });
    }
    return (
        <EditorDialog
            {...props}
            title={node ? 'Реплика №' + id : parent ? 'Новая ветка' : 'Новая реплика'}
            error={issue || props.error}
            submit={submit}
            remove={node ? () => save({ type: 'removeNode', id }) : undefined}
            warning={
                'Реплика и все её переходы будут удалены. Другие реплики сохранятся.' +
                (isStart && graph.nodes.length > 1 ? ' Стартом станет первая из оставшихся реплик.' : '')
            }
        >
            {parent && (
                <label>
                    Вариант ответа от №{parent.id}
                    <input
                        required
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        placeholder="Например, показать пропуск"
                    />
                </label>
            )}
            <div className="dialogue-pair">
                <label>
                    Говорящий
                    <select
                        value={speaker}
                        onChange={(e) =>
                            setSpeaker(e.target.value === '1' ? 1 : e.target.value === '2' ? 2 : 0)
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
                        value={terminal ? 'end' : 'line'}
                        onChange={(e) => {
                            setTerminal(e.target.value === 'end');
                            setIssue('');
                        }}
                    >
                        <option value="line">Обычная</option>
                        <option value="end">Финальная</option>
                    </select>
                </label>
            </div>
            <label>
                Текст реплики
                <textarea
                    required
                    rows={3}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Что говорит персонаж?"
                />
            </label>
            <label className="dialogue-tick">
                <input
                    type="checkbox"
                    checked={start}
                    disabled={isStart}
                    onChange={(e) => setStart(e.target.checked)}
                />
                Начало диалога
            </label>
            {terminal ? (
                <label>
                    Итог диалога
                    <textarea
                        required
                        rows={3}
                        value={outcome}
                        onChange={(e) => setOutcome(e.target.value)}
                        placeholder="Последствия, награды, флаги сюжета"
                    />
                    {!!node?.choices.length && (
                        <strong>При сохранении исходящие переходы будут удалены.</strong>
                    )}
                </label>
            ) : (
                <section className="dialogue-choices">
                    <h3>Варианты ответа</h3>
                    {choices.map((choice, i) => (
                        <div key={i}>
                            <input
                                aria-label={'Ответ ' + (i + 1)}
                                required
                                value={choice.label}
                                placeholder="Ответ или действие"
                                onChange={(e) => modify(i, { label: e.target.value })}
                            />
                            <PointSelect
                                nodes={targets}
                                value={choice.targetId}
                                label={'Переход ' + (i + 1)}
                                change={(targetId) => modify(i, { targetId })}
                            />
                            <button
                                type="button"
                                className="graph-square"
                                aria-label={'Убрать вариант ' + (i + 1)}
                                onClick={() => setChoices((rows) => rows.filter((_, index) => index !== i))}
                            >
                                <GraphIcon name="close" size={16} />
                            </button>
                        </div>
                    ))}
                    {targets.length ? (
                        <button
                            type="button"
                            className="graph-square"
                            onClick={() =>
                                setChoices((rows) => [
                                    ...rows,
                                    { id: 0, sourceId: id, targetId: 0, label: '' },
                                ])
                            }
                        >
                            <GraphIcon name="plus" size={16} />
                            Добавить вариант
                        </button>
                    ) : (
                        <p>Сохраните реплику и нажмите «+» рядом с ней, чтобы продолжить ветку.</p>
                    )}
                </section>
            )}
        </EditorDialog>
    );
}
