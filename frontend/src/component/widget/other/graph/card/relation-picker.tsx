import { useState } from 'react';
import { Icon } from '@/assets/icon';
import { DynamicPagination } from '@/component/main';
import { ControlledSearch } from '@/component/ui';
import { ErrorNotification } from '@/component/widget/notification';
import { SkeletonLine } from '@/component/widget/skeleton';
import { relationError } from '@/lib/func';
import type { Card, Graph, GraphMode } from '@/model';
import { cardService, type CardFilters } from '@/service';

interface Props {
    nodes: Graph;
    source: Card;
    mode: Exclude<GraphMode, { kind: 'explore' }>;
    onChoose: (id: number) => void;
}

export function RelationPicker({ nodes, source, mode, onChoose }: Props) {
    const [search, setSearch] = useState('');
    const saving = mode.kind === 'saving';

    return (
        <div className="graph-panel-body">
            <p>Выберите на холсте или в каталоге карточку для связи с «{source.name}».</p>
            <ControlledSearch
                value={search}
                setValue={setSearch}
                debounceMs={250}
                disabled={saving}
                placeholder="Поиск по каталогу"
            />
            {saving && <p role="status">Сохраняем связь…</p>}
            <DynamicPagination<Card, CardFilters>
                fetchFn={cardService.list}
                param={{ take: 12, search: search.trim() || null }}
                className="graph-results"
                Loading={SkeletonLine}
                ErrorNotification={({ onRetry }) => (
                    <ErrorNotification message="Не удалось загрузить каталог" onRetry={onRetry} />
                )}
                renderItem={(card) => {
                    const issue = relationError(nodes, source.id, card.id);
                    return (
                        <button
                            type="button"
                            disabled={saving || !!issue}
                            title={issue ?? undefined}
                            onClick={() => onChoose(card.id)}
                        >
                            <span>
                                {card.name}
                                <small>
                                    {issue || card.subCategory?.name || card.category?.name || card.subtitle}
                                </small>
                            </span>
                            <Icon name={issue ? 'check' : 'plus'} size={18} />
                        </button>
                    );
                }}
            />
        </div>
    );
}
