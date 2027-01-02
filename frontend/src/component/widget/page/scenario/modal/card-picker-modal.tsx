import { useCallback, useMemo, useState } from 'react';
import { cardService } from '@/service';
import { useDebounce, useGetRequest } from '@/lib/hook';
import { Cover } from '@/component/ui/media';
import type { Card as CardModel, Chapter, ApplyScenario } from '@/model';
import { GraphIcon } from '@/component/widget/other/graph';
import { useModal } from '@/store';
import { FormSectionTitle, Button } from '@/component/ui';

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

    const existing = useMemo(
        () => new Set(chapter.cards?.map((c) => c.id)),
        [chapter.cards],
    );

    const handleClose = onClose ?? close;

    const handlePick = useCallback(
        (card: CardModel) => {
            apply({ type: 'attach', id: chapter.id, cardId: card.id });
            onConfirm?.(card);
            handleClose();
        },
        [apply, chapter.id, onConfirm, handleClose],
    );

    const handleQueryChange = useCallback((value: string) => {
        setQuery(value);
        setSkip(0);
    }, []);

    const totalPages = result ? Math.ceil(result.total / take) : 0;
    const currentPage = Math.floor(skip / take) + 1;

    return (
        <div className="flex flex-col gap-4">
            <FormSectionTitle>Поиск по каталогу</FormSectionTitle>

            <label className="flex flex-col gap-1.5">
                <input
                    type="search"
                    value={query}
                    placeholder="Название или подзаголовок"
                    onChange={(event) => handleQueryChange(event.target.value)}
                    className="w-full rounded-lg bg-dark-primary px-3 py-2 text-sm text-smoke outline-none placeholder:text-smoke-muted focus:ring-2 focus:ring-accent"
                />
            </label>

            {pending || loading ? (
                <p role="status" className="text-sm text-smoke-muted">
                    Загружаем карточки…
                </p>
            ) : error ? (
                <Button type="button" variant="secondary" size="sm" onClick={refetch}>
                    Повторить загрузку
                </Button>
            ) : !result?.data?.length ? (
                <p role="status" className="text-sm text-smoke-muted">
                    Карточки не найдены
                </p>
            ) : (
                <>
                    <ul className="flex flex-col gap-1.5">
                        {result.data.map((card) => {
                            const attached = existing.has(card.id);
                            return (
                                <li key={card.id}>
                                    <button
                                        type="button"
                                        disabled={attached}
                                        onClick={() => handlePick(card)}
                                        className="flex w-full items-center gap-3 rounded-lg bg-dark-primary px-2 py-1.5 text-left transition-colors hover:bg-dark-card disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        <div className="h-10 w-8 shrink-0 overflow-hidden rounded bg-dark-card">
                                            <Cover card={card} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm text-smoke">{card.name}</p>
                                            <p className="truncate text-xs text-smoke-muted">
                                                {card.subtitle || `#${card.id}`}
                                            </p>
                                        </div>
                                        {attached ? (
                                            <small className="shrink-0 text-xs text-smoke-muted">
                                                Прикреплена
                                            </small>
                                        ) : (
                                            <GraphIcon name="plus" />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>

                    {result.total > take && (
                        <nav
                            aria-label="Страницы каталога"
                            className="flex items-center justify-between gap-2"
                        >
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={!skip}
                                onClick={() => setSkip(skip - take)}
                            >
                                Назад
                            </Button>
                            <span className="text-sm text-smoke-muted">
                                {currentPage} / {totalPages}
                            </span>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={skip + take >= result.total}
                                onClick={() => setSkip(skip + take)}
                            >
                                Далее
                            </Button>
                        </nav>
                    )}
                </>
            )}
        </div>
    );
}
