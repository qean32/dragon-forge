import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { useMyForm } from '@/lib/hook';
import { categoryService } from '@/service';
import { handleRequest, toast_, cn } from '@/lib/func';
import { CategorySchema, type SubCategory, type SubCategoryFormSchema } from '@/model';
import { useCategoriesStore } from '@/store';
import { modeEnum } from '@/config';

const subCategorySchema = CategorySchema.pick({ name: true });

interface Props {
    mode?: modeEnum;
    subId?: number;
    categoryId?: number;
    defaultValues?: Partial<SubCategoryFormSchema>;
    onClose: () => void;
    onSuccess?: (sub: SubCategory) => void;
    className?: string;
}

export const SubCategoryForm = ({
    mode = modeEnum.create,
    subId,
    categoryId,
    defaultValues,
    onClose,
    onSuccess,
    className,
}: Props) => {
    const refetch = useCategoriesStore((state) => state.refetch);

    const { form, submitHandler } = useMyForm({
        schema: subCategorySchema,
        defaultValues,
        submitCallBack: async (data) => {
            await handleRequest({
                data,
                fetch: (d) =>
                    mode === modeEnum.update
                        ? categoryService.updateSub(subId!, d.name)
                        : categoryService.createSub(categoryId!, d.name),
                callback: (result) => {
                    toast_(mode === modeEnum.update ? 'Подкатегория обновлена' : 'Подкатегория создана');
                    onSuccess?.(result);
                    onClose();
                    refetch();
                },
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className={cn('flex flex-1 flex-col gap-4', className)}>
                <TextInput
                    name="name"
                    type="text"
                    noError
                    label="Название подкатегории"
                    placeholder="Например: Маги"
                    maxLength={60}
                />
                <FormActions
                    submitLabel={mode === modeEnum.update ? 'Обновить' : 'Создать'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
