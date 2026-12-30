import React from 'react';
import { useFormContext } from 'react-hook-form';
import { useModal } from '@/store';
import { CropModal } from './crop-modal';
import { UploadIcon } from '@/assets/icon';
import { fileToDataUrl, cn, getStaticUrl } from '@/lib/func';
import type { FileValue } from '@/model';
import { fileValueToPreview } from '@/lib/func/utils';
import { Media } from '../../media';

interface Props {
    className?: string;
    labelClass?: string;
    name: string;
    defaultValue?: string;
    originalName?: string;
    aspect?: number;
    disabled?: boolean;
}

export const CropImgInput: React.FC<Props> = ({
    className,
    labelClass,
    name,
    aspect = 2 / 3,
    defaultValue,
    originalName,
    disabled = false,
}) => {
    const { setValue, watch } = useFormContext();
    const value = watch(name) as FileValue | null | undefined;
    const { open, close } = useModal();
    const id = React.useId();

    const previewUrl = React.useMemo(() => fileValueToPreview(value), [value]);

    React.useEffect(() => {
        return () => {
            if (value instanceof File && previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [value, previewUrl]);

    const changeHandler = React.useCallback(
        async (e: React.ChangeEvent<HTMLInputElement>) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;

            try {
                const dataUrl = await fileToDataUrl(f);
                open(CropModal, {
                    src: dataUrl,
                    aspect,
                    onCropped: (cropped: FileValue) => {
                        setValue(name, cropped, { shouldValidate: true, shouldDirty: true });
                        if (originalName) {
                            setValue(originalName, f, { shouldDirty: true });
                        }
                        close();
                    },
                    onCancel: close,
                });
            } catch (err) {
                console.error('Failed to read file:', err);
            }
        },
        [open, close, setValue, name, aspect, originalName],
    );

    const preview = previewUrl || defaultValue || null;

    return (
        <div className={cn('w-fit pt-2', className)}>
            <label
                htmlFor={id}
                style={{ aspectRatio: aspect }}
                className={cn(
                    'group relative flex w-60 max-w-full cursor-pointer overflow-hidden rounded-xl border border-dashed border-edge hover:border-dragon bg-dark-card transition-all duration-200',
                    'cover-upload',
                    disabled && 'pointer-events-none opacity-60',
                    labelClass,
                )}
            >
                {preview ? (
                    <Media src={getStaticUrl(preview)} alt="Предпросмотр обложки" />
                ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-smoke-muted">
                        <UploadIcon aria-hidden="true" />
                        <span className="text-xs">Загрузить</span>
                    </div>
                )}

                {preview && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <span className="rounded-md bg-dark-card/80 px-3 py-1.5 text-xs font-medium text-smoke">
                            Изменить
                        </span>
                    </div>
                )}
            </label>

            <input
                accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                type="file"
                aria-label={preview ? 'Изменить обложку' : 'Загрузить обложку'}
                id={id}
                className="sr-only"
                onChange={changeHandler}
                disabled={disabled}
            />
        </div>
    );
};
