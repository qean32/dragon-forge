import { useState } from 'react';
import { cardService, type CardFilters } from '@/service';
import type { Card as CardModel, FilterFormSchema } from '@/model';
import { cn } from '@/lib/func';
import { DynamicPagination } from '@/component/main';
import { Card } from './card';
import { FilterCatalog } from '../../form';
import { ErrorNotification } from '../../notification';
import { CatalogLoading } from '../../skeleton';

interface Props {
    authorId?: number;
    initialFilters?: FilterFormSchema;
    className?: string;
    onTotal?: (count: number | null) => void;
}

export function CardCatalog({ authorId, initialFilters, className, onTotal }: Props) {
    const [filters, setFilters] = useState<FilterFormSchema>(initialFilters ?? {});
    const title = authorId === undefined ? 'Каталог' : 'Работы автора';
    const param: CardFilters = {
        take: 20,
        authorId,
        search: filters.search ?? '',
        categoryId: filters.categoryId ?? null,
        subCategoryId: filters.subCategoryId ?? null,
        tagIds: filters.tags ?? [],
    };

    return (
        <section
            aria-label={title}
            className={cn(
                'flex flex-col gap-6 min-[900px]:flex-row min-[900px]:items-start min-[900px]:gap-8',
                className,
            )}
        >
            <div className="w-full shrink-0 min-[900px]:w-fit z-50">
                <FilterCatalog
                    className="min-[900px]:sticky min-[900px]:top-6"
                    defaultValues={initialFilters}
                    onChange={setFilters}
                />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-8">
                <DynamicPagination<CardModel, CardFilters>
                    fetchFn={cardService.list}
                    param={param}
                    onTotal={onTotal}
                    className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 min-[900px]:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
                    ErrorNotification={({ onRetry }) => (
                        <ErrorNotification
                            title={title}
                            message="Не удалось загрузить карточки"
                            onRetry={onRetry}
                        />
                    )}
                    Loading={CatalogLoading}
                    renderItem={(card) => <Card data={card} />}
                />
            </div>
        </section>
    );
}
