import * as React from 'react';
import type { Attribute, AttributePattern, CompiledPattern } from '@/model';
import { cn } from '@/lib/func';
import { calculateAttributes, parseAttributes, type AttributesMap } from '@/lib/func/attributes';
import { AttributeTable } from '@/component/ui/attribute/attribute-table';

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
    compiledPatterns?: CompiledPattern[] | null;
    className?: string;
}

export const CardAttributes = ({ attributes, attributePattern, compiledPatterns, className }: Props) => {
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
