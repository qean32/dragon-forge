import { useId } from 'react';
import type { Attribute } from '@/model';
import { AttributeInput } from './attribute-input';

interface AttributeTableProps {
    title?: string;
    stats: Attribute[];
    current: Record<string, number | null>;
    computed: Record<string, number | null>;
    onUpdate?: (key: string, value: string) => void;
}

export const AttributeTable = ({ title, stats, current, computed, onUpdate }: AttributeTableProps) => {
    const prefix = useId();
    return (
        <div className="flex flex-col gap-2">
            {title && (
                <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{title}</h3>
            )}
            <div className="overflow-x-auto border border-edge">
                <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-md bg-dark-card text-sm">
                    <thead>
                        <tr className="bg-dark-sm/60">
                            <th
                                scope="col"
                                className="w-12 border-b border-white/10 px-3 py-4 text-center text-xs font-semibold uppercase tracking-wide text-text-secondary"
                            >
                                ID
                            </th>
                            <th
                                scope="col"
                                className="w-40 border-b border-white/10 px-3 py-4 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary"
                            >
                                Атрибут
                            </th>
                            <th
                                scope="col"
                                className="border-b border-white/10 px-3 py-4 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary"
                            >
                                Имя формулы
                            </th>
                            <th
                                scope="col"
                                className="border-b border-white/10 px-3 py-4 text-center text-xs font-semibold uppercase tracking-wide text-text-secondary"
                            >
                                Значение
                            </th>
                            <th
                                scope="col"
                                className="border-b border-white/10 bg-white/5 px-3 py-4 text-left text-xs font-semibold uppercase tracking-wide text-text-secondary"
                            >
                                Формула
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {stats.map((attribute) => {
                            const isCalculated = Boolean(attribute.formula?.trim());
                            const rawValue = current[attribute.name] ?? null;
                            const value = isCalculated ? computed[attribute.name] : rawValue;
                            const displayValue = value === null || value === undefined ? '' : String(value);
                            return (
                                <AttributeInput
                                    key={attribute.id}
                                    id={`${prefix}-attr-${attribute.id}`}
                                    statId={attribute.id}
                                    label={attribute.name}
                                    formulaName={attribute.formulaname}
                                    description={attribute.description}
                                    value={displayValue}
                                    onChange={(v) => onUpdate?.(attribute.name, v)}
                                    disabled={!onUpdate}
                                    isCalculated={isCalculated}
                                    formula={attribute.formula}
                                />
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
