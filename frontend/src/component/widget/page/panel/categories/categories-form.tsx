import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { CategorySchema, type Category, type CategoryFormSchema } from '@/model';
import { useMyForm } from '@/lib/hook';
import { categoryService } from '@/service';
import { handleRequest, toast_ } from '@/lib/func';
import { modeEnum } from '@/config';
import { useCategoriesStore } from '@/store';
import { SelectAttributePattern } from '@/component/ui/form/select/widget';

interface Props {
    mode?: modeEnum;
    categoryId?: number;
    defaultValues?: Partial<CategoryFormSchema>;
    onClose: () => void;
    onSuccess?: (category: Category) => void;
}

export const CategoryForm = ({
    mode = modeEnum.create,
    categoryId,
    defaultValues,
    onClose,
    onSuccess,
}: Props) => {
    const refetch = useCategoriesStore((state) => state.refetch);

    const { form, submitHandler } = useMyForm({
        schema: CategorySchema,
        defaultValues,
        submitCallBack: async (data) => {
            await handleRequest({
                data,
                fetch: (d) =>
                    mode === modeEnum.update
                        ? categoryService.update(categoryId!, d.name, d.AttributePatternId ?? null)
                        : categoryService.create(d.name),
                callback: (r) => {
                    toast_(mode === modeEnum.update ? 'Категория обновлена' : 'Категория создана');
                    onSuccess?.(r);
                    onClose();
                    refetch();
                },
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-4">
                <TextInput
                    name="name"
                    type="text"
                    noError
                    label="Название категории"
                    placeholder="Например: Персонажи"
                    maxLength={60}
                />
                <SelectAttributePattern />
                <FormActions
                    submitLabel={mode === modeEnum.update ? 'Обновить' : 'Создать'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
