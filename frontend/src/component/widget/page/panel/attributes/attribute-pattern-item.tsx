import { Icon, EditIcon, TrashIcon } from '@/assets/icon';
import type { AttributePattern, Attribute } from '@/model';
import { Button } from '@/component/ui';
import { pluralize } from '@/lib/func/pluralize';
import {
    CardGlow,
    CardAvatar,
    CardMeta,
    CardActionButton,
    ListRow,
    ListItemActions,
} from '../ui';

interface Props {
    pattern: AttributePattern;
    onUpdate: (pattern: AttributePattern) => void;
    onDelete: (pattern: AttributePattern) => void;
    onUpdateStat: (pattern: AttributePattern, attribute: Attribute) => void;
    onDeleteStat: (pattern: AttributePattern, attribute: Attribute) => void;
    busy?: boolean;
}

export const AttributePatternItem = ({
    pattern,
    onUpdate,
    onDelete,
    onUpdateStat,
    onDeleteStat,
    busy = false,
}: Props) => {
    const attributes = pattern.attributes ?? [];

    return (
        <article
            className="group/card relative flex h-full flex-col overflow-hidden management-card"
            aria-labelledby={`attribute-pattern-${pattern.id}-title`}
        >
            <CardGlow />

            <header className="relative flex items-center gap-3 border-b border-border-hover/60 px-5 py-4">
                <CardAvatar>
                    <Icon name="stats" size={20} />
                </CardAvatar>

                <div className="min-w-0 flex-1">
                    <h3
                        id={`attribute-pattern-${pattern.id}-title`}
                        className="truncate text-base font-semibold tracking-tight text-platinum"
                    >
                        {pattern.name}
                    </h3>
                    <CardMeta id={pattern.id}>
                        {attributes.length}{' '}
                        {pluralize(attributes.length, 'атрибут', 'атрибута', 'атрибутов')}
                    </CardMeta>
                </div>

                <CardActionButton
                    onClick={() => onUpdate(pattern)}
                    disabled={busy}
                    ariaLabel={`Редактировать набор ${pattern.name}`}
                    variant="edit"
                >
                    <EditIcon aria-hidden="true" />
                </CardActionButton>

                <CardActionButton
                    onClick={() => onDelete(pattern)}
                    disabled={busy}
                    ariaLabel={`Удалить набор ${pattern.name}`}
                    variant="delete"
                >
                    <TrashIcon aria-hidden="true" />
                </CardActionButton>
            </header>

            <div className="relative p-2">
                {attributes.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs italic text-text-secondary">
                        Нет атрибутов
                    </p>
                ) : (
                    <ul className="space-y-0.5">
                        {attributes.map((attribute) => (
                            <ListRow
                                key={attribute.id}
                                label={attribute.name}
                                actions={
                                    <ListItemActions>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onUpdateStat(pattern, attribute)}
                                            disabled={busy}
                                            aria-label={`Редактировать атрибут ${attribute.name}`}
                                            className="h-7 gap-1.5 px-2 text-xs text-text-secondary hover:text-platinum"
                                        >
                                            <EditIcon aria-hidden="true" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDeleteStat(pattern, attribute)}
                                            disabled={busy}
                                            aria-label={`Удалить атрибут ${attribute.name}`}
                                            className="h-7 gap-1.5 px-2 text-xs text-text-secondary hover:bg-dragon-soft hover:text-negative"
                                        >
                                            <TrashIcon aria-hidden="true" />
                                        </Button>
                                    </ListItemActions>
                                }
                            />
                        ))}
                    </ul>
                )}
            </div>
        </article>
    );
};
