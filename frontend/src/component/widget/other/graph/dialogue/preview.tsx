import { useId, useState, useRef, useLayoutEffect } from 'react';
import type { DialogueGraph } from '@/model';
import { speakers } from '@/lib/func/utils';
import { DialogShell } from '@/component/main';
import { Button } from '@/component/ui';

export function Preview({ graph, onClose }: { graph: DialogueGraph; onClose: () => void }) {
    const [id, setId] = useState(graph.startId);
    const heading = useRef<HTMLHeadingElement>(null);

    useLayoutEffect(() => {
        heading.current?.focus();
    }, [id]);

    const node = graph.nodes.find((n) => n.id === id);

    return (
        <DialogShell titleId={useId()} title="Прохождение диалога" onClose={onClose}>
            <section className="dialogue-preview" aria-live="polite">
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
        </DialogShell>
    );
}
