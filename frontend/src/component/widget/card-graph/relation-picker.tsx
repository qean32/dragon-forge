import { useState } from 'react';
import { useDebounce, useGetRequest } from '@/lib/hook';
import { relationError } from '@/lib/func/card-graph';
import type { Card } from '@/model';
import type { Graph, GraphMode } from '@/model/card-graph';
import { cardService } from '@/service';
import { GraphIcon } from './graph-icon';

interface Props {
    nodes: Graph;
    source: Card;
    mode: Exclude<GraphMode, { kind: 'explore' }>;
    onChoose: (id: number) => void;
}

const take = 12;

export function RelationPicker({ nodes, source, mode, onChoose }: Props) {
    const [query, setQuery] = useState('');
    const [skip, setSkip] = useState(0);
    const search = useDebounce(query.trim(), 250);
    const pending = query.trim() !== search;
    const { loading, error, result, refetch } = useGetRequest({
        params: { skip, take, search: search || null },
        fetch: cardService.list,
        enabled: !pending,
    });
    const saving = mode.kind === 'saving';
    return (
        <div className="graph-panel-body">
            <p>Выберите на холсте или в каталоге карточку для связи с «{source.name}».</p>
            <label className="graph-search">
                <GraphIcon name="search" size={17} />
                <input
                    type="search"
                    placeholder="Поиск по каталогу"
                    aria-label="Поиск по каталогу"
                    value={query}
                    disabled={saving}
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setSkip(0);
                    }}
                />
            </label>
            {saving && <p role="status">Сохраняем связь…</p>}
            {pending || loading ? (
                <p role="status">Загружаем каталог…</p>
            ) : error ? (
                <button className="graph-action" type="button" onClick={refetch}>
                    Повторить загрузку
                </button>
            ) : !result?.data?.length ? (
                <p role="status">Карточек не найдено</p>
            ) : (
                <>
                    <ul className="graph-results" aria-label="Карточки каталога">
                        {result.data.map((card) => {
                            const issue = relationError(nodes, source.id, card.id);
                            return (
                                <li key={card.id}>
                                    <button
                                        type="button"
                                        disabled={saving || !!issue}
                                        title={issue ?? undefined}
                                        onClick={() => onChoose(card.id)}
                                    >
                                        <span>
                                            {card.name}
                                            <small>
                                                {issue ||
                                                    card.subCategory?.name ||
                                                    card.category?.name ||
                                                    card.subtitle}
                                            </small>
                                        </span>
                                        <GraphIcon name={issue ? 'check' : 'plus'} size={18} />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    {result.total > take && (
                        <nav aria-label="Страницы каталога" className="graph-pages">
                            <button
                                className="graph-square"
                                type="button"
                                disabled={saving || !skip}
                                aria-label="Предыдущая страница"
                                onClick={() => setSkip(skip - take)}
                            >
                                <GraphIcon name="back" />
                            </button>
                            <span>
                                {skip / take + 1} / {Math.ceil(result.total / take)}
                            </span>
                            <button
                                className="graph-square"
                                type="button"
                                disabled={saving || skip + take >= result.total}
                                aria-label="Следующая страница"
                                onClick={() => setSkip(skip + take)}
                            >
                                <GraphIcon name="back" />
                            </button>
                        </nav>
                    )}
                </>
            )}
        </div>
    );
}
