import { TrashIcon } from '@/assets/icon';
import type { Tag } from '@/model';
import { CardGlow, CardAvatar, Initial, IdBadge, CardActionButton } from '../ui';

interface Props {
    tag: Tag;
    onDelete: (tag: Tag) => void;
    busy?: boolean;
}

export const TagItem = ({ tag, onDelete, busy = false }: Props) => {
    return (
        <article
            className="group/card relative flex items-center gap-3 overflow-hidden management-card px-5 py-4"
            aria-labelledby={`tag-${tag.id}-title`}
        >
            <CardGlow />

            <CardAvatar size="sm" className="rounded-md">
                <Initial name={tag.name} className="text-base" />
            </CardAvatar>

            <div className="min-w-0 flex-1">
                <h3
                    id={`tag-${tag.id}-title`}
                    className="truncate text-base font-semibold tracking-tight text-platinum"
                >
                    {tag.name}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-text-secondary">
                    <IdBadge id={tag.id} />
                </p>
            </div>

            <CardActionButton
                onClick={() => onDelete(tag)}
                disabled={busy}
                ariaLabel={`Удалить тег ${tag.name}`}
                variant="delete"
                className="opacity-0 transition-opacity duration-200 focus-visible:opacity-100 group-hover/card:opacity-100 motion-reduce:opacity-100 [@media(hover:none)]:opacity-100"
            >
                <TrashIcon aria-hidden="true" />
            </CardActionButton>
        </article>
    );
};
