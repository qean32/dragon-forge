import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { useMyForm } from '@/lib/hook';
import { ScenarioSchema, type ScenarioDetails } from '@/model';
import { scenarioService } from '@/service/scenario.service';
import { handleRequest, toast_, cn } from '@/lib/func';
import { modeEnum } from '@/config';

interface Props {
    defaultValues?: Partial<ScenarioDetails>;
    className?: string;
    mode?: modeEnum;
    scenarioId?: number;
    revision?: number;
    busy?: boolean;
    error?: string;
    onSuccess?: (scenario: ScenarioDetails) => void;
    onClose?: () => void;
    submit?: (data: ScenarioDetails) => void | Promise<void>;
}

export const ScenarioForm = ({
    className,
    defaultValues,
    scenarioId,
    revision,
    mode = modeEnum.create,
    busy = false,
    error,
    onSuccess,
    onClose,
    submit,
}: Props) => {
    const isUpdate = mode === modeEnum.update;

    const { form, submitHandler } = useMyForm({
        schema: ScenarioSchema,
        defaultValues,
        submitCallBack: async (data) => {
            if (submit) {
                await submit(data);
                return;
            }

            if (isUpdate && (scenarioId == null || revision == null)) {
                toast_('Не указаны id или ревизия сценария');
                return;
            }

            const fetchFn = isUpdate
                ? () =>
                    scenarioService.change(
                        { id: scenarioId!, revision: revision! },
                        { type: 'details', details: data },
                    )
                : () => scenarioService.create(data);

            await handleRequest({
                data,
                fetch: fetchFn,
                callback: (scenario) => {
                    toast_(isUpdate ? 'Сценарий обновлён' : 'Сценарий создан');
                    onSuccess?.(scenario as unknown as ScenarioDetails);
                    onClose?.();
                },
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form
                onSubmit={submitHandler}
                className={cn('flex flex-col gap-6 flex-1', className)}
                noValidate
            >
                <section className="flex flex-col gap-4">
                    <TextInput
                        name="title"
                        noError
                        label="Название сценария"
                        placeholder="Например, Путь дракона"
                    />
                    <TextInput
                        name="description"
                        noError
                        label="Описание"
                        placeholder="Краткое описание сценария"
                    />
                </section>

                {error && (
                    <p role="alert" className="text-sm text-negative">
                        {error}
                    </p>
                )}

                <FormActions
                    isSubmitting={busy || form.formState.isSubmitting}
                    submitLabel={isUpdate ? 'Обновить сценарий' : 'Создать сценарий'}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
