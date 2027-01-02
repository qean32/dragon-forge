import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Button, Cover } from '@/component/ui';
import type { CardLink, Chapter } from '@/model';
import { Icon } from '@/assets/icon';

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
    onAttach: () => void;
    onDetach: (card: CardLink) => void;
}

export const ChapterCards = memo(function ChapterCards({
    chapter,
    disabled,
    onAttach,
    onDetach,
}: Props) {
    return (
        <aside id="chapter-cards" aria-labelledby="chapter-cards-heading">
            <h2 id="chapter-cards-heading">Карточки главы</h2>

            <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={disabled}
                icon={<Icon name="clip" />}
                onClick={onAttach}
            >
                Прикрепить
            </Button>

            {!!chapter.cards?.length ? (
                <ul>
                    {chapter.cards.map((card) => (
                        <li key={card.id}>
                            <Link to={'/card/' + card.id} title={card.name}>
                                <CardCaption card={card} />
                            </Link>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                title="Открепить"
                                disabled={disabled}
                                aria-label={'Открепить ' + card.name}
                                onClick={() => onDetach(card)}
                                icon={<Icon name="close" size={15} />}
                            />
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Здесь появятся персонажи, места и предметы, которые вы выберете из каталога.</p>
            )}
        </aside>
    );
});
