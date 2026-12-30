import * as React from 'react';
import { OptionItem } from '../option';
import { Icon } from '@/assets/icon';
import { useAttributeStore } from '@/store';
import { Select } from '..';

interface Props {
    name?: string;
    title?: string;
    className?: string;
    value?: number | null;
    defaultValue?: number | null;
    onChange?: (value: number) => void;
    disabled?: boolean;
}

export const SelectAttributePattern = ({
    name = 'AttributePatternId',
    title = 'Набор атрибутов',
    className,
    value,
    defaultValue,
    onChange,
    disabled = false,
}: Props) => {
    const attributePatterns = useAttributeStore((state) => state.attributePatterns);

    const options = React.useMemo<OptionItem[]>(
        () =>
            attributePatterns?.map((k) => ({
                value: k.id,
                label: k.name,
            })) ?? [],
        [attributePatterns],
    );

    return (
        <Select
            icon={<Icon name="stats" aria-hidden="true" />}
            name={name}
            title={title}
            options={options}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            className={className}
            disabled={disabled}
        />
    );
};
