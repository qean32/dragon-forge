import { useEffect, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import type {
    Attribute,
    AttributePattern,
    CardFormSchema,
    CompiledPattern,
    CompiledPatternFormSchema,
} from '@/model';
import {
    calculateAttributes,
    parseAttributes,
    mergeAttributes,
    updateAttribute,
} from '@/lib/func/attributes';
import { useAttributeStore } from '@/store';
import { AttributeTable } from '@/component/ui/attribute/attribute-table';

interface Props {
    attributePattern?: AttributePattern | null;
    compiledPatterns?: CompiledPattern[];
}

type Field = 'attributes' | `complitedAttributePatterns.${number}.attributes`;

interface FieldProps {
    name: Field;
    title: string;
    stats: Attribute[];
}

function AttributeField({ name, title, stats }: FieldProps) {
    const { control, setValue, getValues } =
        useFormContext<Pick<CardFormSchema, 'attributes' | 'complitedAttributePatterns'>>();
    const raw = useWatch({ control, name });
    const current = useMemo(() => parseAttributes(raw), [raw]);
    const computed = useMemo(() => calculateAttributes(stats, current), [stats, current]);

    useEffect(() => {
        if (Object.entries(computed).some(([key, value]) => current[key] !== value)) {
            setValue(name, mergeAttributes(raw, computed));
        }
    }, [current, computed, name, setValue, raw]);

    function update(key: string, input: string) {
        setValue(name, updateAttribute(getValues(name), key, input), {
            shouldDirty: true,
            shouldValidate: true,
        });
    }

    return (
        <AttributeTable title={title} stats={stats} current={current} computed={computed} onUpdate={update} />
    );
}

export function PatternAttributesInput() {
    const { control } = useFormContext<CompiledPatternFormSchema>();
    const id = useWatch({ control, name: 'AttributePatternId' });
    const pattern = useAttributeStore((state) =>
        state.attributePatterns?.find((item) => item.id === Number(id)),
    );
    return <AttributesInput attributePattern={pattern} />;
}

export function AttributesInput({ attributePattern, compiledPatterns = [] }: Props) {
    const stats = attributePattern?.attributes ?? [];
    if (!stats.length && !compiledPatterns.length) {
        return <p className="text-sm text-text-muted">У категории нет атрибутов — атрибуты не требуются.</p>;
    }

    return (
        <div className="flex flex-col gap-6">
            {stats.length > 0 && <AttributeField name="attributes" title="Основные атрибуты" stats={stats} />}
            {compiledPatterns.map((pattern, index) => {
                const fields = pattern.attributePattern?.attributes;
                if (!fields?.length) return null;
                return (
                    <AttributeField
                        key={pattern.id}
                        name={`complitedAttributePatterns.${index}.attributes`}
                        title={pattern.attributePattern?.name ?? `Набор #${pattern.id}`}
                        stats={fields}
                    />
                );
            })}
        </div>
    );
}
