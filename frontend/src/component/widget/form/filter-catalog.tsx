import * as React from 'react';
import { FormProvider, useWatch } from 'react-hook-form';
import { cn } from '@/lib/func';
import { Icon } from '@/assets/icon';
import { useMyForm, useDebouncedCallback } from '@/lib/hook';
import { type FilterFormSchema, FilterSchema } from '@/model';
import { useCategoriesStore } from '@/store';
import { Search, Select, Title, TextButton, SelectTags, SelectSubCategory } from '@/component/ui';

interface Props {
    className?: string;
    defaultValues?: FilterFormSchema;
    onChange?: (values: FilterFormSchema) => void;
}

export const FilterCatalog = ({ className, defaultValues, onChange }: Props) => {
    const { form, clear } = useMyForm({
        schema: FilterSchema,
        defaultValues,
        submitCallBack: async () => { },
    });

    const categories = useCategoriesStore((state) => state.categories);

    const values = useWatch({ control: form.control });

    const debouncedOnChange = useDebouncedCallback(onChange ?? (() => { }), 400);

    React.useEffect(() => {
        debouncedOnChange?.(values);
    }, [values, debouncedOnChange]);

    const options = React.useMemo(
        () =>
            categories?.map((item) => ({
                value: item.id,
                label: item.name,
            })) ?? [],
        [categories],
    );

    return (
        <FormProvider {...form}>
            <form onSubmit={(e) => e.preventDefault()}>
                <aside
                    aria-label="Фильтры"
                    className={cn(
                        'flex w-full flex-col gap-5 rounded-2xl bg-darkness border border-edge px-5 pt-5 pb-8',
                        'min-[900px]:w-72 2xl:w-80 sm:max-[900px]:grid sm:max-[900px]:grid-cols-2',
                        className,
                    )}
                >
                    <div className="col-span-full flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                            <Icon name="filter" />
                            <Title as="h2" size="sm" className="mt-0 truncate">
                                Фильтры
                            </Title>
                        </div>
                        <TextButton
                            onClick={() => clear({ search: '', tags: [] })}
                            className="shrink-0"
                        >
                            Сбросить
                        </TextButton>
                    </div>

                    <div className="self-start">
                        <span className="mb-2 hidden text-sm text-text-secondary sm:max-[900px]:block">
                            Название
                        </span>
                        <Search name="search" placeholder="Поиск..." />
                    </div>
                    <SelectTags name="tags" />
                    <Select
                        icon={<Icon name="grid" />}
                        title="Категория"
                        options={options}
                        name="categoryId"
                    />
                    <SelectSubCategory />
                </aside>
            </form>
        </FormProvider>
    );
};
