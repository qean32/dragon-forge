import { EditIcon, TrashIcon } from '@/assets/icon';
import { Button } from '@/component/ui';
import type { Category, SubCategory } from '@/model';
import { pluralize } from '@/lib/func/pluralize';
import {
    CardGlow,
    CardAvatar,
    Initial,
    CardMeta,
    CardActionButton,
    ListRow,
    ListItemActions,
} from '../ui';

interface Props {
    category: Category;
    onUpdateCategory: (category: Category) => void;
    onDeleteCategory: (category: Category) => void;
    onUpdateSub: (category: Category, sub: SubCategory) => void;
    onDeleteSub: (category: Category, sub: SubCategory) => void;
    onCreateSub: (category: Category) => void;
    busy?: boolean;
}

export const CategoryItem = ({
    category,
    onUpdateCategory,
    onDeleteCategory,
    onUpdateSub,
    onDeleteSub,
    onCreateSub,
    busy = false,
}: Props) => {
    const subs = category.subCategories ?? [];

    return (
        <article className="group/card relative flex h-full flex-col overflow-hidden management-card">
            <CardGlow />

            <header className="relative flex items-center gap-3 border-b border-border-hover/60 px-5 py-4">
                <CardAvatar size="lg">
                    <Initial name={category.name} />
                </CardAvatar>

                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold tracking-tight text-platinum">
                        {category.name}
                    </h3>
                    <CardMeta id={category.id}>
                        {subs.length}{' '}
                        {pluralize(subs.length, 'подкатегория', 'подкатегории', 'подкатегорий')}
                    </CardMeta>
                </div>

                <CardActionButton
                    onClick={() => onUpdateCategory(category)}
                    disabled={busy}
                    ariaLabel={`Редактировать категорию ${category.name}`}
                    variant="edit"
                >
                    <EditIcon />
                </CardActionButton>

                <CardActionButton
                    onClick={() => onDeleteCategory(category)}
                    disabled={busy}
                    ariaLabel={`Удалить категорию ${category.name}`}
                    variant="delete"
                >
                    <TrashIcon />
                </CardActionButton>

                <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onCreateSub(category)}
                    disabled={busy}
                    aria-label={`Создать подкатегорию в ${category.name}`}
                    className="h-9 shrink-0 gap-1.5"
                >
                    <span className="hidden sm:inline">Добавить</span>
                </Button>
            </header>

            <div className="relative p-2">
                {subs.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs italic text-text-secondary">
                        Нет подкатегорий
                    </p>
                ) : (
                    <ul className="space-y-0.5">
                        {subs.map((sub) => (
                            <ListRow
                                key={sub.id}
                                label={sub.name}
                                actions={
                                    <ListItemActions>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onUpdateSub(category, sub)}
                                            disabled={busy}
                                            aria-label={`Редактировать подкатегорию ${sub.name}`}
                                            className="flex h-7 items-center justify-center p-0 text-text-secondary hover:bg-platinum/10 hover:text-platinum"
                                        >
                                            <EditIcon />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDeleteSub(category, sub)}
                                            disabled={busy}
                                            aria-label={`Удалить подкатегорию ${sub.name}`}
                                            className="flex h-7 items-center gap-1.5 px-2 text-xs leading-none text-text-secondary hover:bg-dragon-soft hover:text-negative"
                                        >
                                            <span>Удалить</span>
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
