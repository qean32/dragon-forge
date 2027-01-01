import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterSchema } from '@/model';
import { Layout } from '@/component/main';
import { PageHeader } from '@/component/ui';
import { CardCatalog } from '@/component/widget/page/catalog';

export function Catalog() {
    const [total, setTotal] = useState<number | null>(null);
    const [params] = useSearchParams();
    const filters = FilterSchema.safeParse({
        categoryId: params.has('categoryId') ? Number(params.get('categoryId')) : undefined,
        subCategoryId: params.has('subCategoryId') ? Number(params.get('subCategoryId')) : undefined,
    });

    return (
        <Layout breadcrumbs={[{ label: 'Главная', href: '/' }, { label: 'Каталог' }]}>
            <PageHeader
                title="Каталог"
                actions={
                    total !== null && (
                        <span role="status" className="text-sm font-medium text-text-secondary">
                            Найдено работ — {total}
                        </span>
                    )
                }
            />
            <CardCatalog key={params.toString()} initialFilters={filters.data} onTotal={setTotal} />
        </Layout>
    );
}
