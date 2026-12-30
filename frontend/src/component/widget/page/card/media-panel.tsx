import * as React from 'react';
import { Link } from 'react-router-dom';
import { EditIcon, FawIcon, TrashIcon } from '@/assets/icon';
import { cn } from '@/lib/func';
import type { Card } from '@/model';
import { ViewAuthor } from '@/component/main/protected';
import { Button } from '@/component/ui';
import { ImageGallery } from './gallery';

interface Props {
    card: Card;
    className?: string;
    onFavorite?: () => void;
    onDelete?: () => void;
    favoriteActive?: boolean;
}

export const MediaPanel = ({ card, className, onFavorite, onDelete, favoriteActive }: Props) => {
    const images = React.useMemo(
        () => [card.label, ...(card.gallery ?? [])].filter((x): x is string => !!x),
        [card.label, card.gallery],
    );

    const editHref = `/redactor-card/${encodeURIComponent(card.category?.name ?? '')}/?id=${card.id}`;

    return (
        <div className={cn('flex flex-col gap-4', className)}>
            <ImageGallery images={images} alt={card.name} />

            <div className="flex flex-wrap gap-3">
                <Button
                    variant="secondary"
                    size="sm"
                    onClick={onFavorite}
                    aria-label={favoriteActive ? 'Убрать из избранного' : 'В избранное'}
                    aria-pressed={favoriteActive}
                >
                    <FawIcon />
                </Button>

                <ViewAuthor reverse found_id={card.author?.id ?? null}>
                    <Link
                        to={editHref}
                        aria-label="Редактировать"
                        className="ui-button inline-flex items-center bg-dark-sm border border-border-active px-2 py-1.5 hover:border-dragon"
                    >
                        <EditIcon />
                    </Link>
                    <Button variant="secondary" size="sm" onClick={onDelete} aria-label="Удалить">
                        <TrashIcon />
                    </Button>
                </ViewAuthor>
            </div>
        </div>
    );
};
