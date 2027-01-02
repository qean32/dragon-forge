import { useId, useMemo, useState } from 'react';
import { DialogShell, DynamicPagination } from '@/component/main';
import { ControlledSearch, SelectCard } from '@/component/ui';
import { CatalogLoading, ErrorNotification } from '@/component/widget';
import { useBoolean } from '@/lib/hook';
import type { Card, Chapter, ApplyScenario } from '@/model';
import { cardService, type CardFilters } from '@/service';

interface Props {
    chapter: Chapter;
    apply: ApplyScenario;
    onClose: () => void;
}

export function CardPickerModal({ chapter, apply, onClose }: Props) {
    const [search, setSearch] = useState('');
    const { boolean: saving, on, off } = useBoolean();
    const attached = useMemo(() => new Set(chapter.cards?.map((card) => card.id)), [chapter.cards]);

    const handlePick = async (card: Card) => {
        if (saving || attached.has(card.id)) return;
        on();
        try {
            if (await apply({ type: 'attach', id: chapter.id, cardId: card.id })) onClose();
        } finally {
            off();
        }
    };

    return (
        <DialogShell titleId={useId()} title="Прикрепить карточку" onClose={onClose}>
            <ControlledSearch
                value={search}
                setValue={setSearch}
                debounceMs={250}
                disabled={saving}
                placeholder="Поиск по названию или подзаголовку"
            />
            <div className="min-h-0 flex-1 overflow-y-auto">
                <DynamicPagination<Card, CardFilters>
                    fetchFn={cardService.list}
                    param={{ take: 12, search: search.trim() || null }}
                    className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                    Loading={CatalogLoading}
                    ErrorNotification={({ onRetry }) => (
                        <ErrorNotification message="Не удалось загрузить карточки" onRetry={onRetry} />
                    )}
                    renderItem={(card) => (
                        <SelectCard
                            data={card}
                            selected={attached.has(card.id)}
                            disabled={saving || attached.has(card.id)}
                            onToggle={handlePick}
                        />
                    )}
                />
            </div>
        </DialogShell>
    );
}
