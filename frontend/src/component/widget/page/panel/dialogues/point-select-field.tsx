import { Icon } from '@/assets/icon';
import { Select } from '@/component/ui';
import type { DialoguePoint } from '@/model';

interface Props {
    name: 'sourceId' | 'targetId' | `choices.${number}.targetId`;
    label: string;
    nodes: DialoguePoint[];
    disabled?: boolean;
}

export function PointSelectField({ name, label, nodes, disabled }: Props) {
    return (
        <Select
            name={name}
            title={label}
            icon={<Icon name="chat" />}
            options={nodes.map(({ id, text }) => ({ value: id, label: `#${id} · ${text.slice(0, 68)}` }))}
            anyLabel="Выберите реплику"
            allowClear={false}
            disabled={disabled}
        />
    );
}
