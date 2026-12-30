import * as React from 'react';
import { Icon } from '@/assets/icon';
import { useTags, useModal } from '@/store';
import { MultipleSelect } from '../select';
import { OptionItem } from '../select/option';
import { CreateTagModal } from '@/component/widget';
import { TextButton } from '../hidden-button';

interface Props {
    name: string;
    className?: string;
    value?: number[];
    defaultValue?: number[];
    onChange?: (values: number[]) => void;
    icon?: React.ReactNode;
    title?: string;
    disabled?: boolean;
    allowCreate?: boolean;
}

const DEFAULT_ICON = <Icon name="tag" />;

export const SelectTags = ({
    name,
    className,
    value,
    defaultValue,
    onChange,
    icon = DEFAULT_ICON,
    title = 'Теги',
    disabled = false,
    allowCreate = true,
}: Props) => {
    const { tags, loading } = useTags();
    const { open } = useModal();

    const options = React.useMemo<OptionItem[]>(
        () =>
            (tags ?? []).map((tag) => ({
                value: tag.id,
                label: tag.name,
            })),
        [tags],
    );

    const isEmpty = !loading && options.length === 0;

    const handleCreateTag = React.useCallback(() => {
        open(CreateTagModal, {});
    }, [open]);

    return (
        <div className="flex flex-col gap-1">
            <MultipleSelect
                name={name}
                options={options}
                value={value}
                defaultValue={defaultValue}
                onChange={onChange}
                icon={icon}
                title={title}
                className={className}
                disabled={disabled || loading || (isEmpty && !allowCreate)}
            />

            {allowCreate && !disabled && (
                <TextButton
                    children={'Создать тег'}
                    className="w-fit pl-2 text-sm"
                    onClick={handleCreateTag}
                />
            )}
        </div>
    );
};
