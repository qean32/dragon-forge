import { FormProvider } from 'react-hook-form';
import { useMyForm } from '@/lib/hook';
import { handleRequest, toast_, cn } from '@/lib/func';
import { modeEnum } from '@/config';
import { compiledPatternService } from '@/service';
import { useAttributeStore } from '@/store';
import { FormActions, TextArea, SelectAttributePattern } from '@/component/ui';
import { type CompiledPatternFormSchema, CompiledPatternSchema, type ComplitedAttributePattern } from '@/model';

interface Props {
    defaultValues?: CompiledPatternFormSchema;
    className?: string;
    mode?: modeEnum;
    compiledPatternId?: number;
    onSuccess?: (pattern: ComplitedAttributePattern) => void;
    onClose?: () => void;
}

export const CompiledPatternForm = ({
    className,
    defaultValues,
    compiledPatternId,
    mode = modeEnum.create,
    onSuccess,
    onClose,
}: Props) => {
    const isUpdate = mode === modeEnum.update;
    const refetch = useAttributeStore((state) => state.refetch);

    const { form, submitHandler } = useMyForm({
        schema: CompiledPatternSchema,
        submitCallBack: async (data) => {
            if (isUpdate && compiledPatternId == null) {
                toast_('Не указан id заполненного набора');
                return;
            }

            const payload = {
                AttributePatternId: data.AttributePatternId,
                attributes: data.attributes ?? '',
            };

            const fetchFn = isUpdate
                ? () => compiledPatternService.update({ id: compiledPatternId!, ...payload })
                : () => compiledPatternService.create(payload);

            await handleRequest({
                data,
                fetch: fetchFn,
                callback: (pattern) => {
                    toast_(isUpdate ? 'Заполненный набор обновлён' : 'Заполненный набор создан');
                    onSuccess?.(pattern);
                    onClose?.();
                    refetch();
                },
            });
        },
        defaultValues,
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} className={cn('flex flex-col gap-6 flex-1', className)} noValidate>
                <SelectAttributePattern />
                {/* В проекте нет PatternAttributesInput. Используем существующее поле для JSON.
                    <PatternAttributesInput />
                */}
                <TextArea name="attributes" label="Значения атрибутов" placeholder="{}" />
                <p className="text-sm text-text-muted/70 leading-relaxed">
                    Значения атрибутов в формате JSON. Ключи — имена или ID атрибутов из выбранного набора.
                </p>
                <FormActions
                    isSubmitting={form.formState.isSubmitting}
                    submitLabel={isUpdate ? 'Обновить' : 'Создать'}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
