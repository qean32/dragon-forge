import { Link, useParams } from 'react-router-dom';
import { GraphCanvas } from '@/component/widget/card-graph/graph-canvas';
import { GraphIcon } from '@/component/widget/card-graph/graph-icon';
import { GraphPanel } from '@/component/widget/card-graph/graph-panel';
import { CardDetails } from '@/component/widget/card-graph/card-details';
import { RelationPicker } from '@/component/widget/card-graph/relation-picker';
import { useGetRequest } from '@/lib/hook';
import { useCardGraph } from '@/lib/hook/use-card-graph';
import { cardService } from '@/service';
import { useUserStore } from '@/store';
import type { Card } from '@/model';

function Workspace({ root }: { root: Card }) {
    const signedIn = useUserStore((state) => !!state.user);
    const { nodes, focus, selected, details, mode, error, refetch, move, choose, connect, close } =
        useCardGraph(root);
    const picking = mode.kind !== 'explore';
    const saving = mode.kind === 'saving';
    return (
        <main className="card-graph">
            <header className="graph-header">
                <Link
                    to={'/card/' + root.id}
                    className="graph-square"
                    aria-label="Вернуться к исходной карточке"
                >
                    <GraphIcon name="back" />
                </Link>
                <h1>Карта связей</h1>
                <span className="graph-origin" title={root.name}>
                    {root.name}
                </span>
                {signedIn ? (
                    <button
                        className="graph-action"
                        type="button"
                        disabled={saving || !selected.expanded}
                        onClick={picking ? close : connect}
                    >
                        <GraphIcon name={picking ? 'close' : 'link'} size={17} />
                        {picking ? 'Отмена' : 'Связать'}
                    </button>
                ) : (
                    <Link className="graph-action" to="/auth">
                        Войти
                    </Link>
                )}
            </header>
            <section className="graph-workspace" aria-label="Связи карточек">
                <GraphCanvas
                    nodes={nodes}
                    focus={focus}
                    connecting={picking}
                    onMove={move}
                    onChoose={choose}
                />
                <p id="graph-controls" className="graph-hint">
                    Тяните фон для перемещения · Колесо для масштаба
                </p>
                {(details || picking) && (
                    <GraphPanel
                        title={picking ? 'Новая связь' : selected.card.name}
                        picking={picking}
                        saving={saving}
                        onClose={close}
                    >
                        {picking ? (
                            <RelationPicker
                                source={selected.card}
                                nodes={nodes}
                                mode={mode}
                                onChoose={choose}
                            />
                        ) : (
                            <CardDetails
                                key={focus}
                                card={selected.card}
                                expanded={selected.expanded}
                                error={error}
                                retry={refetch}
                            />
                        )}
                    </GraphPanel>
                )}
            </section>
        </main>
    );
}

function LoadGraph({ id }: { id: number }) {
    const valid = Number.isSafeInteger(id) && id > 0 && id <= 2147483647;
    const { loading, result, refetch } = useGetRequest({
        fetch: cardService.get,
        params: id,
        enabled: valid,
    });
    if (result) return <Workspace root={result} />;
    return (
        <main className="ml-16 flex min-h-dvh flex-col items-center justify-center gap-4">
            <h1>Карта связей</h1>
            {loading ? (
                <p role="status">Загружаем карточки…</p>
            ) : (
                <>
                    <p role="alert">Не удалось открыть карточку</p>
                    {valid && (
                        <button className="graph-action" type="button" onClick={refetch}>
                            Повторить загрузку
                        </button>
                    )}
                    <Link to="/catalog">В каталог</Link>
                </>
            )}
        </main>
    );
}

export default function CardGraph() {
    const { id } = useParams();
    return <LoadGraph key={id} id={Number(id)} />;
}
