import { useController } from 'react-hook-form';
import type { DialoguePoint } from '@/model';

interface Props {
    name: string;
    label: string;
    nodes: DialoguePoint[];
    disabled?: boolean;
    displayValue?: string;
}

export function PointSelectField({ name, label, nodes, disabled, displayValue }: Props) {
    const { field } = useController({ name });

    if (displayValue) {
        return (
            <label>
                {label}
                <span>{displayValue}</span>
            </label>
        );
    }

    return (
        <label>
            {label}
            <select
                aria-label={label}
                disabled={disabled}
                value={field.value || ''}
                onChange={(e) => field.onChange(Number(e.target.value))}
            >
                <option value="" disabled>
                    Выберите реплику
                </option>
                {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                        #{n.id} · {n.text.slice(0, 68)}
                    </option>
                ))}
            </select>
        </label>
    );
}
