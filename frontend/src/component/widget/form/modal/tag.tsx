import { FormProvider } from 'react-hook-form';
import { TextInput, FormActions } from '@/component/ui';
import { cn, handleRequest, toast_ } from '@/lib/func';
import { useMyForm } from '@/lib/hook';
import { tagService } from '@/service';
import { TagsSchema, type Tag } from '@/model';
import { useTagsStore } from '@/store';

interface Props {
    className?: string;
    onClose: () => void;
    onSuccess?: (created: Tag) => void;
}

export const TagForm = ({ className, onClose, onSuccess }: Props) => {
    const refetch = useTagsStore((state) => state.refetch);
    const { form, submitHandler } = useMyForm({
        schema: TagsSchema,
        submitCallBack: async (data) => {
            await handleRequest({
                data,
                fetch: (d) => tagService.create(d.name),
                callback: (created) => {
                    toast_('Тег создан');
                    onSuccess?.(created);
                    onClose();
                    refetch();
                },
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} className={cn('flex flex-col gap-6 flex-1', className)} noValidate>
                <TextInput
                    name="name"
                    type="text"
                    noError
                    label="Название тега"
                    placeholder="Например: Фэнтези"
                    maxLength={60}
                />
                <FormActions isSubmitting={form.formState.isSubmitting} onCancel={onClose} />
            </form>
        </FormProvider>
    );
};
