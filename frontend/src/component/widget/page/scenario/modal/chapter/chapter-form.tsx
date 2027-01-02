import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { ChapterSchema, type ChapterFormSchema, type Scenario, type ScenarioVersion } from '@/model';
import { useMyForm } from '@/lib/hook';
import { scenarioService } from '@/service';
import { handleRequest, toast_ } from '@/lib/func';
import { modeEnum } from '@/config';

interface Props {
    mode?: modeEnum;
    chapterId?: number;
    version: ScenarioVersion;
    defaultValues?: Partial<ChapterFormSchema>;
    onClose: () => void;
    onSuccess?: (result: Scenario) => void;
}

export const ChapterForm = ({
    mode = modeEnum.create,
    chapterId,
    version,
    defaultValues,
    onClose,
    onSuccess,
}: Props) => {
    const isUpdate = mode === modeEnum.update;

    const { form, submitHandler } = useMyForm({
        schema: ChapterSchema,
        defaultValues,
        submitCallBack: async (data) => {
            const title = (data as ChapterFormSchema).title;
            await handleRequest({
                data,
                fetch: () =>
                    scenarioService.change(
                        version,
                        isUpdate
                            ? { type: 'rename', id: chapterId!, title }
                            : { type: 'add', title },
                    ),
                callback: (result) => {
                    toast_(isUpdate ? 'Глава обновлена' : 'Глава создана');
                    onSuccess?.(result);
                    onClose();
                },
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-6">
                <TextInput
                    name="title"
                    type="text"
                    noError
                    label="Название главы"
                    placeholder="Например, Пролог"
                    maxLength={120}
                />
                <FormActions
                    submitLabel={isUpdate ? 'Сохранить' : 'Добавить главу'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
