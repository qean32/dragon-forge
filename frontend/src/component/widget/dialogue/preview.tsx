import { useState, useRef, useLayoutEffect } from 'react';
import { speakers } from '@/lib/func/dialogue';
import type { DialogueGraph } from '@/model/dialogue';
import { EditorDialog } from './editor-dialog';

export function Preview({ graph, close }: { graph: DialogueGraph; close: () => void }) {
    const [id, setId] = useState(graph.startId);
    const heading = useRef<HTMLHeadingElement>(null);
    useLayoutEffect(() => {
        heading.current?.focus();
    }, [id]);
    const node = graph.nodes.find((n) => n.id === id);
    return (
        <EditorDialog title="Прохождение диалога" busy={false} close={close}>
            {node && (
                <section className="dialogue-preview" aria-live="polite">
                    <h3 ref={heading} tabIndex={-1}>
                        {speakers[node.speaker]} · #{node.id}
                    </h3>
                    <p>{node.text}</p>
                    {node.kind === 2 ? (
                        <>
                            <h3>Итог диалога</h3>
                            <p>{node.outcome}</p>
                        </>
                    ) : node.choices.length ? (
                        <ul>
                            {node.choices.map((e) => (
                                <li key={e.id}>
                                    <button
                                        type="button"
                                        className="graph-square"
                                        onClick={() => setId(e.targetId)}
                                    >
                                        {e.label}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>У этой реплики пока нет продолжения.</p>
                    )}
                </section>
            )}
            <button type="button" className="graph-square" onClick={() => setId(graph.startId)}>
                Начать заново
            </button>
        </EditorDialog>
    );
}
