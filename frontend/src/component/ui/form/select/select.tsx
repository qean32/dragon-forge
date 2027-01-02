import * as React from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { ChevronDownIcon } from '@/assets/icon';
import { cn } from '@/lib/func';
import { Option, type OptionItem } from './option';
import { useSelect } from '@/lib/hook';

interface Props {
    icon: React.ReactNode;
    title: string;
    options: OptionItem[];
    className?: string;
    value?: number | string | null;
    name: string;
    defaultValue?: number | string | null;
    onChange?: (value: number) => void;
    anyLabel?: string;
    allowClear?: boolean;
    disabled?: boolean;
}

const ANY_VALUE = -1;

const toNumber = (v: number | string | null | undefined, fallback = ANY_VALUE): number => {
    if (v == null || v === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
};

export const Select = ({
    icon,
    title,
    options,
    className,
    name,
    value: valueProp,
    defaultValue,
    onChange,
    anyLabel = 'Любой',
    allowClear = true,
    disabled = false,
}: Props) => {
    const { setValue, control } = useFormContext<Record<string, number | null>>();

    const fieldValue = useWatch({ control, name });
    const value = toNumber(
        valueProp !== undefined ? valueProp : fieldValue === undefined ? defaultValue : fieldValue,
    );
    const isChanged = value !== ANY_VALUE;

    const { open, state, triggerRef, toggleMenu, closeMenu, panelProps } = useSelect();

    const optionMap = React.useMemo(() => new Map(options.map((o) => [Number(o.value), o])), [options]);

    const selectedLabel = React.useMemo(() => {
        if (value === ANY_VALUE) return anyLabel;
        return optionMap.get(value)?.label ?? anyLabel;
    }, [value, optionMap, anyLabel]);

    const handleSelect = React.useCallback(
        (val: number) => {
            onChange?.(val);
            setValue(name, val === ANY_VALUE ? null : val, {
                shouldValidate: true,
                shouldDirty: true,
            });
            closeMenu();
        },
        [onChange, setValue, name, closeMenu],
    );

    const panelId = React.useId();
    const origin = 'origin-top';

    return (
        <div className={cn('flex w-full flex-col gap-2', className)}>
            <div className="flex items-center gap-2 text-text-secondary">
                <span className="flex h-4 w-5 items-center justify-center" aria-hidden="true">
                    {icon}
                </span>
                <span className="text-[13px] font-semibold">{title}</span>
            </div>

            <div className="relative">
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={toggleMenu}
                    disabled={disabled}
                    aria-label={title + ': ' + (selectedLabel || 'Не выбрано')}
                    aria-expanded={open}
                    aria-controls={open ? panelId : undefined}
                    className={cn(
                        'flex w-full min-w-0 items-center justify-between gap-2',
                        'ui-field bg-dark-primary px-3 py-2.5 sm:px-4 sm:py-3',
                        'cursor-pointer transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dragon',
                        disabled && 'cursor-not-allowed opacity-50',
                    )}
                >
                    <span className={cn('truncate text-sm font-medium', isChanged && 'text-dragon')}>
                        {selectedLabel}
                    </span>
                    <ChevronDownIcon
                        className={cn(
                            'shrink-0 text-dragon-text-secondary transition-transform duration-200',
                            open && 'rotate-180',
                        )}
                        aria-hidden="true"
                    />
                </button>

                {open && (
                    <div
                        {...panelProps}
                        id={panelId}
                        role="group"
                        aria-label={title}
                        className={cn(
                            'absolute z-50 flex max-h-[40vh] flex-col gap-1 overflow-y-auto rounded-xl bg-dark-primary p-1.5',
                            'border border-edge shadow-panel',
                            'transition-all duration-150 ease-out',
                            origin,
                            state === 'open'
                                ? 'scale-100 opacity-100 translate-y-0'
                                : 'scale-95 opacity-0 -translate-y-1',
                        )}
                    >
                        {allowClear && (
                            <Option
                                value={ANY_VALUE}
                                label={anyLabel}
                                isActive={value === ANY_VALUE}
                                onSelect={handleSelect}
                            />
                        )}
                        {options.map((opt) => {
                            const num = Number(opt.value);
                            return (
                                <Option
                                    key={opt.value}
                                    value={num}
                                    label={opt.label}
                                    isActive={num === value}
                                    onSelect={handleSelect}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
