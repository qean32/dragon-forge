import { useState } from 'react';
import { cardService } from '@/service';
import { useDebounce, useGetRequest } from '@/lib/hook';
import { Cover } from '@/component/ui';
import type { Card as CardModel, Chapter, ApplyScenario } from '@/model';
import { GraphIcon } from '@/component/widget/other/graph';
import { useModal } from '@/store';

function CardCaption({ card }: { card: CardModel }) {
    return (
        <>
            <span className="story-cover">
                <Cover card={card} />
            </span>
            <span className="story-caption">
                <strong>{card.name}</strong>
                <small>{card.subtitle || '№' + card.id}</small>
            </span>
        </>
    );
}

const take = 10;

interface Props {
    chapter: Chapter;
    apply: ApplyScenario;
    onClose?: () => void;
    onConfirm?: (card: CardModel) => void;
}

export function CardPickerModal({ chapter, apply, onClose, onConfirm }: Props) {
    const { close } = useModal();
    const [query, setQuery] = useState('');
    const [skip, setSkip] = useState(0);
    const search = useDebounce(query.trim(), 250);
    const pending = search !== query.trim();
    const { result, error, loading, refetch } = useGetRequest({
        fetch: cardService.list,
        params: { skip, take, search: search || null },
        enabled: !pending,
    });
    const existing = new Set(chapter.cards?.map((c) => c.id));

    const handleClose = onClose ?? close;

    const handlePick = (card: CardModel) => {
        apply({ type: 'attach', id: chapter.id, cardId: card.id });
        onConfirm?.(card);
        handleClose();
    };

    return (
        <div>
            <label>
                Поиск по каталогу
                <input
                    type="search"
                    value={query}
                    placeholder="Название или подзаголовок"
                    onChange={(event) => {
                        setQuery(event.target.value);
                        setSkip(0);
                    }}
                />
            </label>
            {pending || loading ? (
                <p role="status">Загружаем карточки…</p>
            ) : error ? (
                <button type="button" className="graph-square" onClick={refetch}>
                    Повторить загрузку
                </button>
            ) : !result?.data?.length ? (
                <p role="status">Карточки не найдены</p>
            ) : (
                <>
                    <ul className="story-catalog">
                        {result.data.map((card) => {
                            const attached = existing.has(card.id);
                            return (
                                <li key={card.id}>
                                    <button
                                        type="button"
                                        disabled={attached}
                                        onClick={() => handlePick(card)}
                                    >
                                        <CardCaption card={card} />
                                        {attached ? <small>Прикреплена</small> : <GraphIcon name="plus" />}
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
                                disabled={!skip}
                                onClick={() => setSkip(skip - take)}
                            >
                                Назад
                            </button>
                            {skip / take + 1} / {Math.ceil(result.total / take)}
                            <button
                                className="graph-square"
                                type="button"
                                disabled={skip + take >= result.total}
                                onClick={() => setSkip(skip + take)}
                            >
                                Далее
                            </button>
                        </nav>
                    )}
                </>
            )}
        </div>
    );
}
