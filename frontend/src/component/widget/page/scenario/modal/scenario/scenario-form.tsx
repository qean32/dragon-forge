import { FormProvider } from 'react-hook-form';
import { FormActions, TextArea, TextInput } from '@/component/ui';
import { ScenarioSchema, type ScenarioDetails } from '@/model';
import { useMyForm } from '@/lib/hook';
import { toast_ } from '@/lib/func';

interface Props {
    initial?: ScenarioDetails;
    submit: (details: ScenarioDetails) => Promise<boolean>;
    onClose: () => void;
}

export const ScenarioForm = ({ initial, submit, onClose }: Props) => {
    const { form, submitHandler } = useMyForm({
        schema: ScenarioSchema,
        defaultValues: initial,
        submitCallBack: async (details) => {
            if (!(await submit(details))) return;
            toast_(initial ? 'Сценарий обновлён' : 'Сценарий создан');
            onClose();
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-4">
                <TextInput name="title" label="Название сценария" placeholder="Например, Путь дракона" />
                <TextArea name="description" rows={3} label="Описание" placeholder="Кратко опишите сюжетную линию" />
                <FormActions
                    submitLabel={initial ? 'Сохранить' : 'Создать сценарий'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
