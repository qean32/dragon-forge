import * as React from 'react';
import { cn } from '@/lib/func';
import { AttributeTable } from '@/component/ui';
import { AttributesMap, calculateAttributes, parseAttributes } from '@/lib/func/utils';
import { Attribute, AttributePattern, ComplitedAttributePattern } from '@/model';

interface TableProps {
    title: string;
    stats: Attribute[];
    values: AttributesMap;
}

function ReadonlyAttributeTable({ title, stats, values }: TableProps) {
    const computed = React.useMemo(() => calculateAttributes(stats, values), [stats, values]);
    return <AttributeTable title={title} stats={stats} current={values} computed={computed} />;
}

interface Props {
    attributes?: string | null;
    attributePattern?: AttributePattern | null;
    compiledPatterns?: ComplitedAttributePattern[] | null;
    className?: string;
}

export const Attributes = ({ attributes, attributePattern, compiledPatterns, className }: Props) => {
    const mainStats = attributePattern?.attributes ?? [];
    const mainValues = React.useMemo(() => parseAttributes(attributes), [attributes]);

    const compiled = (compiledPatterns ?? []).filter(
        (p) => (p.attributePattern?.attributes?.length ?? 0) > 0,
    );

    if (!mainStats.length && !compiled.length) return null;

    return (
        <div className={cn('flex flex-col gap-6', className)}>
            {mainStats.length > 0 && (
                <ReadonlyAttributeTable title="Атрибуты" stats={mainStats} values={mainValues} />
            )}
            {compiled.map((p) => (
                <ReadonlyAttributeTable
                    key={p.id}
                    title={p.attributePattern?.name ?? `Набор #${p.id}`}
                    stats={p.attributePattern?.attributes ?? []}
                    values={parseAttributes(p.attributes)}
                />
            ))}
        </div>
    );
};
