import { useState, useRef, useLayoutEffect } from 'react';
import type { DialogueGraph } from '@/model';
import { speakers } from '@/lib/func/utils';
import { Button } from '@/component/ui';

export function Preview({ graph, close }: { graph: DialogueGraph; close: () => void }) {
    const [id, setId] = useState(graph.startId);
    const heading = useRef<HTMLHeadingElement>(null);

    useLayoutEffect(() => {
        heading.current?.focus();
    }, [id]);

    const node = graph.nodes.find((n) => n.id === id);

    return (
        <section className="dialogue-preview" aria-live="polite">
            <header className="flex items-center justify-between gap-2">
                <h2>Прохождение диалога</h2>
                <Button type="button" variant="ghost" size="sm" onClick={close}>
                    Закрыть
                </Button>
            </header>

            {node && (
                <>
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
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => setId(e.targetId)}
                                    >
                                        {e.label}
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>У этой реплики пока нет продолжения.</p>
                    )}
                </>
            )}

            <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setId(graph.startId)}
            >
                Начать заново
            </Button>
        </section>
    );
}
