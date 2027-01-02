import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import {
    ScenarioSchema,
    type Scenario,
    type ScenarioFormSchema,
    type ScenarioVersion,
} from '@/model';
import { useMyForm } from '@/lib/hook';
import { scenarioService } from '@/service';
import { handleRequest, toast_ } from '@/lib/func';

interface Props {
    version: ScenarioVersion;
    defaultValues?: Partial<ScenarioFormSchema>;
    onClose: () => void;
    onSuccess?: (scenario: Scenario) => void;
}

export const ScenarioForm = ({ version, defaultValues, onClose, onSuccess }: Props) => {
    const { form, submitHandler } = useMyForm({
        schema: ScenarioSchema,
        defaultValues,
        submitCallBack: async (data) => {
            const d = data as ScenarioFormSchema;
            await handleRequest({
                data,
                fetch: () =>
                    scenarioService.change(version, {
                        type: 'details',
                        details: {
                            title: d.title,
                            description: d.description ?? '',
                        },
                    }),
                callback: (r) => {
                    toast_('Сценарий обновлён');
                    onSuccess?.(r);
                    onClose();
                },
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-4">
                <TextInput
                    name="title"
                    type="text"
                    noError
                    label="Название сценария"
                    placeholder="Например: Пепел королевства"
                    maxLength={120}
                />
                <TextInput
                    name="description"
                    noError
                    label="Описание"
                    placeholder="Кратко опишите сюжетную линию"
                />
                <FormActions
                    submitLabel="Обновить"
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
