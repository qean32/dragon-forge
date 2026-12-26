import * as React from 'react';
import { FormProvider, useWatch } from 'react-hook-form';
import { cn } from '@/lib/func';
import { LogoIcon } from '@/assets/icon';
import { TextButton, Search, Select, SelectTags, Title } from '@/component/ui';
import { SelectSubCategory } from '@/component/ui/form/widget/select-subcategory';
import { useMyForm, useDebouncedCallback } from '@/lib/hook';
import { FilterFormSchema, FilterSchema } from '@/model';
import { useCategoriesStore } from '@/store';

interface Props {
    className?: string;
    onChange?: (values: FilterFormSchema) => void;
}

export const FilterCatalog = ({ className, onChange }: Props) => {
    const { form, clear } = useMyForm({
        schema: FilterSchema,
        submitCallBack: async () => {},
    });

    const categories = useCategoriesStore((state) => state.categories);

    const values = useWatch({ control: form.control }) as FilterFormSchema;

    const debouncedOnChange = useDebouncedCallback(onChange ?? (() => {}), 400);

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
                        'flex w-full flex-col gap-5 rounded-2xl bg-darkness px-5 pt-5 pb-8',
                        'sm:w-72 2xl:w-80',
                        className,
                    )}
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                            <Title as="h2" size="sm" className="mt-0 truncate">
                                Фильтры
                            </Title>
                        </div>
                        <TextButton onClick={() => clear()} className="shrink-0">
                            Сбросить
                        </TextButton>
                    </div>

                    <Search name="search" placeholder="Поиск..." />
                    <SelectTags name="tags" />
                    <Select icon={<LogoIcon />} title="Категория" options={options} name="categoryId" />
                    <SelectSubCategory />
                </aside>
            </form>
        </FormProvider>
    );
};
