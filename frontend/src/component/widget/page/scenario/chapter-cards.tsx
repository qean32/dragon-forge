import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { cardService } from '@/service';
import { useDebounce, useGetRequest } from '@/lib/hook';
import { Cover } from '@/component/ui/illustration';
import type { Chapter, CardLink } from '@/model';
import type { ApplyScenario, ScenarioModal } from '@/model/scenario';
import { EditorDialog, type FormProps } from '../dialogue/editor-dialog';
import { GraphIcon } from '../card-graph/graph-icon';
import { ScenarioIcon } from './scenario-icon';

function CardCaption({ card }: { card: CardLink }) {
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

interface Props {
    chapter: Chapter;
    disabled: boolean;
    open: (dialog: ScenarioModal) => void;
}
export const ChapterCards = memo(function ChapterCards({ chapter, disabled, open }: Props) {
    return (
        <aside id="chapter-cards" aria-labelledby="chapter-cards-heading">
            <h2 id="chapter-cards-heading">Карточки главы</h2>
            <button
                type="button"
                className="graph-square"
                disabled={disabled}
                onClick={() => open({ type: 'attach' })}
            >
                <ScenarioIcon name="clip" />
                Прикрепить
            </button>
            {!!chapter.cards?.length ? (
                <ul>
                    {chapter.cards.map((card) => (
                        <li key={card.id}>
                            <Link to={'/card/' + card.id} title={card.name}>
                                <CardCaption card={card} />
                            </Link>
                            <button
                                type="button"
                                title="Открепить"
                                disabled={disabled}
                                aria-label={'Открепить ' + card.name}
                                onClick={() => open({ type: 'detach', card })}
                            >
                                <GraphIcon name="close" size={15} />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Здесь появятся персонажи, места и предметы, которые вы выберете из каталога.</p>
            )}
        </aside>
    );
});

const take = 10;
export function CardPicker({
    chapter,
    apply,
    ...props
}: FormProps & { chapter: Chapter; apply: ApplyScenario }) {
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
    return (
        <EditorDialog title="Прикрепить карточку" {...props}>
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
                                        onClick={() =>
                                            apply({ type: 'attach', id: chapter.id, cardId: card.id })
                                        }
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
        </EditorDialog>
    );
}
