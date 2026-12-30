import { useState } from 'react';
import { choiceIssue } from '@/lib/func/dialogue';
import type { DialogueEdge } from '@/model';
import type { DialoguePoint } from '@/model/dialogue';
import { EditorDialog, type GraphFormProps } from './editor-dialog';

interface TargetProps {
    nodes: DialoguePoint[];
    value: number;
    change: (id: number) => void;
    label: string;
}

export function PointSelect({ nodes, value, change, label }: TargetProps) {
    return (
        <select
            required
            aria-label={label}
            value={value || ''}
            onChange={(e) => change(Number(e.target.value))}
        >
            <option value="" disabled>
                Выберите реплику
            </option>
            {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                    #{n.id} · {n.text.slice(0, 68)}
                </option>
            ))}
        </select>
    );
}

export function EdgeForm({ graph, save, edge, ...props }: GraphFormProps & { edge?: DialogueEdge }) {
    const sources = graph.nodes.filter((n) => n.kind === 1);
    const [sourceId, setSource] = useState(edge?.sourceId ?? sources[0]?.id ?? 0);
    const [targetId, setTarget] = useState(edge?.targetId ?? 0);
    const [label, setLabel] = useState(edge?.label ?? '');
    const [issue, setIssue] = useState('');
    const source = sources.find((n) => n.id === sourceId);
    function submit() {
        if (!source) return;
        const item = { id: edge?.id ?? 0, sourceId, targetId, label };
        const message = choiceIssue(
            [...source.choices.filter((e) => e.id !== edge?.id), item],
            sourceId,
            graph.nodes,
        );
        setIssue(message);
        if (!message) void save({ type: 'edge', edge: item });
    }
    return (
        <EditorDialog
            {...props}
            title={edge ? 'Изменить переход' : 'Новый переход'}
            error={issue || props.error}
            submit={submit}
            remove={edge ? () => save({ type: 'removeEdge', id: edge.id }) : undefined}
            warning="Переход будет удалён. Обе реплики останутся в графе."
        >
            <label>
                Откуда
                {edge ? (
                    <span>
                        #{sourceId} · {source?.text}
                    </span>
                ) : (
                    <PointSelect
                        nodes={sources}
                        value={sourceId}
                        change={(id) => {
                            setSource(id);
                            setTarget(0);
                        }}
                        label="Откуда"
                    />
                )}
            </label>
            <label>
                Вариант ответа или действие
                <input required value={label} onChange={(e) => setLabel(e.target.value)} />
            </label>
            <label>
                Куда
                <PointSelect
                    nodes={graph.nodes.filter((n) => n.id !== sourceId)}
                    value={targetId}
                    change={setTarget}
                    label="Куда"
                />
            </label>
        </EditorDialog>
    );
}
