import { FormProvider } from 'react-hook-form';
import { FormActions, TextArea, TextInput } from '@/component/ui';
import { DialogueSchema, type DialogueDetails } from '@/model';
import { toast_ } from '@/lib/func';
import { useMyForm } from '@/lib/hook';

interface Props {
    initial?: DialogueDetails;
    onClose: () => void;
    submit: (details: DialogueDetails) => Promise<boolean>;
}

export const DetailsForm = ({ initial, onClose, submit }: Props) => {
    const { form, submitHandler } = useMyForm({
        schema: DialogueSchema,
        defaultValues: initial,
        submitCallBack: async (details) => {
            if (!(await submit(details))) return;
            toast_(initial ? 'Диалог обновлён' : 'Диалог создан');
            onClose();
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
                    maxLength={100}
                />
                <TextArea
                    rows={3}
                    name="description"
                    label="Описание"
                    placeholder="О чём этот разговор?"
                />
                <TextArea
                    rows={3}
                    name="context"
                    label="Контекст"
                    placeholder="Место, участники и условия начала"
                />
                <FormActions
                    submitLabel={initial ? 'Сохранить' : 'Создать диалог'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
