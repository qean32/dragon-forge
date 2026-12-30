import { useState } from 'react';
import { Layout } from '@/component/core';
import { PageHeader } from '@/component/ui';
import { CardCatalog } from '@/component/widget/card/card-catalog';

export function Catalog() {
    const [total, setTotal] = useState<number | null>(null);
    return (
        <Layout breadcrumbs={[{ label: 'Главная', href: '/' }, { label: 'Каталог' }]}>
            <PageHeader
                icon="cards"
                title="Каталог"
                actions={
                    total !== null && (
                        <span role="status" className="text-sm font-medium text-text-secondary">
                            Найдено работ — {total}
                        </span>
                    )
                }
            />
            <CardCatalog onTotal={setTotal} />
        </Layout>
    );
}
