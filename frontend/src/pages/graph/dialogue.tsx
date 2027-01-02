import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '@/assets/icon';
import { Button } from '@/component/ui';
import { ConfirmModal, DialogueCanvas, Preview } from '@/component/widget';
import { DialogueModal, RedactorNodeModal, RedactorEdgeModal } from '@/component/widget/page/panel/dialogues';
import { useGetRequest, useDialogue } from '@/lib/hook';
import { toast_ } from '@/lib/func';
import { dialogueService } from '@/service';
import { useModal } from '@/store';
import type { DialogueGraph, DialoguePoint, DialogueEdge, DialogueDetails } from '@/model';

function Workspace({ initial, refresh }: { initial: DialogueGraph; refresh: () => void }) {
    const { graph, busy, conflict, save, move, remove } = useDialogue(initial);
    const { open } = useModal();
    const navigate = useNavigate();
    const disabled = busy || conflict;

    const handleRemove = () => {
        open(ConfirmModal, {
            title: `Удалить диалог «${graph.details.title}»?`,
            variant: 'danger',
            onConfirm: async () => {
                if (!(await remove())) return false;
                toast_('Диалог удалён');
                navigate('/dialogues', { replace: true });
                return true;
            },
        });
    };

    const handleDetails = () => {
        open(DialogueModal, {
            initial: graph.details,
            submit: (details: DialogueDetails) => save({ type: 'details', details }),
        });
    };

    const handleNode = useCallback((node?: DialoguePoint, parent?: DialoguePoint) => {
        open(RedactorNodeModal, { graph, node, parent, save });
    }, [graph, open, save]);

    const handleEdge = useCallback((edge?: DialogueEdge) => {
        open(RedactorEdgeModal, { graph, edge, save });
    }, [graph, open, save]);

    return (
        <main className="card-graph dialogue-workspace">
            <header className="graph-header">
                <Link className="graph-square" to="/dialogues" aria-label="Все диалоги">
                    <Icon name="back" />
                </Link>
                <h1 title={graph.details.title}>{graph.details.title}</h1>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Настройки диалога"
                    title="Настройки диалога"
                    icon={<Icon name="edit" />}
                    disabled={disabled}
                    onClick={handleDetails}
                />
                <div className="dialogue-tools">
                    {conflict ? (
                        <Button type="button" variant="primary" size="sm" onClick={refresh}>
                            <Icon name="refresh" />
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
                        icon={<Icon name="play" />}
                        onClick={() => open(Preview, { graph })}
                    >
                        Пройти
                    </Button>
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={
                            disabled ||
                            graph.nodes.length < 2 ||
                            graph.nodes.every((n) => n.kind === 2)
                        }
                        icon={<Icon name="link" size={16} />}
                        onClick={() => handleEdge()}
                    >
                        Связать
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={disabled}
                        icon={<Icon name="plus" />}
                        onClick={() => handleNode()}
                    >
                        Реплика
                    </Button>
                    <Button
                        variant="danger"
                        size="sm"
                        title="Удалить диалог"
                        aria-label="Удалить диалог"
                        disabled={disabled}
                        icon={<Icon name="trash" />}
                        onClick={handleRemove}
                    />
                </div>
            </header>

            <DialogueCanvas
                graph={graph}
                onNode={handleNode}
                onEdge={handleEdge}
                onMove={move}
                disabled={disabled}
            />
        </main>
    );
}

function Load({ id }: { id: number }) {
    const valid = Number.isInteger(id) && id > 0 && id <= 2147483647;
    const { result, loading, refetch, requestId } = useGetRequest({
        params: id,
        enabled: valid,
        fetch: dialogueService.get,
    });

    if (result) return <Workspace key={requestId} initial={result} refresh={refetch} />;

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
                            onClick={refetch}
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
