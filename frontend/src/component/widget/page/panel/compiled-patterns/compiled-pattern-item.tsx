import { Icon, EditIcon, TrashIcon } from '@/assets/icon';
import { ComplitedAttributePattern } from '@/model';
import { pluralize } from '@/lib/func/pluralize';
import { CardGlow, CardAvatar, CardMeta, CardActionButton } from '../ui';

interface Props {
    pattern: ComplitedAttributePattern;
    onUpdate?: (pattern: ComplitedAttributePattern) => void;
    onDelete?: (pattern: ComplitedAttributePattern) => void;
    busy?: boolean;
}

export const CompiledPatternItem = ({ pattern, onUpdate, onDelete, busy = false }: Props) => {
    const attributesCount = pattern.attributePattern?.attributes?.length ?? 0;

    return (
        <article
            className="group/card relative overflow-hidden management-card"
            aria-labelledby={`compiled-${pattern.id}-title`}
        >
            <CardGlow />

            <header className="relative flex items-center gap-3 border-b border-border-hover/60 px-5 py-4">
                <CardAvatar>
                    <Icon name="layers" size={20} />
                </CardAvatar>

                <div className="min-w-0 flex-1">
                    <h3
                        id={`compiled-${pattern.id}-title`}
                        className="truncate text-base font-semibold tracking-tight text-platinum"
                    >
                        {pattern.attributePattern?.name ?? `Набор #${pattern.id}`}
                    </h3>
                    <CardMeta id={pattern.id}>
                        {attributesCount}{' '}
                        {pluralize(attributesCount, 'атрибут', 'атрибута', 'атрибутов')}
                    </CardMeta>
                </div>

                {onUpdate && (
                    <CardActionButton
                        onClick={() => onUpdate(pattern)}
                        disabled={busy}
                        ariaLabel={`Редактировать заполненный набор #${pattern.id}`}
                        variant="edit"
                    >
                        <EditIcon aria-hidden="true" />
                    </CardActionButton>
                )}

                {onDelete && (
                    <CardActionButton
                        onClick={() => onDelete(pattern)}
                        disabled={busy}
                        ariaLabel={`Удалить заполненный набор #${pattern.id}`}
                        variant="delete"
                    >
                        <TrashIcon aria-hidden="true" />
                    </CardActionButton>
                )}
            </header>

            <div className="relative p-4">
                <pre className="overflow-x-auto rounded-lg bg-dark-primary/50 p-3 text-xs text-text-secondary">
                    {pattern.attributes || '{}'}
                </pre>
            </div>
        </article>
    );
};
