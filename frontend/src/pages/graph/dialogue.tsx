import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { GraphIcon } from '@/component/widget/card-graph/graph-icon';
import { DialogueIcon } from '@/component/widget/dialogue/dialogue-icon';
import { DialogueCanvas } from '@/component/widget/dialogue/dialogue-canvas';
import { DetailsForm } from '@/component/widget/dialogue/details-form';
import { NodeForm } from '@/component/widget/dialogue/node-form';
import { EdgeForm } from '@/component/widget/dialogue/edge-form';
import { Preview } from '@/component/widget/dialogue/preview';
import { useGetRequest } from '@/lib/hook';
import { useDialogue } from '@/lib/hook/use-dialogue';
import { handleRequest } from '@/lib/func';
import { dialogueService } from '@/service/dialogue.service';
import type { DialogueGraph } from '@/model/dialogue';

function Workspace({ initial, refresh }: { initial: DialogueGraph; refresh: () => void }) {
    const { graph, error, onError, editor, busy, conflict, open, close, save, move } = useDialogue(initial);
    const [removing, setRemoving] = useState(false);
    const navigate = useNavigate();
    async function remove() {
        setRemoving(true);
        await handleRequest({
            data: graph,
            fetch: dialogueService.remove,
            errcallback: onError,
            callback: () => navigate('/dialogues', { replace: true }),
        });
        setRemoving(false);
    }
    const props = { error, busy: busy || removing, close, conflict };
    return (
        <main className="card-graph dialogue-workspace">
            <header className="graph-header">
                <Link className="graph-square" to="/dialogues" aria-label="Все диалоги">
                    <GraphIcon name="back" />
                </Link>
                <h1 title={graph.details.title}>{graph.details.title}</h1>
                <button
                    type="button"
                    className="graph-square"
                    aria-label="Настройки диалога"
                    title="Настройки диалога"
                    onClick={() => open({ type: 'details' })}
                >
                    <DialogueIcon name="edit" />
                </button>
                <div className="dialogue-tools">
                    {conflict ? (
                        <button className="graph-square" onClick={refresh}>
                            <DialogueIcon name="refresh" />
                            Обновить граф
                        </button>
                    ) : (
                        <span role="status">{busy ? 'Сохранение…' : graph.nodes.length + ' репл.'}</span>
                    )}
                    <button
                        type="button"
                        className="graph-square"
                        disabled={!graph.nodes.length}
                        onClick={() => open({ type: 'preview' })}
                    >
                        <DialogueIcon name="play" />
                        Пройти
                    </button>
                    <button
                        type="button"
                        className="graph-square"
                        disabled={
                            busy ||
                            conflict ||
                            graph.nodes.length < 2 ||
                            graph.nodes.every((n) => n.kind === 2)
                        }
                        onClick={() => open({ type: 'edge' })}
                    >
                        <GraphIcon name="link" size={16} />
                        Связать
                    </button>
                    <button
                        type="button"
                        className="graph-action"
                        disabled={busy || conflict}
                        onClick={() => open({ type: 'node' })}
                    >
                        <GraphIcon name="plus" />
                        Реплика
                    </button>
                </div>
            </header>
            <DialogueCanvas graph={graph} open={open} onMove={move} />
            {editor?.type === 'details' && (
                <DetailsForm
                    {...props}
                    initial={graph.details}
                    submit={(details) => save({ type: 'details', details })}
                    remove={remove}
                />
            )}
            {editor?.type === 'node' && (
                <NodeForm graph={graph} save={save} {...props} node={editor.node} parent={editor.parent} />
            )}
            {editor?.type === 'edge' && <EdgeForm graph={graph} save={save} {...props} edge={editor.edge} />}
            {editor?.type === 'preview' && <Preview graph={graph} close={close} />}
        </main>
    );
}

function Load({ id }: { id: number }) {
    const valid = Number.isInteger(id) && id > 0 && id <= 2147483647;
    const { result, loading, refetch } = useGetRequest({
        params: id,
        enabled: valid,
        fetch: dialogueService.get,
    });
    if (result) return <Workspace key={result.revision} initial={result} refresh={refetch} />;
    return (
        <main className="dialogue-list">
            <h1>Диалог</h1>
            {loading ? (
                <p role="status">Загружаем граф…</p>
            ) : (
                <>
                    <p role="alert">Диалог недоступен</p>
                    {valid && (
                        <button type="button" className="graph-action" onClick={refetch}>
                            Повторить загрузку
                        </button>
                    )}
                    <Link to="/dialogues">Все диалоги</Link>
                </>
            )}
        </main>
    );
}

export default function Dialogue() {
    const { id } = useParams();
    return <Load key={id} id={Number(id)} />;
}
