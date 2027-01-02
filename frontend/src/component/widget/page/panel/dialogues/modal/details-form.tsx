import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { DialogueDetailsSchema, type DialogueDetailsFormSchema } from '@/model';
import type { DialogueDetails } from '@/model';
import { useMyForm } from '@/lib/hook';

interface Props {
    initial?: DialogueDetails;
    onClose: () => void;
    onSuccess?: (details: DialogueDetails) => void;
    submit: (details: DialogueDetails) => Promise<void> | void;
    remove?: () => void;
}

export const DetailsForm = ({ initial, onClose, onSuccess, submit, remove }: Props) => {
    const { form, submitHandler } = useMyForm({
        schema: DialogueDetailsSchema,
        defaultValues: {
            title: initial?.title ?? '',
            description: initial?.description ?? '',
            context: initial?.context ?? '',
        },
        submitCallBack: async (data: DialogueDetailsFormSchema) => {
            await submit({ title: data.title.trim(), description: data.description, context: data.context });
            onSuccess?.({
                title: data.title.trim(),
                description: data.description,
                context: data.context,
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-4">
                <TextInput
                    name="title"
                    type="text"
                    label="Название"
                    placeholder="Например, у городских ворот"
                    maxLength={120}
                />
                <TextInput
                    name="description"
                    label="Описание"
                    placeholder="О чём этот разговор?"
                />
                <TextInput
                    name="context"
                    label="Контекст"
                    placeholder="Место, участники и условия начала"
                />
                <FormActions
                    submitLabel={initial ? 'Сохранить' : 'Создать диалог'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                    onConfirm={remove}
                />
            </form>
        </FormProvider>
    );
};
