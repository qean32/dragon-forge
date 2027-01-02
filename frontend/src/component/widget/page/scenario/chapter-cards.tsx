import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Cover } from '@/component/ui';
import type { CardLink, Chapter } from '@/model';
import { GraphIcon } from '@/component/widget/other/graph';
import { ScenarioIcon } from './scenario-icon';
import type { ScenarioVersion } from '@/model';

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
    version: ScenarioVersion;
    disabled: boolean;
    open: any;
    onSuccess?: () => void;
}

export const ChapterCards = memo(function ChapterCards({
    chapter,
    version,
    disabled,
    open,
    onSuccess,
}: Props) {
    return (
        <aside id="chapter-cards" aria-labelledby="chapter-cards-heading">
            <h2 id="chapter-cards-heading">Карточки главы</h2>
            <button
                type="button"
                className="graph-square"
                disabled={disabled}
                onClick={() =>
                    open(ChapterAttachModal, {
                        chapter,
                        version,
                        onSuccess,
                    })
                }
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
                                onClick={() =>
                                    open(ChapterDetachModal, {
                                        chapter,
                                        card,
                                        version,
                                        onSuccess,
                                    })
                                }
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
