import React from 'react';
import { Icon, type IconName } from '@/assets/icon';
import { useNavigate } from 'react-router-dom';
import { useCategoriesStore } from '@/store';

type CategoryKind = 'Персонаж' | 'Вид' | 'Карта' | 'Механика' | 'Предмет';

interface Category {
    kind: CategoryKind;
    icon: IconName;
    label: string;
    count: number;
}

const CATEGORIES: readonly Category[] = [
    { kind: 'Персонаж', icon: 'person', label: 'Персонажи', count: 2418 },
    { kind: 'Вид', icon: 'beast', label: 'Существа', count: 1204 },
    { kind: 'Карта', icon: 'map', label: 'Карты', count: 876 },
    { kind: 'Механика', icon: 'book', label: 'Механики', count: 1532 },
    { kind: 'Предмет', icon: 'sword', label: 'Предметы', count: 3609 },
] as const;

const countFormatter = new Intl.NumberFormat('ru-RU');

export const Categories: React.FC = () => {
    const navigate = useNavigate();
    const categories = useCategoriesStore((state) => state.categories);

    const handleNavigate = React.useCallback(
        ({ kind, label }: Category) => {
            const category = categories?.find((item) => item.name === kind || item.name === label);
            navigate(category ? '/catalog?categoryId=' + category.id : '/catalog');
        },
        [categories, navigate],
    );

    return (
        <section className="flex w-full justify-center pt-16" aria-labelledby="categories-heading">
            <div className="w-full max-w-7xl px-4 sm:w-10/12 lg:w-8/12 lg:px-0">
                <h2 id="categories-heading" className="text-4xl tracking-tight text-platinum sm:text-5xl">
                    Пять <span className="font-bold text-dragon">стихий</span> контента
                </h2>

                <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                    {CATEGORIES.map((c) => (
                        <li key={c.kind}>
                            <button
                                type="button"
                                onClick={() => handleNavigate(c)}
                                className="group flex h-full w-full flex-col items-start gap-2 rounded-2xl border border-border bg-dark-primary p-5 text-left transition-colors hover:border-dragon-magic hover:bg-darkness focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dragon focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                            >
                                <Icon name={c.icon} size={20} />
                                <span className="text-sm font-semibold text-text-primary group-hover:text-dragon">
                                    {c.label}
                                </span>
                                <span className="text-xs text-text-muted">
                                    {countFormatter.format(c.count)} наработок
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};
