import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    GraphIcon,
    DialogueIcon,
    DialogueCanvas
} from '@/component/widget';
import { Button } from '@/component/ui';
import { useGetRequest, useDialogue } from '@/lib/hook';
import { handleRequest } from '@/lib/func';
import { dialogueService } from '@/service';
import type { DialogueGraph } from '@/model';

function Workspace({ initial, refresh }: { initial: DialogueGraph; refresh: () => void }) {
    const { graph, error, onError, busy, conflict, open, close, save, move } =
        useDialogue(initial);
    const [removing, setRemoving] = useState(false);
    const navigate = useNavigate();

    const handleRemove = useCallback(async () => {
        setRemoving(true);
        await handleRequest({
            data: graph,
            fetch: dialogueService.remove,
            errcallback: onError,
            callback: () => navigate('/dialogues', { replace: true }),
        });
        setRemoving(false);
    }, [graph, onError, navigate]);

    const handleRefresh = useCallback(() => refresh(), [refresh]);

    const handleDetails = useCallback(() => open({ type: 'details' }), [open]);
    const handlePreview = useCallback(() => open({ type: 'preview' }), [open]);
    const handleCreateEdge = useCallback(() => open({ type: 'edge' }), [open]);
    const handleCreateNode = useCallback(() => open({ type: 'node' }), [open]);

    const handleDetailsSubmit = useCallback(
        (details: DialogueGraph['details']) => save({ type: 'details', details }),
        [save],
    );

    const props = { error, busy: busy || removing, close, conflict };
    console.log(props, handleRemove, handleDetailsSubmit)

    return (
        <main className="card-graph dialogue-workspace">
            <header className="graph-header">
                <Link className="graph-square" to="/dialogues" aria-label="Все диалоги">
                    <GraphIcon name="back" />
                </Link>
                <h1 title={graph.details.title}>{graph.details.title}</h1>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Настройки диалога"
                    title="Настройки диалога"
                    icon={<DialogueIcon name="edit" />}
                    onClick={handleDetails}
                />
                <div className="dialogue-tools">
                    {conflict ? (
                        <Button type="button" variant="primary" size="sm" onClick={handleRefresh}>
                            <DialogueIcon name="refresh" />
                            Обновить граф
                        </Button>
                    ) : (
                        <span role="status">
                            {busy ? 'Сохранение…' : graph.nodes.length + ' репл.'}
                        </span>
                    )}
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={!graph.nodes.length}
                        icon={<DialogueIcon name="play" />}
                        onClick={handlePreview}
                    >
                        Пройти
                    </Button>
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={
                            busy ||
                            conflict ||
                            graph.nodes.length < 2 ||
                            graph.nodes.every((n) => n.kind === 2)
                        }
                        icon={<GraphIcon name="link" size={16} />}
                        onClick={handleCreateEdge}
                    >
                        Связать
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={busy || conflict}
                        icon={<GraphIcon name="plus" />}
                        onClick={handleCreateNode}
                    >
                        Реплика
                    </Button>
                </div>
            </header>

            <DialogueCanvas graph={graph} open={open} onMove={move} />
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

    const handleRefetch = useCallback(() => refetch(), [refetch]);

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
                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={handleRefetch}
                        >
                            Повторить загрузку
                        </Button>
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
